/* Red signal traces (subtle at top, richer toward the DJ section) + wireframe DJ console for krishm.com */
(function () {
    var mode = "a";
  var freeze = false;
  var subtle = true;
  var ambient = document.querySelector(".ambient");
  if (!ambient || mode === "none") return;

  var RED = "225, 29, 46";        // --accent #e11d2e
  var RED_HOT = "255, 59, 74";    // --accent-hover #ff3b4a
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canvas = document.createElement("canvas");
  canvas.className = "ambient-redlines";
  canvas.setAttribute("aria-hidden", "true");
  var grid = ambient.querySelector(".ambient-grid");

  // A rides the drifting grid (traces stay on its lines); B and C sit behind the grid.
  if (mode === "a" && grid) grid.appendChild(canvas);
  else ambient.insertBefore(canvas, grid);

  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, dpr = 1, OX = 0, OY = 0, CELL = 76;
  var rngState = 0;

  function seeded(seed) {
    rngState = seed >>> 0;
    return function () {
      rngState = (rngState * 1664525 + 1013904223) >>> 0;
      return rngState / 4294967296;
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var host = canvas.parentElement;
    var rect = host.getBoundingClientRect();
    // For the grid host, measure layout size without its animated transform.
    var w = host === grid ? host.offsetWidth : rect.width;
    var h = host === grid ? host.offsetHeight : rect.height;
    W = w; H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    CELL = 4.75 * root;
    OX = OY = host === grid ? 5 * root : 0; // .ambient-grid is inset -5rem
  }

  /* ---------- Option A: Red Signal Traces ---------- */
  var tracesA = [], nodesA = [];
  function buildA() {
    var rnd = seeded(7);
    var cols = Math.ceil(W / CELL) + 2, rows = Math.ceil(H / CELL) + 2;
    tracesA = [];
    var lanes = [];
    for (var r0 = 1; r0 < rows; r0++) lanes.push({ h: true, lane: r0 });
    for (var c0 = 1; c0 < cols; c0++) lanes.push({ h: false, lane: c0 });
    // shuffle lanes so traces spread across the grid without stacking
    for (var k = lanes.length - 1; k > 0; k--) {
      var j = Math.floor(rnd() * (k + 1)); var tmp = lanes[k]; lanes[k] = lanes[j]; lanes[j] = tmp;
    }
    var count = Math.min(lanes.length, Math.max(16, Math.round((W * H) / 75000)));
    for (var i = 0; i < count; i++) {
      var horizontal = lanes[i].h;
      var span = horizontal ? W : H;
      tracesA.push({
        h: horizontal, lane: lanes[i].lane, dir: rnd() > 0.5 ? 1 : -1,
        speed: 70 + rnd() * 80,                 // px / s
        len: 150 + rnd() * 190,
        offset: (i / count) * (span + 500) + rnd() * 120,
        bright: 0.75 + rnd() * 0.25
      });
    }
    nodesA = [];
    for (var n = 0; n < 9; n++) {
      nodesA.push({
        c: 1 + Math.floor(rnd() * (cols - 2)),
        r: 1 + Math.floor(rnd() * (rows - 2)),
        phase: rnd() * Math.PI * 2,
        period: 3.5 + rnd() * 3
      });
    }
  }

  function drawA(t) {
    ctx.clearRect(0, 0, W, H);
    // soft glow at a few intersections
    nodesA.forEach(function (nd) {
      var x = OX + nd.c * CELL, y = OY + nd.r * CELL;
      var p = 0.5 + 0.5 * Math.sin((t / nd.period) * Math.PI * 2 + nd.phase);
      var a = 0.16 + 0.34 * p;
      var g = ctx.createRadialGradient(x, y, 0, x, y, 18 + 12 * p);
      g.addColorStop(0, "rgba(" + RED_HOT + "," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + RED + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 34, y - 34, 68, 68);
      ctx.fillStyle = "rgba(" + RED_HOT + "," + (0.5 + 0.45 * p).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    });
    tracesA.forEach(function (tr) {
      var span = (tr.h ? W : H) + 2 * CELL;
      var cycle = span + tr.len;
      var travel = (tr.offset + t * tr.speed) % cycle;
      // fade in/out near the ends of the run so traces never pop
      var edge = Math.min(1, travel / 140, (cycle - travel) / 140);
      var head = tr.dir > 0 ? travel - CELL : span + CELL - travel;
      var tail = tr.dir > 0 ? head - tr.len : head + tr.len;
      var lanePos = (tr.h ? OY : OX) + tr.lane * CELL + 0.5;
      var hx = tr.h ? head : lanePos, hy = tr.h ? lanePos : head;
      var tx = tr.h ? tail : lanePos, ty = tr.h ? lanePos : tail;
      var b = tr.bright * edge;
      // glow pass
      var gg = ctx.createLinearGradient(tx, ty, hx, hy);
      gg.addColorStop(0, "rgba(" + RED + ",0)");
      gg.addColorStop(1, "rgba(" + RED + "," + (0.42 * b).toFixed(3) + ")");
      ctx.strokeStyle = gg; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      // crisp core
      var cg = ctx.createLinearGradient(tx, ty, hx, hy);
      cg.addColorStop(0, "rgba(" + RED + ",0)");
      cg.addColorStop(0.55, "rgba(" + RED + "," + (0.6 * b).toFixed(3) + ")");
      cg.addColorStop(1, "rgba(" + RED_HOT + "," + (0.98 * b).toFixed(3) + ")");
      ctx.strokeStyle = cg; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      // head dot
      ctx.fillStyle = "rgba(255, 190, 194," + (0.9 * b).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(hx, hy, 1.7, 0, Math.PI * 2); ctx.fill();
    });
  }

  /* ---------- Option A, subtle: quieter, hairline, minimal glow ---------- */
  function buildASubtle() {
    var rnd = seeded(7);
    var cols = Math.ceil(W / CELL) + 2, rows = Math.ceil(H / CELL) + 2;
    tracesA = [];
    var lanes = [];
    for (var r0 = 1; r0 < rows; r0++) lanes.push({ h: true, lane: r0 });
    for (var c0 = 1; c0 < cols; c0++) lanes.push({ h: false, lane: c0 });
    for (var k = lanes.length - 1; k > 0; k--) {
      var j = Math.floor(rnd() * (k + 1)); var tmp = lanes[k]; lanes[k] = lanes[j]; lanes[j] = tmp;
    }
    // fewer simultaneous traces than v1 (~25% less), and fewer still on phones
    var base = Math.max(16, Math.round((W * H) / 75000));
    var count = Math.min(lanes.length, Math.max(W < 600 ? 6 : 10, Math.round(base * 0.75)));
    for (var i = 0; i < count; i++) {
      var horizontal = lanes[i].h;
      var span = horizontal ? W : H;
      tracesA.push({
        h: horizontal, lane: lanes[i].lane, dir: rnd() > 0.5 ? 1 : -1,
        speed: 42 + rnd() * 40,                 // px / s, slower than v1
        len: 130 + rnd() * 150,
        offset: (i / count) * (span + 500) + rnd() * 120,
        bright: 0.8 + rnd() * 0.2
      });
    }
    nodesA = [];
    for (var n = 0; n < 6; n++) {
      nodesA.push({
        c: 1 + Math.floor(rnd() * (cols - 2)),
        r: 1 + Math.floor(rnd() * (rows - 2)),
        phase: rnd() * Math.PI * 2,
        period: 6 + rnd() * 4                    // slow breath
      });
    }
  }

  function scrollDepthBoost() {
    var maxScroll = Math.max(1, (document.documentElement.scrollHeight || 1) - window.innerHeight);
    var prog = Math.max(0, Math.min(1, (window.scrollY || 0) / maxScroll));
    return 1 + 0.55 * prog; // 1.0x subtle at top -> 1.55x richer near the DJ video
  }

  function drawASubtle(t) {
    ctx.clearRect(0, 0, W, H);
    var boost = scrollDepthBoost();
    // faint intersection whispers at top, richer lower down
    nodesA.forEach(function (nd) {
      var x = OX + nd.c * CELL, y = OY + nd.r * CELL;
      var p = 0.5 + 0.5 * Math.sin((t / nd.period) * Math.PI * 2 + nd.phase);
      var a = Math.min(0.45, (0.08 + 0.13 * p) * boost);
      var g = ctx.createRadialGradient(x, y, 0, x, y, 7 + 4 * p);
      g.addColorStop(0, "rgba(" + RED + "," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + RED + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 12, y - 12, 24, 24);
      ctx.fillStyle = "rgba(" + RED_HOT + "," + Math.min(0.75, (0.22 + 0.16 * p) * boost).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x, y, 1.1, 0, Math.PI * 2); ctx.fill();
    });
    tracesA.forEach(function (tr) {
      var span = (tr.h ? W : H) + 2 * CELL;
      var cycle = span + tr.len;
      var travel = (tr.offset + t * tr.speed) % cycle;
      var edge = Math.min(1, travel / 160, (cycle - travel) / 160);
      var head = tr.dir > 0 ? travel - CELL : span + CELL - travel;
      var tail = tr.dir > 0 ? head - tr.len : head + tr.len;
      var lanePos = (tr.h ? OY : OX) + tr.lane * CELL + 0.5;
      var hx = tr.h ? head : lanePos, hy = tr.h ? lanePos : head;
      var tx = tr.h ? tail : lanePos, ty = tr.h ? lanePos : tail;
      var b = tr.bright * edge * boost;
      var cg = ctx.createLinearGradient(tx, ty, hx, hy);
      cg.addColorStop(0, "rgba(" + RED + ",0)");
      cg.addColorStop(0.6, "rgba(" + RED + "," + Math.min(0.65, 0.34 * b).toFixed(3) + ")");
      cg.addColorStop(1, "rgba(" + RED_HOT + "," + Math.min(0.95, 0.64 * b).toFixed(3) + ")");
      ctx.strokeStyle = cg; ctx.lineWidth = 1; ctx.lineCap = "butt";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
    });
  }

  /* ---------- Option B: Red Diagonal Light Streaks ---------- */
  var streaksB = [], linesB = [];
  function buildB() {
    var rnd = seeded(19);
    streaksB = [];
    for (var i = 0; i < 7; i++) {
      streaksB.push({
        pos: rnd(),
        width: 26 + rnd() * 70,
        speed: (0.012 + rnd() * 0.02) * (i % 3 === 0 ? -1 : 1),
        alpha: 0.16 + rnd() * 0.16,
        core: rnd() > 0.4
      });
    }
    linesB = [];
    for (var j = 0; j < 4; j++) {
      linesB.push({ pos: rnd(), speed: 0.006 + rnd() * 0.008, alpha: 0.22 + rnd() * 0.14, len: 0.35 + rnd() * 0.4, phase: rnd() });
    }
  }

  function drawB(t) {
    ctx.clearRect(0, 0, W, H);
    var ang = -62 * Math.PI / 180; // steep architectural angle
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var nx = -dy, ny = dx;
    var diag = Math.hypot(W, H);
    var cx = W / 2, cy = H / 2;

    // broad, faint crimson architectural bands
    streaksB.forEach(function (s) {
      var p = ((s.pos + t * s.speed) % 1 + 1) % 1;
      var off = (p - 0.5) * diag * 1.25;
      var bx = cx + nx * off, by = cy + ny * off;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      var g = ctx.createLinearGradient(0, -s.width / 2, 0, s.width / 2);
      g.addColorStop(0, "rgba(" + RED + ",0)");
      g.addColorStop(0.5, "rgba(" + RED + "," + s.alpha.toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + RED + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(-diag, -s.width / 2, diag * 2, s.width);
      if (s.core) {
        // thin bright edge line along one side of the band, like a lit architectural reveal
        var lg = ctx.createLinearGradient(-diag, 0, diag, 0);
        lg.addColorStop(0, "rgba(" + RED_HOT + ",0)");
        lg.addColorStop(0.5, "rgba(" + RED_HOT + "," + (s.alpha * 2.2).toFixed(3) + ")");
        lg.addColorStop(1, "rgba(" + RED_HOT + ",0)");
        ctx.strokeStyle = lg; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-diag, -s.width / 2 + 1); ctx.lineTo(diag, -s.width / 2 + 1); ctx.stroke();
      }
      ctx.restore();
    });

    // thin diagonal laser / stage-light streaks sliding along their own line
    linesB.forEach(function (l) {
      var off = (l.pos - 0.5) * diag * 1.1 + Math.sin(t * 0.15 + l.phase * 6) * 18;
      var slide = (((l.phase + t * l.speed) % 1.4) - 0.2); //  -0.2 .. 1.2 along the line
      var half = diag * l.len / 2;
      var center = (slide - 0.5) * diag * 1.3;
      var bx = cx + nx * off, by = cy + ny * off;
      var x1 = bx + dx * (center - half), y1 = by + dy * (center - half);
      var x2 = bx + dx * (center + half), y2 = by + dy * (center + half);
      var g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, "rgba(" + RED + ",0)");
      g.addColorStop(0.5, "rgba(" + RED_HOT + "," + l.alpha.toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + RED + ",0)");
      ctx.save();
      ctx.strokeStyle = g; ctx.lineCap = "round";
      ctx.shadowColor = "rgba(" + RED + ",0.6)"; ctx.shadowBlur = 8;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    });
  }

  /* ---------- Option C: Red Waveform Ribbons ---------- */
  var ribbonsC = [];
  function buildC() {
    ribbonsC = [
      { y: 0.13, amp: 18, f1: 0.0062, f2: 0.017,  mix: 0.35, speed: 0.9,  alpha: 0.52, width: 1.3 },
      { y: 0.42, amp: 30, f1: 0.0044, f2: 0.013,  mix: 0.45, speed: -0.6, alpha: 0.40, width: 1.1 },
      { y: 0.60, amp: 28, f1: 0.0052, f2: 0.021,  mix: 0.30, speed: 0.75, alpha: 0.46, width: 1.2 },
      { y: 0.88, amp: 20, f1: 0.0075, f2: 0.015,  mix: 0.40, speed: -1.0, alpha: 0.50, width: 1.2 }
    ];
  }

  function wave(r, x, t, k) {
    // amplitude swells and falls along x, like a recorded audio take
    var env = 0.35 + 0.65 * Math.pow(Math.sin(x * 0.0021 + t * 0.25 * k + r.y * 9), 2);
    var ph = t * r.speed;
    return r.amp * env * (Math.sin(x * r.f1 + ph) * (1 - r.mix) + Math.sin(x * r.f2 - ph * 1.7) * r.mix + Math.sin(x * r.f1 * 2.3 + ph * 0.5) * 0.18);
  }

  function drawC(t) {
    ctx.clearRect(0, 0, W, H);
    ribbonsC.forEach(function (r, i) {
      var baseY = H * r.y;
      // faint baseline (scope axis)
      ctx.strokeStyle = "rgba(" + RED + ",0.10)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, baseY + 0.5); ctx.lineTo(W, baseY + 0.5); ctx.stroke();

      var pts = [];
      for (var x = -4; x <= W + 4; x += 3) pts.push([x, baseY + wave(r, x, t, i + 1)]);

      // soft fill between wave and baseline gives a ribbon feel without heaviness
      ctx.beginPath();
      ctx.moveTo(pts[0][0], baseY);
      pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
      ctx.lineTo(pts[pts.length - 1][0], baseY);
      ctx.closePath();
      ctx.fillStyle = "rgba(" + RED + "," + (r.alpha * 0.12).toFixed(3) + ")";
      ctx.fill();

      ctx.save();
      ctx.shadowColor = "rgba(" + RED + ",0.55)"; ctx.shadowBlur = 7;
      ctx.strokeStyle = "rgba(" + RED + "," + r.alpha.toFixed(3) + ")";
      ctx.lineWidth = r.width; ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(function (p, idx) { if (idx) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.stroke();
      ctx.restore();

      // thin companion harmonic, slightly offset, for a layered ribbon
      ctx.strokeStyle = "rgba(" + RED_HOT + "," + (r.alpha * 0.35).toFixed(3) + ")";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (var x2 = -4; x2 <= W + 4; x2 += 3) {
        var y2 = baseY + wave(r, x2, t, i + 1) * 0.55 + 6 * Math.sin(x2 * 0.003 + t * 0.4);
        if (x2 === -4) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    });
    // readability: full strength in the side margins, gentler behind the central content column
    var mask = ctx.createLinearGradient(0, 0, W, 0);
    mask.addColorStop(0, "rgba(0,0,0,1)");
    mask.addColorStop(0.10, "rgba(0,0,0,1)");
    mask.addColorStop(0.20, "rgba(0,0,0,0.5)");
    mask.addColorStop(0.80, "rgba(0,0,0,0.5)");
    mask.addColorStop(0.90, "rgba(0,0,0,1)");
    mask.addColorStop(1, "rgba(0,0,0,1)");
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  var builders = { a: buildA, b: buildB, c: buildC };
  var drawers = { a: drawA, b: drawB, c: drawC };
  if (mode === "a" && subtle) { builders.a = buildASubtle; drawers.a = drawASubtle; }
  if (!drawers[mode]) return;
  var FROZEN_T = { a: 6.4, b: 9.0, c: 5.2 };

  function build() { resize(); builders[mode](); }

  var start = null, raf = 0;
  function frame(ts) {
    if (start === null) start = ts;
    drawers[mode]((ts - start) / 1000);
    raf = requestAnimationFrame(frame);
  }
  function renderStatic(t) {
    cancelAnimationFrame(raf);
    drawers[mode](t);
  }
  function run() {
    if (freeze) renderStatic(FROZEN_T[mode]);
    else if (reduce.matches) renderStatic(FROZEN_T[mode] * 0.5);
    else { start = null; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  }

  build();
  run();
  window.addEventListener("resize", function () { build(); run(); });
  if (typeof reduce.addEventListener === "function") reduce.addEventListener("change", run);

  /* ---------- Subtle A only: hairline wireframe DJ console around the Off-grid Krish video ---------- */
  if (mode === "a" && subtle) (function () {
    var section = document.getElementById("hobbies");
    var reel = section && section.querySelector(".reel");
    if (!section || !reel) return;
    var NS = "http://www.w3.org/2000/svg";
    section.classList.add("has-dj-console");
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "dj-console");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    section.insertBefore(svg, section.firstChild);

    function el(name, attrs, parent) {
      var e = document.createElementNS(NS, name);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    }
    var f = function (n) { return Math.round(n * 10) / 10; };

    function platter(cx, cy, R, dir, delay) {
      var g = el("g", { "class": "dj-platter" });
      el("circle", { cx: f(cx), cy: f(cy), r: f(R), "class": "dj-line dj-strong" }, g);
      el("circle", { cx: f(cx), cy: f(cy), r: f(R * 0.86), "class": "dj-line dj-dim" }, g);
      el("circle", { cx: f(cx), cy: f(cy), r: f(R * 0.62), "class": "dj-line" }, g);
      el("circle", { cx: f(cx), cy: f(cy), r: f(R * 0.24), "class": "dj-line dj-dim" }, g);
      el("circle", { cx: f(cx), cy: f(cy), r: 1.6, "class": "dj-dot" }, g);
      // platter grip ticks around the outer ring
      var ticks = 36;
      for (var i = 0; i < ticks; i++) {
        var a = (i / ticks) * Math.PI * 2;
        var r1 = R * 0.89, r2 = R * 0.97;
        el("line", {
          x1: f(cx + Math.cos(a) * r1), y1: f(cy + Math.sin(a) * r1),
          x2: f(cx + Math.cos(a) * r2), y2: f(cy + Math.sin(a) * r2),
          "class": "dj-line dj-dim"
        }, g);
      }
      // faint crimson cue-marker arc that slowly rotates
      var rc = R * 0.74;
      var a0 = -Math.PI / 2, a1 = a0 + Math.PI * 0.42;
      var arc = el("path", {
        d: "M" + f(cx + Math.cos(a0) * rc) + " " + f(cy + Math.sin(a0) * rc) +
           " A" + f(rc) + " " + f(rc) + " 0 0 1 " + f(cx + Math.cos(a1) * rc) + " " + f(cy + Math.sin(a1) * rc),
        "class": "dj-cue" + (dir < 0 ? " dj-cue-rev" : "")
      }, g);
      arc.style.transformOrigin = f(cx) + "px " + f(cy) + "px";
      arc.style.animationDelay = delay + "s";
      // pitch-style marker at 12 o'clock on the outer ring
      el("line", { x1: f(cx), y1: f(cy - R * 0.62), x2: f(cx), y2: f(cy - R * 0.5), "class": "dj-line dj-red" }, g);
    }

    function fader(x, y1, y2, knobAt) {
      var g = el("g", { "class": "dj-fader" });
      el("line", { x1: f(x), y1: f(y1), x2: f(x), y2: f(y2), "class": "dj-line" }, g);
      var n = Math.max(4, Math.floor((y2 - y1) / 14));
      for (var i = 0; i <= n; i++) {
        var y = y1 + ((y2 - y1) * i) / n;
        var len = i % 3 === 0 ? 7 : 4;
        el("line", { x1: f(x - len), y1: f(y), x2: f(x - 2), y2: f(y), "class": "dj-line dj-dim" }, g);
        el("line", { x1: f(x + 2), y1: f(y), x2: f(x + len), y2: f(y), "class": "dj-line dj-dim" }, g);
      }
      var ky = y1 + (y2 - y1) * knobAt;
      el("rect", { x: f(x - 7), y: f(ky - 2.5), width: 14, height: 5, rx: 1, "class": "dj-knob" }, g);
    }

    function crossfader(x1, x2, y, pos) {
      var g = el("g", { "class": "dj-cross" });
      el("line", { x1: f(x1), y1: f(y), x2: f(x2), y2: f(y), "class": "dj-line" }, g);
      var n = 16;
      for (var i = 0; i <= n; i++) {
        var x = x1 + ((x2 - x1) * i) / n;
        var len = i === n / 2 ? 6 : 3.5;
        el("line", { x1: f(x), y1: f(y - len), x2: f(x), y2: f(y - 1.5), "class": "dj-line dj-dim" }, g);
      }
      var kx = x1 + (x2 - x1) * pos;
      el("rect", { x: f(kx - 3), y: f(y - 8), width: 6, height: 16, rx: 1, "class": "dj-knob dj-knob-red" }, g);
    }

    // hairline traces that run in from the page edges and meet the console
    function vfeed(x, y1, y2) {
      if (y2 - y1 < 8) return;
      var ln = el("line", { x1: f(x), y1: f(y1), x2: f(x), y2: f(y2), "class": "dj-feed" });
      var grad = document.createElementNS(NS, "linearGradient");
      var id = "djfeed" + Math.round(x);
      grad.setAttribute("id", id);
      grad.setAttribute("gradientUnits", "userSpaceOnUse");
      grad.setAttribute("x1", f(x)); grad.setAttribute("y1", f(y1));
      grad.setAttribute("x2", f(x)); grad.setAttribute("y2", f(y2));
      [["0", "0"], ["1", "0.34"]].forEach(function (s) {
        var st = document.createElementNS(NS, "stop");
        st.setAttribute("offset", s[0]);
        st.setAttribute("stop-color", "#e11d2e");
        st.setAttribute("stop-opacity", s[1]);
        grad.appendChild(st);
      });
      svg.appendChild(grad);
      ln.setAttribute("stroke", "url(#" + id + ")");
      ln.style.stroke = "url(#" + id + ")";
      el("circle", { cx: f(x), cy: f(y2), r: 1.4, "class": "dj-dot" });
    }

    function feed(x1, y, x2) {
      el("line", { x1: f(x1), y1: f(y), x2: f(x2), y2: f(y), "class": "dj-feed" });
      el("circle", { cx: f(x2), cy: f(y), r: 1.4, "class": "dj-dot" });
    }

    function layout() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var sr = section.getBoundingClientRect();
      var rr = reel.getBoundingClientRect();
      var W = sr.width, H = sr.height;
      svg.setAttribute("viewBox", "0 0 " + f(W) + " " + f(H));
      svg.setAttribute("width", f(W));
      svg.setAttribute("height", f(H));
      var L = rr.left - sr.left, Rr = rr.right - sr.left;
      var T = rr.top - sr.top, B = rr.bottom - sr.top;
      var vh = rr.height;
      var below = H - B;            // space between video bottom and section bottom
      var mobile = W < 700;

      if (!mobile) {
        var gL = L, gR = W - Rr;    // side gutters
        var cy = T + vh * 0.5;
        var R = Math.min(gL, gR) * 0.42;
        var cxL = gL * 0.5, cxR = W - gR * 0.5;
        platter(cxL, cy, R, 1, 0);
        platter(cxR, cy, R, -1, -9);
        // channel faders under each platter
        var fy1 = cy + R + 26, fy2 = B - 4;
        if (fy2 - fy1 > 50) {
          fader(cxL, fy1, fy2, 0.38);
          fader(cxR, fy1, fy2, 0.55);
        }
        // traces feeding the platters from the outer edges
        // vertical traces drop in from above and meet the top of each platter
        vfeed(cxL, 0, cy - R - 12);
        vfeed(cxR, 0, cy - R - 12);
        // mixer strip under the video: EQ ticks at both ends, crossfader in the middle
        var yb = B + Math.min(below * 0.5, 30);
        var cw = Math.min(300, rr.width * 0.3);
        crossfader((L + Rr) / 2 - cw / 2, (L + Rr) / 2 + cw / 2, yb, 0.46);
        feed(0, yb, L + 40);
        feed(W, yb, Rr - 40);
      } else {
        // mobile: clear dual mini platters above top corners + crisp crossfader rail below
        var yb2 = B + Math.min(below * 0.55, 22);
        var Rm = 18;
        platter(L + 34, T - Rm - 10, Rm, 1, 0);
        platter(Rr - 34, T - Rm - 10, Rm, -1, -9);
        var cw2 = Math.min(200, rr.width * 0.56);
        crossfader((L + Rr) / 2 - cw2 / 2, (L + Rr) / 2 + cw2 / 2, yb2, 0.46);
      }
      // chassis hairline: thin frame just outside the video, with corner brackets
      var o = mobile ? 5 : 10;
      var br = mobile ? 12 : 22;
      var x1 = L - o, x2 = Rr + o, y1 = T - o, y2 = B + o;
      var frame = el("g", { "class": "dj-chassis" });
      [[x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]].forEach(function (c) {
        el("path", {
          d: "M" + f(c[0] + c[2] * br) + " " + f(c[1]) + " L" + f(c[0]) + " " + f(c[1]) + " L" + f(c[0]) + " " + f(c[1] + c[3] * br),
          "class": "dj-line dj-red"
        }, frame);
      });
      if (!mobile) {
        // short chassis edges between the corner brackets
        el("line", { x1: f(x1 + br), y1: f(y1), x2: f(x1 + br + 60), y2: f(y1), "class": "dj-line dj-dim" }, frame);
        el("line", { x1: f(x2 - br - 60), y1: f(y1), x2: f(x2 - br), y2: f(y1), "class": "dj-line dj-dim" }, frame);
      }
    }

    layout();
    var raf = 0;
    window.addEventListener("resize", function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    window.addEventListener("load", layout);
  })();
})();
