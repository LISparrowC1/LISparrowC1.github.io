(function (root) {
  "use strict";

  if (root.AlistChristmasScene) return;

  var W = 600;
  var H = 600;
  var BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash(x, y, seed) {
    var n = Math.imul(x + 13, 374761393) + Math.imul(y + 7, 668265263) + Math.imul(seed || 0, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function hex(value) {
    var v = value.replace("#", "");
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  }

  function createBuffer() {
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    var image = ctx.createImageData(W, H);
    var data = image.data;
    return { canvas: canvas, ctx: ctx, image: image, data: data };
  }

  function put(buffer, x, y, rgb, alpha) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    var i = (y * W + x) * 4;
    var a = alpha === undefined ? 1 : alpha;
    var data = buffer.data;
    if (a >= 1) {
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255;
    } else {
      data[i] = data[i] * (1 - a) + rgb[0] * a;
      data[i + 1] = data[i + 1] * (1 - a) + rgb[1] * a;
      data[i + 2] = data[i + 2] * (1 - a) + rgb[2] * a;
      data[i + 3] = 255;
    }
  }

  function rect(buffer, x, y, w, h, rgb, alpha) {
    x = Math.round(x);
    y = Math.round(y);
    for (var yy = y; yy < y + h; yy++) {
      for (var xx = x; xx < x + w; xx++) put(buffer, xx, yy, rgb, alpha);
    }
  }

  function ditherRect(buffer, x, y, w, h, rgbA, rgbB, seed, bias) {
    for (var yy = y; yy < y + h; yy++) {
      for (var xx = x; xx < x + w; xx++) {
        var t = (BAYER[yy & 3][xx & 3] + 0.5) / 16 + (bias || 0);
        put(buffer, xx, yy, t > hash(xx, yy, seed) ? rgbA : rgbB);
      }
    }
  }

  function skyColor(y) {
    var stops = [
      [0, [19, 39, 62]],
      [90, [28, 53, 78]],
      [190, [45, 74, 98]],
      [275, [78, 94, 111]],
      [335, [140, 116, 111]],
      [380, [201, 147, 114]],
      [424, [242, 191, 140]]
    ];
    for (var i = 1; i < stops.length; i++) {
      if (y <= stops[i][0]) {
        var a = stops[i - 1];
        var b = stops[i];
        var t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
        return [
          a[1][0] + (b[1][0] - a[1][0]) * t,
          a[1][1] + (b[1][1] - a[1][1]) * t,
          a[1][2] + (b[1][2] - a[1][2]) * t
        ];
      }
    }
    return stops[stops.length - 1][1];
  }

  function drawSky(buffer) {
    for (var y = 0; y < 430; y++) {
      var base = skyColor(y);
      for (var x = 0; x < W; x++) {
        var d = (BAYER[y & 3][x & 3] + 0.5) / 16 - 0.5;
        put(buffer, x, y, [
          Math.round(base[0] + d * 7),
          Math.round(base[1] + d * 7),
          Math.round(base[2] + d * 7)
        ]);
      }
    }
  }

  function pixelCircle(buffer, cx, cy, radius, rgb, shade, seed) {
    for (var y = cy - radius; y <= cy + radius; y++) {
      for (var x = cx - radius; x <= cx + radius; x++) {
        var dx = x - cx;
        var dy = y - cy;
        if (dx * dx + dy * dy > radius * radius) continue;
        var c = rgb;
        if (shade && (dx * 0.6 + dy * 0.8 > radius * 0.28)) c = shade;
        if (hash(x, y, seed) > 0.92) c = [Math.min(255, c[0] + 12), Math.min(255, c[1] + 10), Math.min(255, c[2] + 7)];
        put(buffer, x, y, c);
      }
    }
  }

  function drawStars(buffer) {
    var white = hex("#fff4d6");
    var blue = hex("#cde5ff");
    for (var i = 0; i < 96; i++) {
      var x = Math.floor(hash(i, 9, 12) * (W - 10)) + 5;
      var y = Math.floor(hash(i, 17, 18) * 286) + 6;
      var big = hash(i, 29, 22) > 0.86;
      var c = hash(i, 31, 9) > 0.52 ? white : blue;
      put(buffer, x, y, c, 0.88);
      if (big) {
        put(buffer, x + 1, y, c, 0.7);
        put(buffer, x - 1, y, c, 0.5);
        put(buffer, x, y + 1, c, 0.7);
        put(buffer, x, y - 1, c, 0.5);
      }
    }
  }

  function ridgeHeight(x, peaks, baseline) {
    var h = baseline;
    for (var i = 0; i < peaks.length; i++) {
      var p = peaks[i];
      var t = (x - p[0]) / p[1];
      h -= p[2] * Math.exp(-t * t * 2.1);
    }
    return h;
  }

  function drawMountains(buffer) {
    var back = { color: hex("#334d66"), light: hex("#c4d9e8"), peaks: [[92, 62, 74], [245, 80, 48], [468, 72, 82], [578, 45, 36]], base: 350, seed: 41 };
    var front = { color: hex("#28445a"), light: hex("#d3e4ef"), peaks: [[22, 52, 40], [166, 54, 34], [380, 68, 52], [532, 55, 48]], base: 387, seed: 77 };
    [back, front].forEach(function (range) {
      for (var x = 0; x < W; x += 2) {
        var ridge = ridgeHeight(x, range.peaks, range.base);
        ridge = Math.round(ridge / 2) * 2;
        for (var y = ridge; y < 432; y += 1) {
          var depth = y - ridge;
          var color = range.color;
          if (y < 340 && depth < 4 + hash(x, y, range.seed) * 5 && range.peaks.some(function (p) { return Math.abs(x - p[0]) < p[1] * 0.64; })) {
            color = range.light;
          } else if (depth > 45) {
            color = range.seed === 41 ? hex("#2b435a") : hex("#1d3549");
          }
          if (hash(x >> 1, y >> 1, range.seed + 3) > 0.87) {
            var d = range.seed === 41 ? 13 : 9;
            color = [Math.min(255, color[0] + d), Math.min(255, color[1] + d), Math.min(255, color[2] + d)];
          }
          put(buffer, x, y, color);
          put(buffer, x + 1, y, color);
        }
      }
    });
  }

  function smoothHill(x, baseline, amp, freq, phase) {
    return baseline + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 1.9) * amp * 0.38;
  }

  function drawSnowGround(buffer) {
    var snow = hex("#d4e5f1");
    var snowLight = hex("#eef7ff");
    var snowShade = hex("#afcce1");
    var snowDeep = hex("#98bbd4");
    // far hill
    for (var x = 0; x < W; x++) {
      var y0 = Math.round(smoothHill(x, 408, 11, 0.013, 1.2));
      for (var y = y0; y < H; y++) {
        var ratio = (y - y0) / 180;
        var c = ratio < 0.22 ? snowLight : ratio < 0.55 ? snow : snowShade;
        var d = (BAYER[y & 3][x & 3] + 0.5) / 16 - 0.5;
        c = [Math.round(c[0] + d * 7), Math.round(c[1] + d * 7), Math.round(c[2] + d * 6)];
        put(buffer, x, y, c);
      }
    }
    // mid slope
    for (var x2 = 0; x2 < W; x2++) {
      var y1 = Math.round(smoothHill(x2, 456, 15, 0.011, 2.6));
      for (var y2 = y1; y2 < H; y2++) {
        var ratio2 = (y2 - y1) / 170;
        var c2 = ratio2 < 0.25 ? snowLight : ratio2 < 0.6 ? snow : snowShade;
        if (y2 > 540) c2 = snowDeep;
        var d2 = (BAYER[y2 & 3][x2 & 3] + 0.5) / 16 - 0.5;
        put(buffer, x2, y2, [Math.round(c2[0] + d2 * 6), Math.round(c2[1] + d2 * 6), Math.round(c2[2] + d2 * 6)]);
      }
    }
    // foreground drift
    for (var x3 = 0; x3 < W; x3++) {
      var y3 = Math.round(smoothHill(x3, 512, 12, 0.014, 4.4));
      for (var y3i = y3; y3i < H; y3i++) {
        var ratio3 = (y3i - y3) / 110;
        var c3 = ratio3 < 0.3 ? snowLight : ratio3 < 0.72 ? snow : snowShade;
        var d3 = (BAYER[y3i & 3][x3 & 3] + 0.5) / 16 - 0.5;
        put(buffer, x3, y3i, [Math.round(c3[0] + d3 * 6), Math.round(c3[1] + d3 * 6), Math.round(c3[2] + d3 * 6)]);
      }
    }
    // snow dither flecks on the lit crests
    for (var i = 0; i < 420; i++) {
      var fx = Math.floor(hash(i, 3, 101) * W);
      var fy = Math.floor(425 + hash(i, 8, 55) * 160);
      if (hash(fx, fy, 4) > 0.52) put(buffer, fx, fy, hash(i, 7, 8) > 0.5 ? [255, 255, 255] : [156, 193, 221], 0.32);
    }
    // blue shadows for a path toward the tree
    for (var j = 0; j < 90; j++) {
      var sx = 300 + Math.round((hash(j, 3, 31) - 0.5) * (120 + j * 1.9));
      var sy = 548 - Math.floor(j * 1.15);
      if (hash(j, 5, 7) > 0.5) put(buffer, sx, sy, hex("#c5ddec"), 0.45);
    }
  }

  function drawPine(buffer, cx, top, height, maxW, seed, withSnow) {
    var trunkH = Math.max(4, Math.round(height * 0.13));
    var bodyH = height - trunkH;
    var base = top + bodyH;
    rect(buffer, cx - 1, base - 2, 2, trunkH + 2, hex("#4a3124"));
    var rows = Math.max(4, Math.floor(bodyH / 2));
    for (var row = 0; row < rows; row++) {
      var y = Math.round(top + (bodyH * row) / rows);
      var p = (row + 0.6) / rows;
      var w = Math.round((maxW * (0.2 + 0.8 * p)) / 2) * 2;
      var x0 = Math.round(cx - w / 2);
      for (var x = x0; x < x0 + w; x++) {
        var rel = (x - x0) / Math.max(1, w - 1);
        var c = rel < 0.2 ? hex("#176044") : rel < 0.62 ? hex("#0f4935") : hex("#0a3327");
        if (rel > 0.86) c = hex("#072a20");
        if (hash(x, y, seed) > 0.86) c = rel < 0.35 ? hex("#267553") : hex("#0d3a2c");
        if (withSnow && row < 2 && rel > 0.15 && rel < 0.82) c = hash(x, y, seed + 1) > 0.35 ? hex("#e5f2fc") : hex("#bdd9eb");
        put(buffer, x, y, c);
        if (row + 1 < rows) put(buffer, x, y + 1, c);
      }
      if (withSnow && row > 2 && row % 3 === 0) {
        var tx = x0 + Math.round(w * (hash(row, cx, seed) > 0.5 ? 0.18 : 0.72));
        put(buffer, tx, y, hex("#e7f3fd"));
        put(buffer, tx + 1, y, hex("#d2e6f4"));
      }
    }
  }

  function drawVillage(buffer) {
    function house(x, y, w, h, roof, seed) {
      var wall = hex("#594237");
      var wallLight = hex("#775744");
      var trim = hex("#3e2c26");
      rect(buffer, x, y, w, h, wall);
      for (var xx = x + 2; xx < x + w - 2; xx += 5) rect(buffer, xx, y + 2, 1, h - 4, wallLight, 0.6);
      // roof steps
      for (var row = 0; row < Math.ceil(w / 2); row += 2) {
        var rw = Math.max(2, w - row * 2 + 4);
        var rx = Math.round(x + row - 2);
        var ry = y - 12 + row;
        rect(buffer, rx, ry, rw, 4, hex(roof));
        rect(buffer, rx + 2, ry, rw - 4, 2, hex("#e1eff8"));
      }
      rect(buffer, x + 4, y + h - 12, 8, 12, trim);
      var windowColor = hex("#ffd274");
      [[x + 16, y + 10], [x + w - 24, y + 10]].forEach(function (p) {
        rect(buffer, p[0], p[1], 9, 9, trim);
        rect(buffer, p[0] + 2, p[1] + 2, 5, 5, windowColor);
        put(buffer, p[0] + 2, p[1] + 2, [255, 245, 190]);
      });
      // chimney and pixels of smoke
      rect(buffer, x + w - 14, y - 24, 6, 16, trim);
      for (var s = 0; s < 5; s++) {
        put(buffer, x + w - 13 + s * 2, y - 28 - s * 5, hex("#d5dce1"), 0.52 - s * 0.07);
        put(buffer, x + w - 12 + s * 2, y - 29 - s * 5, hex("#e2e8ea"), 0.42 - s * 0.06);
      }
      // tiny porch light
      put(buffer, x + w / 2 - 1, y + h - 17, [255, 213, 128]);
      put(buffer, x + w / 2, y + h - 17, [255, 238, 180]);
    }
    house(60, 418, 58, 42, "#60413a", 31);
    house(484, 410, 62, 46, "#60413a", 44);
    // fence posts near the village
    var fence = hex("#7e634a");
    for (var i = 0; i < 7; i++) {
      var fx = 34 + i * 13;
      rect(buffer, fx, 450, 2, 12, fence);
      rect(buffer, fx, 453, 13, 2, hex("#9b7e5d"));
    }
    for (var j = 0; j < 7; j++) {
      var fx2 = 510 + j * 12;
      if (fx2 < 596) {
        rect(buffer, fx2, 447, 2, 12, fence);
        rect(buffer, fx2, 450, 12, 2, hex("#9b7d5b"));
      }
    }
  }

  function drawTree(buffer) {
    // trunk with roots
    var trunk = hex("#573525");
    var trunkDark = hex("#3f281e");
    var trunkLight = hex("#76503a");
    rect(buffer, 286, 436, 28, 70, trunk);
    rect(buffer, 300, 436, 14, 70, trunkDark);
    rect(buffer, 290, 440, 3, 58, trunkLight, 0.7);
    rect(buffer, 280, 498, 40, 7, trunkDark);
    rect(buffer, 276, 504, 20, 4, trunkDark, 0.9);
    rect(buffer, 308, 504, 22, 4, trunkDark, 0.9);
    var tiers = [
      { top: 108, bottom: 214, startW: 18, endW: 118, base: ["#0b3d2c", "#104c36", "#155940"], seed: 12 },
      { top: 188, bottom: 306, startW: 58, endW: 214, base: ["#0a3a2a", "#0f4a34", "#15573f"], seed: 22 },
      { top: 278, bottom: 404, startW: 98, endW: 300, base: ["#0a3929", "#0e4832", "#14563d"], seed: 32 },
      { top: 366, bottom: 492, startW: 142, endW: 366, base: ["#083425", "#0d4430", "#12513a"], seed: 42 }
    ];
    tiers.forEach(function (tier) {
      var rows = tier.bottom - tier.top;
      for (var row = 0; row < rows; row += 2) {
        var y = tier.top + row;
        var p = (row + 0.4) / rows;
        var w = Math.round((tier.startW + (tier.endW - tier.startW) * Math.pow(p, 0.92)) / 2) * 2;
        var x0 = Math.round(300 - w / 2);
        for (var x = x0; x < x0 + w; x++) {
          var rel = (x - x0) / Math.max(1, w - 1);
          var palette = rel < 0.18 ? tier.base[2] : rel < 0.58 ? tier.base[1] : rel < 0.84 ? tier.base[0] : "#072b20";
          var seedHash = hash(x >> 1, y >> 1, tier.seed);
          var c = hex(palette);
          if (seedHash > 0.84) c = hex(rel < 0.3 ? "#227550" : rel < 0.62 ? "#186044" : "#0c3a2c");
          if (seedHash < 0.08) c = hex("#0a3326");
          // snow sitting on the upper edges of each tier
          if (row < 6 && rel > 0.12 && rel < 0.88) {
            c = seedHash > 0.28 ? hex("#eaf5fd") : hex("#c8e1f1");
          } else if (row >= 6 && row % 12 === 0) {
            var snowChance = hash(x, y, tier.seed + 4);
            var edgeDistance = Math.min(rel, 1 - rel);
            if (snowChance > 0.62 && edgeDistance < 0.3) c = hex("#dbeef9");
          } else if (row >= 6 && row < 12 && rel > 0.25 && rel < 0.72 && hash(x, y, tier.seed + 9) > 0.6) {
            c = hex("#bfdbea");
          }
          put(buffer, x, y, c);
          put(buffer, x, y + 1, c);
        }
        // little dark branch shadow at the bottom edge
        if (row === rows - 2) {
          for (var xs = x0 + 2; xs < x0 + w - 2; xs += 2) put(buffer, xs, y + 1, hex("#061f17"), 0.45);
        }
      }
    });
    // trunk visible below branches
    rect(buffer, 288, 486, 24, 18, trunk);
    rect(buffer, 300, 486, 12, 18, trunkDark);
    // warm fairy lights nested in the branches
    var lights = [
      [300, 128, "#fff0bb"], [276, 164, "#ffe08a"], [324, 178, "#ffd16f"], [300, 206, "#ffe9ad"],
      [254, 236, "#ffd06e"], [286, 250, "#ffe8a9"], [332, 258, "#ffe08a"], [362, 282, "#ffcf70"],
      [232, 294, "#ffe6a2"], [300, 316, "#ffd476"], [344, 330, "#fff0bb"], [204, 342, "#ffdc80"],
      [390, 350, "#ffe6a2"], [264, 374, "#ffcb68"], [330, 386, "#ffe6a2"], [414, 388, "#ffd477"],
      [185, 404, "#ffe8a9"], [450, 412, "#ffd06e"], [236, 444, "#ffd477"], [372, 448, "#ffe8a9"]
    ];
    lights.forEach(function (light) {
      var c = hex(light[2]);
      put(buffer, light[0], light[1], c);
      put(buffer, light[0] + 1, light[1], c);
      put(buffer, light[0], light[1] + 1, c);
      put(buffer, light[0] + 1, light[1] + 1, c);
      put(buffer, light[0] - 1, light[1], [255, 236, 166], 0.3);
      put(buffer, light[0] + 2, light[1] + 1, [255, 220, 130], 0.25);
    });
    // pixel star
    var gold = hex("#ffd36b");
    var goldLight = hex("#fff0b4");
    var goldDark = hex("#e7a72f");
    var star = [
      [294, 72, 12, 10], [280, 82, 40, 9], [270, 91, 60, 6], [284, 97, 32, 8], [291, 105, 18, 9], [294, 113, 12, 6]
    ];
    star.forEach(function (r) { rect(buffer, r[0], r[1], r[2], r[3], gold); });
    rect(buffer, 294, 76, 10, 4, goldLight);
    rect(buffer, 286, 86, 8, 4, goldLight);
    rect(buffer, 274, 92, 14, 3, goldLight, 0.85);
    rect(buffer, 300, 100, 14, 4, goldDark, 0.7);
    rect(buffer, 296, 110, 8, 3, goldDark, 0.7);
  }

  function drawSnowman(buffer) {
    var white = hex("#f3f9ff");
    var shade = hex("#c9deee");
    var coal = hex("#14232f");
    // shadow
    for (var i = 0; i < 66; i++) put(buffer, 96 + i, 502 + Math.round(Math.sin(i / 8) * 2), hex("#90b5d1"), 0.45);
    rect(buffer, 76, 470, 54, 38, white);
    rect(buffer, 116, 476, 10, 30, shade);
    rect(buffer, 84, 500, 38, 6, shade, 0.85);
    rect(buffer, 86, 440, 34, 32, white);
    rect(buffer, 110, 447, 8, 24, shade);
    rect(buffer, 93, 417, 22, 25, white);
    rect(buffer, 108, 424, 6, 17, shade);
    // scarf
    rect(buffer, 90, 436, 28, 5, hex("#c5423f"));
    rect(buffer, 111, 440, 7, 19, hex("#a23131"));
    put(buffer, 114, 444, hex("#ef6d60"));
    put(buffer, 115, 450, hex("#ef6d60"));
    // face
    rect(buffer, 98, 423, 3, 3, coal);
    rect(buffer, 106, 423, 3, 3, coal);
    rect(buffer, 102, 430, 10, 3, hex("#f08a2b"));
    rect(buffer, 110, 431, 3, 2, hex("#d9721e"));
    // buttons
    rect(buffer, 101, 448, 3, 3, coal);
    rect(buffer, 101, 459, 3, 3, coal);
    rect(buffer, 101, 470, 3, 3, coal);
    // twig arms
    rect(buffer, 62, 452, 26, 3, hex("#6a452b"));
    rect(buffer, 66, 444, 3, 10, hex("#6a452b"));
    rect(buffer, 106, 452, 28, 3, hex("#6a452b"));
    rect(buffer, 129, 443, 3, 11, hex("#6a452b"));
    // little red bucket hat
    rect(buffer, 94, 409, 20, 4, hex("#b73b38"));
    rect(buffer, 98, 403, 12, 7, hex("#b73b38"));
  }

  function drawCreeper(buffer) {
    var green = hex("#5ca746");
    var greenDark = hex("#3c7d37");
    var face = hex("#10251d");
    rect(buffer, 454, 445, 29, 28, green);
    rect(buffer, 470, 445, 13, 28, greenDark);
    for (var i = 0; i < 26; i++) {
      var x = 455 + Math.floor(hash(i, 9, 14) * 26);
      var y = 447 + Math.floor(hash(i, 3, 19) * 23);
      put(buffer, x, y, hash(i, 5, 4) > 0.5 ? hex("#6cb957") : hex("#4a923d"));
    }
    rect(buffer, 460, 452, 5, 5, face);
    rect(buffer, 471, 452, 5, 5, face);
    rect(buffer, 466, 458, 4, 7, face);
    rect(buffer, 461, 464, 4, 4, face);
    rect(buffer, 471, 464, 4, 4, face);
  }

  function drawPostLights(buffer) {
    [[152, 446], [444, 446]].forEach(function (pos) {
      var x = pos[0];
      var y = pos[1];
      rect(buffer, x, y, 3, 48, hex("#4e3828"));
      rect(buffer, x - 2, y + 48, 7, 3, hex("#3f2c22"));
      rect(buffer, x - 6, y, 15, 4, hex("#3c2b22"));
      rect(buffer, x - 4, y + 4, 11, 15, hex("#1c302f"));
      rect(buffer, x - 1, y + 6, 5, 11, hex("#ffd476"));
      rect(buffer, x, y + 8, 2, 7, hex("#fff1ba"));
      rect(buffer, x - 6, y + 18, 15, 3, hex("#3c2b22"));
    });
  }

  function drawForegroundDetails(buffer) {
    // snow mounds and tufts in front of the tree
    for (var i = 0; i < 160; i++) {
      var x = Math.floor(hash(i, 4, 61) * 480) + 60;
      var y = Math.floor(516 + hash(i, 7, 72) * 62);
      var c = hash(i, 9, 21) > 0.5 ? [255, 255, 255] : [170, 204, 228];
      put(buffer, x, y, c, 0.42);
    }
    // fallen stars / icy glints on the snow
    [[72, 534], [130, 566], [486, 528], [526, 560], [226, 582], [391, 574]].forEach(function (p, idx) {
      put(buffer, p[0], p[1], [255, 244, 196], 0.85);
      put(buffer, p[0] - 1, p[1], [205, 230, 250], 0.45 + (idx % 2) * 0.15);
      put(buffer, p[0] + 1, p[1], [205, 230, 250], 0.45);
      put(buffer, p[0], p[1] + 1, [205, 230, 250], 0.35);
    });
  }

  function addGlows(ctx) {
    function glow(cx, cy, radius, inner, outer) {
      var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(0.35, outer);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.restore();
    }
    glow(452, 102, 96, "rgba(255,235,173,0.38)", "rgba(255,213,138,0.13)");
    glow(300, 90, 66, "rgba(255,213,112,0.42)", "rgba(255,183,84,0.15)");
    [[76, 457], [500, 450]].forEach(function (p) {
      glow(p[0], p[1], 30, "rgba(255,207,111,0.33)", "rgba(255,178,76,0.1)");
    });
    [[152, 460], [444, 460]].forEach(function (p) {
      glow(p[0], p[1], 34, "rgba(255,217,130,0.32)", "rgba(255,174,79,0.1)");
    });
    [300, 270, 340, 378].forEach(function (x, i) {
      glow(x, 290 + i * 52, 24, "rgba(255,214,126,0.13)", "rgba(255,184,82,0.04)");
    });
  }

  function draw(canvas) {
    if (!canvas || !canvas.getContext) return false;
    canvas.width = W;
    canvas.height = H;
    var buffer = createBuffer();
    drawSky(buffer);
    drawStars(buffer);
    // the moon sits in front of the stars but behind the mountains
    pixelCircle(buffer, 452, 102, 31, hex("#ffefb8"), hex("#e2c987"), 81);
    pixelCircle(buffer, 443, 94, 5, hex("#e4cc8c"), null, 21);
    pixelCircle(buffer, 462, 112, 4, hex("#e3cb8a"), null, 22);
    pixelCircle(buffer, 458, 89, 3, hex("#ecd594"), null, 25);
    drawMountains(buffer);
    // distant pines along the horizon
    drawPine(buffer, 42, 366, 56, 24, 61, true);
    drawPine(buffer, 80, 352, 74, 30, 62, true);
    drawPine(buffer, 224, 374, 46, 20, 63, true);
    drawPine(buffer, 264, 360, 56, 22, 64, true);
    drawPine(buffer, 346, 358, 60, 24, 65, true);
    drawPine(buffer, 392, 370, 48, 20, 66, true);
    drawPine(buffer, 526, 352, 76, 32, 67, true);
    drawPine(buffer, 568, 370, 54, 22, 68, true);
    drawSnowGround(buffer);
    drawVillage(buffer);
    drawPine(buffer, 172, 388, 92, 44, 71, true);
    drawPine(buffer, 498, 386, 96, 50, 72, true);
    drawTree(buffer);
    drawSnowman(buffer);
    drawCreeper(buffer);
    drawPostLights(buffer);
    drawForegroundDetails(buffer);

    buffer.ctx.putImageData(buffer.image, 0, 0);
    addGlows(buffer.ctx);

    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(buffer.canvas, 0, 0);
    return true;
  }

  root.AlistChristmasScene = { draw: draw, width: W, height: H };
})(window);
