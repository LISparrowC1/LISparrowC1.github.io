(function () {
  "use strict";

  if (window.__alistFestivalLoaded) return;
  window.__alistFestivalLoaded = true;

  var layer = null;
  var current = "none";
  var snowRaf = 0;
  var snowResize = null;
  var fireworksRaf = 0;
  var fireworksResize = null;
  var petalsRaf = 0;
  var petalsResize = null;
  var batsTimer = 0;
  var halloweenTrigger = null;
  var halloweenArmed = false;
  var lastScrollY = 0;
  var touchY = null;
  var FESTIVAL_ROUTE_IDS = {
    cny: "spring",
    "mid-autumn": "mid-autumn",
    halloween: "halloween",
    christmas: "christmas"
  };
  var FESTIVAL_SPANS = {
    cny: { before: 7, after: 15 },
    "mid-autumn": { before: 3, after: 2 },
    halloween: { before: 6, after: 1 },
    christmas: { before: 5, after: 6 }
  };

  function lunarInfoAt(date) {
    var lib = window.solarLunar && window.solarLunar.default ? window.solarLunar.default : window.solarLunar;
    if (!lib || typeof lib.solar2lunar !== "function") return null;
    try {
      var info = lib.solar2lunar(date.getFullYear(), date.getMonth() + 1, date.getDate());
      return info && info !== -1 ? info : null;
    } catch (error) {
      return null;
    }
  }

  function lunarFestivalInWindow(month, day, daysBefore, daysAfter, now) {
    for (var offset = -daysAfter; offset <= daysBefore; offset++) {
      var probe = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      var info = lunarInfoAt(probe);
      if (info && !info.isLeap && info.lMonth === month && info.lDay === day) return true;
    }
    return false;
  }

  function dateOnly(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function festivalDateInYear(type, year) {
    if (type === "halloween") return new Date(year, 9, 31);
    if (type === "christmas") return new Date(year, 11, 25);
    var month = type === "cny" ? 1 : type === "mid-autumn" ? 8 : 0;
    var day = type === "cny" ? 1 : type === "mid-autumn" ? 15 : 0;
    if (!month || !day) return null;
    var start = month === 1 ? new Date(year, 0, 15) : new Date(year, 8, 1);
    var end = month === 1 ? new Date(year, 2, 1) : new Date(year, 9, 31);
    for (var cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      var info = lunarInfoAt(cursor);
      if (info && !info.isLeap && info.lMonth === month && info.lDay === day) return new Date(cursor);
    }
    return null;
  }

  function festivalYearFor(type, date) {
    var now = date instanceof Date ? date : new Date();
    var year = now.getFullYear();
    var span = FESTIVAL_SPANS[type];
    if (!span) return year;
    var today = dateOnly(now).getTime();
    for (var offset = -1; offset <= 1; offset++) {
      var active = festivalDateInYear(type, year + offset);
      if (active && Math.round((today - dateOnly(active).getTime()) / 86400000) >= -span.before &&
          Math.round((today - dateOnly(active).getTime()) / 86400000) <= span.after) {
        return year + offset;
      }
    }
    for (var next = 0; next <= 1; next++) {
      var upcoming = festivalDateInYear(type, year + next);
      if (upcoming && dateOnly(upcoming).getTime() >= today) return year + next;
    }
    return year;
  }

  function festivalHref(type, date) {
    var id = FESTIVAL_ROUTE_IDS[type];
    if (!id) return "";
    return "/festivals/" + id + "/" + festivalYearFor(type, date) + "/";
  }

  window.AlistFestivalRoute = {
    idFor: function (type) { return FESTIVAL_ROUTE_IDS[type] || ""; },
    yearFor: festivalYearFor,
    hrefFor: festivalHref
  };

  function dateFestival() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    if (lunarFestivalInWindow(1, 1, 7, 15, now)) return "cny";
    if (lunarFestivalInWindow(8, 15, 3, 2, now)) return "mid-autumn";
    if ((month === 10 && day >= 25) || (month === 11 && day === 1)) return "halloween";
    if (month === 12 && day >= 20 && day <= 31) return "christmas";
    return "none";
  }

  function setMeta(type) {
    current = type || "none";
    document.documentElement.dataset.alistFestival = current;
    if (current !== "none") document.documentElement.dataset.alistFestivalYear = String(festivalYearFor(current));
    else delete document.documentElement.dataset.alistFestivalYear;
    try {
      window.dispatchEvent(new CustomEvent("alist:festival", { detail: current }));
    } catch (error) {
      // Ignore environments without CustomEvent.
    }
  }

  function clearEffects() {
    if (snowRaf) cancelAnimationFrame(snowRaf);
    snowRaf = 0;
    if (snowResize) {
      window.removeEventListener("resize", snowResize);
      snowResize = null;
    }
    if (fireworksRaf) cancelAnimationFrame(fireworksRaf);
    fireworksRaf = 0;
    if (fireworksResize) {
      window.removeEventListener("resize", fireworksResize);
      fireworksResize = null;
    }
    if (petalsRaf) cancelAnimationFrame(petalsRaf);
    petalsRaf = 0;
    if (petalsResize) {
      window.removeEventListener("resize", petalsResize);
      petalsResize = null;
    }
    if (batsTimer) clearTimeout(batsTimer);
    batsTimer = 0;
    if (halloweenTrigger) {
      halloweenTrigger();
      halloweenTrigger = null;
    }
    halloweenArmed = false;
    touchY = null;
  }

  function hideFestival() {
    clearEffects();
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null;
    setMeta("none");
  }

  function createLanterns() {
    var positions = [6, 18];
    for (var i = 0; i < positions.length; i++) {
      var lantern = document.createElement("span");
      lantern.className = "festival-lantern";
      lantern.style.left = positions[i] + "%";
      lantern.style.setProperty("--lantern-delay", (i === 0 ? -1.1 : -2.2) + "s");
      lantern.style.setProperty("--lantern-scale", i === 0 ? "0.92" : "1");
      lantern.innerHTML =
        '<i class="festival-lantern-cord"></i>' +
        '<b class="festival-lantern-cap"></b>' +
        '<b class="festival-lantern-body"></b>' +
        '<b class="festival-lantern-rib"></b>' +
        '<i class="festival-lantern-tassel"></i>';
      layer.appendChild(lantern);
    }
  }

  function createFireworks() {
    var canvas = document.createElement("canvas");
    canvas.id = "festival-fireworks";
    layer.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0;
    var h = 0;
    var particles = [];
    var rockets = [];
    var lastLaunch = 0;
    var colors = ["#fbbf24", "#f87171", "#f472b6", "#38bdf8", "#c4b5fd", "#fef3c7"];

    fireworksResize = function () {
      w = Math.min(window.innerWidth * 0.45, 580);
      h = Math.min(window.innerHeight * 0.5, 470);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    function burst(x, y) {
      var count = 42 + Math.floor(Math.random() * 26);
      var color = colors[Math.floor(Math.random() * colors.length)];
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 0.8 + Math.random() * 3.2;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.007 + Math.random() * 0.011,
          size: 1 + Math.random() * 2,
          color: Math.random() < 0.72 ? color : colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    function launch() {
      var targetX = w * (0.08 + Math.random() * 0.34);
      var targetY = h * (0.06 + Math.random() * 0.2);
      rockets.push({
        x: targetX,
        y: targetY + 40 + Math.random() * 50,
        targetX: targetX,
        targetY: targetY,
        vy: -(8 + Math.random() * 4),
        born: performance.now(),
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    function frame(now) {
      if (!ctx || !layer) return;
      ctx.clearRect(0, 0, w, h);
      if (!lastLaunch || now - lastLaunch > 1000) {
        lastLaunch = now;
        launch();
      }

      for (var r = rockets.length - 1; r >= 0; r--) {
        var rocket = rockets[r];
        rocket.y += rocket.vy;
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = rocket.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rocket.x, rocket.y + 20);
        ctx.lineTo(rocket.x, rocket.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (rocket.y <= rocket.targetY || now - rocket.born > 180) {
          burst(rocket.targetX, rocket.targetY);
          rockets.splice(r, 1);
        }
      }

      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.028;
        p.vx *= 0.985;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = Math.max(0, p.life * 0.32);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      fireworksRaf = requestAnimationFrame(frame);
    }

    fireworksResize();
    window.addEventListener("resize", fireworksResize);
    burst(w * 0.14, h * 0.16);
    burst(w * 0.3, h * 0.28);
    fireworksRaf = requestAnimationFrame(frame);
  }

  function createBats() {
    var batTemplate = new DOMParser().parseFromString(
      '<svg viewBox="0 0 72 36" aria-hidden="true">' +
        '<g class="festival-bat-wing festival-bat-wing-left">' +
        '<path d="M35 18 C27 8 16 3 2 7 C8 11 11 16 9 22 C11 21 14 20 17 20 C23 15 29 17 35 18 Z"/>' +
        "</g>" +
        '<g class="festival-bat-wing festival-bat-wing-right">' +
        '<path d="M37 18 C45 8 56 3 70 7 C64 11 61 16 63 22 C61 21 58 20 55 20 C49 15 43 17 37 18 Z"/>' +
        "</g>" +
        '<ellipse class="festival-bat-body" cx="36" cy="19" rx="5" ry="4"/>' +
        '<path class="festival-bat-ear" d="M32 15 L30 9 L36 14 Z"/>' +
        '<path class="festival-bat-ear" d="M40 15 L42 9 L36 14 Z"/>' +
        '<circle class="festival-bat-eye" cx="34" cy="18.5" r="1"/>' +
        '<circle class="festival-bat-eye" cx="38" cy="18.5" r="1"/>' +
        "</svg>",
      "image/svg+xml"
    ).documentElement;

    for (var i = 0; i < 24; i++) {
      var left = i % 2 === 0;
      var bat = document.createElement("span");
      bat.className = "festival-bat " + (left ? "from-left" : "from-right");
      bat.style.setProperty("--bat-delay", (Math.random() * 0.18).toFixed(2) + "s");
      bat.style.setProperty("--bat-x", (left ? 55 + Math.random() * 25 : -(55 + Math.random() * 25)).toFixed(1) + "vw");
      bat.style.setProperty("--bat-y", (-68 - Math.random() * 30).toFixed(1) + "vh");
      bat.style.setProperty("--bat-rot", (left ? 24 : -24) + Math.random() * 10 + "deg");
      bat.style.setProperty("--bat-scale", (0.6 + Math.random() * 0.65).toFixed(2));
      bat.appendChild(document.importNode(batTemplate, true));
      layer.appendChild(bat);
    }

    batsTimer = setTimeout(function () {
      if (!layer) return;
      var bats = layer.querySelectorAll(".festival-bat");
      for (var j = 0; j < bats.length; j++) {
        if (bats[j].parentNode) bats[j].parentNode.removeChild(bats[j]);
      }
    }, 3200);
  }

  function armHalloweenBats() {
    if (halloweenArmed) return;
    halloweenArmed = true;
    lastScrollY = window.scrollY || 0;

    function removeTrigger() {
      window.removeEventListener("wheel", onWheel, { passive: true });
      window.removeEventListener("touchstart", onTouchStart, { passive: true });
      window.removeEventListener("touchmove", onTouchMove, { passive: true });
      window.removeEventListener("scroll", onScroll, { passive: true });
      halloweenTrigger = null;
      halloweenArmed = false;
      touchY = null;
    }

    function trigger() {
      if (!halloweenArmed) return;
      removeTrigger();
      createBats();
    }

    function onWheel(event) {
      if (event.deltaY > 0) trigger();
    }

    function onTouchStart(event) {
      if (event.touches && event.touches[0]) touchY = event.touches[0].clientY;
    }

    function onTouchMove(event) {
      if (!event.touches || !event.touches[0]) return;
      var y = event.touches[0].clientY;
      if (touchY !== null && y < touchY - 5) trigger();
      touchY = y;
    }

    function onScroll() {
      var y = window.scrollY || 0;
      if (y > lastScrollY + 4) trigger();
      lastScrollY = y;
    }

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    halloweenTrigger = removeTrigger;
  }

  function createMidAutumn() {
    var clouds = document.createElement("span");
    clouds.className = "festival-mid-autumn-clouds";
    clouds.setAttribute("aria-hidden", "true");
    layer.appendChild(clouds);

    var moon = document.createElement("span");
    moon.className = "festival-mid-autumn-moon";
    moon.setAttribute("aria-hidden", "true");
    layer.appendChild(moon);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var canvas = document.createElement("canvas");
    canvas.id = "festival-osmanthus";
    layer.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var petals = [];
    var pw = 0;
    var ph = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ["#f7d489", "#ffe2a1", "#e9bc70", "#fff0c0"];

    petalsResize = function () {
      pw = window.innerWidth;
      ph = window.innerHeight;
      canvas.width = Math.floor(pw * dpr);
      canvas.height = Math.floor(ph * dpr);
      canvas.style.width = pw + "px";
      canvas.style.height = ph + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      petals = [];
      var count = Math.max(18, Math.min(46, Math.floor(pw / 34)));
      for (var i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * pw,
          y: Math.random() * ph,
          r: 1.5 + Math.random() * 2.3,
          vy: 0.16 + Math.random() * 0.34,
          vx: -0.16 + Math.random() * 0.32,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.012,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.34 + Math.random() * 0.46,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      for (var k = 0; k < 4; k++) {
        var a = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * p.r * 0.74, Math.sin(a) * p.r * 0.74, p.r * 0.58, p.r * 0.34, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff4c7";
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      if (!ctx || !layer) return;
      ctx.clearRect(0, 0, pw, ph);
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.x += p.vx + Math.sin((p.y + p.phase) / 80) * 0.18;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > ph + 10) {
          p.y = -10;
          p.x = Math.random() * pw;
        }
        if (p.x < -12) p.x = pw + 8;
        else if (p.x > pw + 12) p.x = -8;
        drawPetal(p);
      }
      ctx.globalAlpha = 1;
      petalsRaf = requestAnimationFrame(frame);
    }

    petalsResize();
    window.addEventListener("resize", petalsResize);
    frame();
  }

  function createSnow() {
    var snow = document.createElement("canvas");
    snow.id = "festival-snow";
    layer.appendChild(snow);
    var sctx = snow.getContext("2d");
    var flakes = [];
    var sw = 0;
    var sh = 0;

    snowResize = function () {
      sw = window.innerWidth;
      sh = window.innerHeight;
      snow.width = sw;
      snow.height = sh;
      flakes = [];
      var count = Math.max(40, Math.min(140, Math.floor(sw / 14)));
      for (var i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * sw,
          y: Math.random() * sh,
          r: 1 + Math.random() * 2.2,
          vy: 0.35 + Math.random() * 0.9,
          vx: -0.25 + Math.random() * 0.5,
          a: 0.35 + Math.random() * 0.45
        });
      }
    };

    function drawSnow() {
      if (!sctx || !layer) return;
      sctx.clearRect(0, 0, sw, sh);
      for (var i = 0; i < flakes.length; i++) {
        var flake = flakes[i];
        sctx.beginPath();
        sctx.fillStyle = "rgba(241,245,249," + flake.a + ")";
        sctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        sctx.fill();
        flake.y += flake.vy;
        flake.x += flake.vx;
        if (flake.y > sh + 4) {
          flake.y = -4;
          flake.x = Math.random() * sw;
        }
        if (flake.x < -4) flake.x = sw + 4;
        if (flake.x > sw + 4) flake.x = -4;
      }
      snowRaf = requestAnimationFrame(drawSnow);
    }

    snowResize();
    window.addEventListener("resize", snowResize);
    drawSnow();
  }

  function showFestival(type) {
    if (type !== "cny" && type !== "mid-autumn" && type !== "halloween" && type !== "christmas") {
      hideFestival();
      return;
    }

    clearEffects();
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = document.createElement("div");
    layer.id = "festival-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (type === "cny") {
      createLanterns();
      createFireworks();
    }
    if (type === "halloween") {
      armHalloweenBats();
    }
    if (type === "mid-autumn") {
      createMidAutumn();
    }
    if (type === "christmas") {
      if (!reduced) createSnow();
    }
    setMeta(type);
  }

  var seq = "";
  document.addEventListener("keydown", function (event) {
    if (document.body.classList.contains("snake-playing")) return;
    var target = event.target;
    if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || "") || target.isContentEditable)) return;
    if (!event.key || event.key.length !== 1) return;

    seq = (seq + event.key.toLowerCase()).slice(-32);
    if (seq.indexOf("festivaloff") !== -1 || seq.indexOf("nofestival") !== -1) {
      seq = "";
      hideFestival();
      return;
    }
    if (seq.indexOf("halloween") !== -1) {
      seq = "";
      showFestival("halloween");
      return;
    }
    var midAutumnWords = ["midautumn", "mid-autumn", "mid autumn", "midautumnfestival", "mid-autumn-festival", "mid autumn festival", "zhongqiu", "mooncake", "moon", "moonfestival"];
    if (midAutumnWords.some(function (word) { return seq.indexOf(word) !== -1; })) {
      seq = "";
      showFestival("mid-autumn");
      return;
    }
    if (seq.indexOf("christmas") !== -1) {
      seq = "";
      showFestival("christmas");
      return;
    }
    if (seq.indexOf("cny") !== -1 || seq.indexOf("chunjie") !== -1 || seq.indexOf("lantern") !== -1) {
      seq = "";
      showFestival("cny");
      return;
    }
    if (seq.indexOf("festival") !== -1) {
      seq = "";
      if (current === "cny") showFestival("mid-autumn");
      else if (current === "mid-autumn") showFestival("halloween");
      else if (current === "halloween") showFestival("christmas");
      else showFestival("cny");
    }
  });

  var query = new URLSearchParams(window.location.search).get("festival");
  if (query === "midautumn" || query === "zhongqiu" || query === "moon" || query === "mooncake") query = "mid-autumn";
  if (query === "cny" || query === "mid-autumn" || query === "halloween" || query === "christmas") {
    showFestival(query);
  } else {
    var initial = dateFestival();
    if (initial !== "none") showFestival(initial);
    else setMeta("none");
  }
})();
