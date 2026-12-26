(function () {
  "use strict";

  if (window.__alistCalendarLoaded) return;
  window.__alistCalendarLoaded = true;

  var root = document.getElementById("festival-calendar");
  if (!root) return;

  var lib = window.solarLunar && window.solarLunar.default ? window.solarLunar.default : window.solarLunar;
  var data = window.ALIST_CALENDAR_DATA;
  if (!lib || typeof lib.solar2lunar !== "function" || !data) {
    root.innerHTML = '<div class="cal-loading">日历暂时没有加载出来，请刷新后再试。</div>';
    return;
  }

  var SOLAR_FESTIVALS = data.solar || {};
  var SOLAR_OTHER_FESTIVALS = data.solarOther || {};
  var WEEK_FESTIVALS = data.week || {};
  var LUNAR_FESTIVALS = data.lunar || {};
  var LUNAR_OTHER_FESTIVALS = data.lunarOther || {};

  var WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
  var WEEKDAY_NAMES = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  var EVENT_HUES = [265, 200, 330, 168, 238, 300, 352, 22, 102, 184, 282, 315];
  var MIN_DATE = { y: 1900, m: 1, d: 31 };
  var MAX_DATE = { y: 2100, m: 12, d: 31 };
  var cache = Object.create(null);
  var restDays = Object.create(null);
  var state = {};
  var els = {};

  function has(map, key) {
    return Object.prototype.hasOwnProperty.call(map, key);
  }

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

  function weekdaySun0(y, m, d) {
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }

  function addDays(date, days) {
    return new Date(date.getTime() + days * 86400000);
  }

  function monthIndex(parts) {
    return parts.y * 12 + parts.m - 1;
  }

  function compare(a, b) {
    return (a.y - b.y) || (a.m - b.m) || (a.d - b.d);
  }

  function todayParts() {
    // The blog and its festivals follow China Standard Time (UTC+8, no DST).
    var shifted = new Date(Date.now() + 8 * 3600000);
    return { y: shifted.getUTCFullYear(), m: shifted.getUTCMonth() + 1, d: shifted.getUTCDate() };
  }

  function expandRestRanges() {
    var ranges = data.restRanges || [];
    for (var i = 0; i < ranges.length; i++) {
      var current = parseKey(ranges[i][0]);
      var end = parseKey(ranges[i][1]);
      while (compare(current, end) <= 0) {
        restDays[dateKey(current)] = true;
        current = partsOf(addDays(utcDate(current), 1));
      }
    }
  }

  function appendNames(value, add) {
    if (!value) return;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) add(value[i]);
    } else {
      add(value);
    }
  }

  function addWeekFestivals(y, m, d, weekDay, add) {
    var weeks = Math.ceil(d / 7);
    var key = m + "-" + weeks + "-" + weekDay;
    if (has(WEEK_FESTIVALS, key)) appendNames(WEEK_FESTIVALS[key], add);
    if (d + 7 > daysInMonth(y, m)) {
      key = m + "-0-" + weekDay;
      if (has(WEEK_FESTIVALS, key)) appendNames(WEEK_FESTIVALS[key], add);
    }
  }

  function getInfo(y, m, d) {
    var key = y + "-" + pad(m) + "-" + pad(d);
    if (has(cache, key)) return cache[key];
    var lunar = lib.solar2lunar(y, m, d);
    if (!lunar || lunar === -1) {
      cache[key] = null;
      return null;
    }

    var events = [];
    function add(name) {
      if (name && events.indexOf(name) === -1) events.push(name);
    }

    var solarKey = m + "-" + d;
    if (has(SOLAR_FESTIVALS, solarKey)) appendNames(SOLAR_FESTIVALS[solarKey], add);
    if (has(SOLAR_OTHER_FESTIVALS, solarKey)) appendNames(SOLAR_OTHER_FESTIVALS[solarKey], add);
    addWeekFestivals(y, m, d, weekdaySun0(y, m, d), add);

    if (!lunar.isLeap) {
      var lunarKey = lunar.lMonth + "-" + lunar.lDay;
      if (has(LUNAR_FESTIVALS, lunarKey)) appendNames(LUNAR_FESTIVALS[lunarKey], add);
      if (has(LUNAR_OTHER_FESTIVALS, lunarKey)) appendNames(LUNAR_OTHER_FESTIVALS[lunarKey], add);
    }

    if (lunar.isTerm && lunar.term === "清明") add("清明节");

    var next = partsOf(addDays(utcDate({ y: y, m: m, d: d }), 1));
    var nextLunar = lib.solar2lunar(next.y, next.m, next.d);
    if (nextLunar && nextLunar !== -1) {
      if (!lunar.isLeap && !nextLunar.isLeap && nextLunar.lMonth === 1 && nextLunar.lDay === 1) add("除夕");
      if (nextLunar.isTerm && nextLunar.term === "清明") add("寒食节");
    }

    var info = {
      lunar: lunar,
      events: events,
      term: lunar.isTerm ? lunar.term : "",
      rest: Boolean(restDays[key])
    };
    cache[key] = info;
    return info;
  }

  function firstValidDateInMonth(y, m) {
    var first = utcDate({ y: y, m: m, d: 1 });
    var last = utcDate({ y: y, m: m, d: daysInMonth(y, m) });
    var min = utcDate(MIN_DATE);
    var max = utcDate(MAX_DATE);
    var start = first < min ? min : first;
    var end = last > max ? max : last;
    if (start > end) return null;
    return partsOf(start);
  }

  function eventHue(name) {
    var hash = 0;
    for (var i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 9973;
    return EVENT_HUES[hash % EVENT_HUES.length];
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function lunarDateText(lunar) {
    return lunar.monthCn + lunar.dayCn + " " + lunar.gzYear + "年 【" + lunar.animal + "】 " + lunar.gzMonth + "月 " + lunar.gzDay + "日";
  }

  function lunarMonthText(lunar) {
    return lunar.gzYear + "年 【" + lunar.animal + "】 " + lunar.gzMonth + "月";
  }

  function appendEvent(parent, name, className) {
    var event = el("span", className, name);
    event.style.setProperty("--hue", String(eventHue(name)));
    parent.appendChild(event);
    return event;
  }

  function setup() {
    var weekHtml = "";
    for (var i = 0; i < WEEKDAYS.length; i++) {
      weekHtml += '<span class="cal-weekday' + (i === 0 || i === 6 ? " is-weekend" : "") + '">' + WEEKDAYS[i] + "</span>";
    }
    var monthHtml = "";
    for (var m = 1; m <= 12; m++) monthHtml += '<option value="' + m + '">' + m + "月</option>";

    root.innerHTML =
      '<section class="cal-board" aria-label="月历">' +
        '<div class="cal-toolbar">' +
          '<button class="cal-nav" type="button" id="cal-prev" aria-label="上个月">‹</button>' +
          '<div class="cal-heading">' +
            '<button class="cal-month-trigger" type="button" id="cal-month-trigger" aria-expanded="false" aria-controls="cal-jump" title="点击设置年月日"><span id="cal-month-label"></span><span class="cal-caret" aria-hidden="true">▾</span></button>' +
            '<p class="cal-lunar-label" id="cal-lunar-label"></p>' +
          "</div>" +
          '<div class="cal-actions">' +
            '<button class="cal-today" type="button" id="cal-today" aria-label="回到今天" title="回到今天">今</button>' +
            '<button class="cal-nav" type="button" id="cal-next" aria-label="下个月">›</button>' +
          "</div>" +
        "</div>" +
        '<form class="cal-jump" id="cal-jump" hidden>' +
          '<label class="cal-jump-field"><span>年</span><input id="cal-jump-year" type="number" min="1900" max="2100" step="1" inputmode="numeric" aria-label="年份"></label>' +
          '<label class="cal-jump-field"><span>月</span><select id="cal-jump-month" aria-label="月份">' + monthHtml + "</select></label>" +
          '<label class="cal-jump-field"><span>日</span><select id="cal-jump-day" aria-label="日期"></select></label>' +
          '<button class="cal-jump-go" type="submit">跳转</button>' +
        "</form>" +
        '<div class="cal-weekdays" aria-hidden="true">' + weekHtml + "</div>" +
        '<div class="cal-grid" id="cal-grid" role="group" aria-label="日期"></div>' +
      "</section>" +
      '<section class="cal-detail" id="cal-detail" aria-live="polite" hidden></section>' +
      '<p class="cal-foot">农历换算支持 1900–2100 年；休 为国务院办公厅 2025–2027 年放假安排的休息日。点击月份可跳转年月日。</p>';

    els.monthLabel = document.getElementById("cal-month-label");
    els.lunarLabel = document.getElementById("cal-lunar-label");
    els.prev = document.getElementById("cal-prev");
    els.next = document.getElementById("cal-next");
    els.today = document.getElementById("cal-today");
    els.grid = document.getElementById("cal-grid");
    els.detail = document.getElementById("cal-detail");
    els.trigger = document.getElementById("cal-month-trigger");
    els.jump = document.getElementById("cal-jump");
    els.jumpYear = document.getElementById("cal-jump-year");
    els.jumpMonth = document.getElementById("cal-jump-month");
    els.jumpDay = document.getElementById("cal-jump-day");

    els.prev.addEventListener("click", function () {
      moveMonth(-1);
    });
    els.next.addEventListener("click", function () {
      moveMonth(1);
    });
    els.today.addEventListener("click", function () {
      state.y = today.y;
      state.m = today.m;
      state.selected = dateKey(today);
      closeJump();
      render();
    });
    els.trigger.addEventListener("click", function () {
      if (els.jump.hidden) openJump();
      else closeJump();
    });
    els.jumpYear.addEventListener("input", function () {
      els.jumpYear.setCustomValidity("");
      refreshJumpDays();
    });
    els.jumpYear.addEventListener("change", refreshJumpDays);
    els.jumpMonth.addEventListener("change", refreshJumpDays);
    els.jump.addEventListener("submit", function (event) {
      event.preventDefault();
      var y = Number(els.jumpYear.value);
      var m = Number(els.jumpMonth.value);
      var d = Number(els.jumpDay.value);
      if (!Number.isInteger(y) || y < 1900 || y > 2100) {
        els.jumpYear.setCustomValidity("请输入 1900 到 2100 之间的年份");
        els.jumpYear.reportValidity();
        return;
      }
      els.jumpYear.setCustomValidity("");
      var target = { y: y, m: m, d: d };
      if (!getInfo(y, m, d)) {
        var first = firstValidDateInMonth(y, m);
        if (!first) return;
        target = first;
      }
      state.y = target.y;
      state.m = target.m;
      state.selected = dateKey(target);
      closeJump();
      render();
    });
    els.grid.addEventListener("click", function (event) {
      var button = event.target.closest ? event.target.closest("button[data-date]") : null;
      if (!button) return;
      state.selected = button.getAttribute("data-date");
      closeJump();
      render();
      var selected = els.grid.querySelector('button[data-date="' + state.selected + '"]');
      if (selected) selected.focus({ preventScroll: true });
    });
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !els.jump.hidden) closeJump();
    });
  }

  function refreshJumpDays() {
    var y = Number(els.jumpYear.value);
    var m = Number(els.jumpMonth.value);
    if (!Number.isInteger(y) || y < 1900 || y > 2100 || !m) return;
    var total = daysInMonth(y, m);
    var keep = Number(els.jumpDay.value) || 1;
    els.jumpDay.innerHTML = "";
    for (var d = 1; d <= total; d++) {
      var option = document.createElement("option");
      option.value = String(d);
      option.textContent = d + "日";
      if (!getInfo(y, m, d)) option.disabled = true;
      els.jumpDay.appendChild(option);
    }
    els.jumpDay.value = String(Math.min(keep, total));
    if (els.jumpDay.options[els.jumpDay.selectedIndex] && els.jumpDay.options[els.jumpDay.selectedIndex].disabled) {
      var firstEnabled = Array.prototype.find.call(els.jumpDay.options, function (option) { return !option.disabled; });
      if (firstEnabled) els.jumpDay.value = firstEnabled.value;
    }
  }

  function openJump() {
    var selected = state.selected ? parseKey(state.selected) : null;
    els.jumpYear.value = String(state.y);
    els.jumpMonth.value = String(state.m);
    els.jumpDay.innerHTML = "";
    var total = daysInMonth(state.y, state.m);
    for (var d = 1; d <= total; d++) {
      var option = document.createElement("option");
      option.value = String(d);
      option.textContent = d + "日";
      if (!getInfo(state.y, state.m, d)) option.disabled = true;
      els.jumpDay.appendChild(option);
    }
    var fallbackDay = state.y === today.y && state.m === today.m ? today.d : 1;
    els.jumpDay.value = String(selected && selected.y === state.y && selected.m === state.m ? selected.d : fallbackDay);
    els.jump.hidden = false;
    els.trigger.setAttribute("aria-expanded", "true");
    els.jumpYear.focus();
  }

  function closeJump() {
    if (!els.jump || els.jump.hidden) return;
    els.jump.hidden = true;
    els.trigger.setAttribute("aria-expanded", "false");
  }

  function moveMonth(delta) {
    var target = monthIndex({ y: state.y, m: state.m }) + delta;
    if (target < monthIndex(MIN_DATE) || target > monthIndex(MAX_DATE)) return;
    var y = Math.floor(target / 12);
    var m = (target % 12) + 1;
    var first = firstValidDateInMonth(y, m);
    if (!first) return;
    state.y = y;
    state.m = m;
    state.selected = "";
    closeJump();
    render();
  }

  function renderGrid() {
    var fragment = document.createDocumentFragment();
    var offset = weekdaySun0(state.y, state.m, 1);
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
      var info = getInfo(state.y, state.m, day);
      if (!info) {
        var outside = el("span", "cal-day cal-day--outside");
        outside.setAttribute("aria-hidden", "true");
        outside.appendChild(el("span", "cal-day-num", String(day)));
        fragment.appendChild(outside);
        continue;
      }

      var lunar = info.lunar;
      var weekDay = weekdaySun0(state.y, state.m, day);
      var button = el("button", "cal-day");
      button.type = "button";
      button.setAttribute("data-date", dateKey(parts));
      button.setAttribute("aria-pressed", selectedHere && day === selectedParts.d ? "true" : "false");
      if (parts.y === today.y && parts.m === today.m && parts.d === today.d) {
        button.classList.add("is-today");
        button.setAttribute("aria-current", "date");
      }
      if (selectedHere && day === selectedParts.d) button.classList.add("is-selected");
      if (weekDay === 0 || weekDay === 6) button.classList.add("is-weekend");
      if (info.rest) button.classList.add("is-rest");

      var label = state.y + "年" + state.m + "月" + day + "日，" + WEEKDAY_NAMES[weekDay] +
        "，" + lunarDateText(lunar);
      if (info.events.length) label += "，节日：" + info.events.join("、");
      if (info.rest) label += "，法定休假日";
      if (info.term) label += "，节气：" + info.term;
      button.setAttribute("aria-label", label);

      var top = el("span", "cal-day-top");
      top.appendChild(el("span", "cal-day-num", String(day)));
      if (info.rest) top.appendChild(el("span", "cal-rest", "休"));
      button.appendChild(top);
      button.appendChild(el("span", "cal-lunar" + (lunar.lDay === 1 ? " is-first" : ""), lunar.monthCn + lunar.dayCn));

      if (info.events.length) {
        var events = el("span", "cal-events");
        for (var e = 0; e < info.events.length; e++) appendEvent(events, info.events[e], "cal-event");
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
    if (!state.selected) {
      els.detail.hidden = true;
      els.detail.innerHTML = "";
      return;
    }
    els.detail.hidden = false;
    var parts = parseKey(state.selected);
    var info = getInfo(parts.y, parts.m, parts.d);
    var weekDay = weekdaySun0(parts.y, parts.m, parts.d);
    els.detail.innerHTML = "";
    els.detail.appendChild(el("p", "cal-detail-date", parts.y + "年" + parts.m + "月" + parts.d + "日 · " + WEEKDAY_NAMES[weekDay]));
    if (!info) {
      els.detail.appendChild(el("p", "cal-detail-lunar", "这一天暂不在农历换算范围内。"));
      return;
    }
    els.detail.appendChild(el("p", "cal-detail-lunar", lunarDateText(info.lunar)));

    var row = el("div", "cal-detail-events");
    for (var i = 0; i < info.events.length; i++) appendEvent(row, info.events[i], "cal-detail-event");
    if (info.rest) row.appendChild(el("span", "cal-detail-rest", "休"));
    if (info.term) row.appendChild(el("span", "cal-detail-term", "节气：" + info.term));
    if (!row.childNodes.length) row.appendChild(el("span", "cal-detail-empty", "这一天没有收录节日。"));
    els.detail.appendChild(row);
  }

  function render() {
    els.monthLabel.textContent = state.y + "年" + state.m + "月";
    var mid = getInfo(state.y, state.m, Math.min(15, daysInMonth(state.y, state.m)));
    if (!mid) {
      var first = firstValidDateInMonth(state.y, state.m);
      mid = first ? getInfo(first.y, first.m, first.d) : null;
    }
    els.lunarLabel.textContent = mid ? lunarMonthText(mid.lunar) : "";
    els.prev.disabled = monthIndex({ y: state.y, m: state.m }) <= monthIndex(MIN_DATE);
    els.next.disabled = monthIndex({ y: state.y, m: state.m }) >= monthIndex(MAX_DATE);
    renderGrid();
    renderDetail();
  }

  expandRestRanges();
  var today = todayParts();
  state = { y: today.y, m: today.m, selected: "" };
  setup();
  render();
})();
