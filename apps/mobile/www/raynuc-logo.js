/* eslint-disable */
/*!
 * Raynuc Learning animated logo  (v2.2, Sage Study)
 * A small cursive "r" drawn like pen ink, from Raynuc's own sketch.
 * Every tap rubs it out and draws a different form: Your r, r and planet,
 * Pen, Planet, Underline, Bright idea, Notebook.
 * It is always alive: once drawn, the ink shimmers like fresh pen, the mark
 * breathes gently, the r's line keeps waving slowly like living ink, and the
 * planet, moon, star and pen float a little.
 *
 * Use:   load this file with a script tag, then
 *        <raynuc-logo size="120"></raynuc-logo>
 *
 * Attributes:
 *   size      pixel size (default 96), or "auto" to size it with CSS
 *   shape     "circle" (round badge, default) | "square" (rounded square, for app icons)
 *   theme     "tile" (sage tile, white ink, default) | "ink" (sage ink, no tile) | "night" (light sage ink for dark screens) | "white"
 *   variant   which drawing to start on: 0-6 or a name (r, planet, pen, saturn, line, spark, notebook)
 *   autoplay  seconds between automatic redraws, e.g. autoplay="2.5" (good for a loading screen)
 *   static    not alive: no drawing, shimmer or floating, just the finished mark
 *   (people who turn on Reduce Motion on their device also get the still mark)
 * Colours can be changed with CSS: --raynuc-ink, --raynuc-accent, --raynuc-tile, --raynuc-tile-2
 * Methods:   el.next()  el.redraw()  el.go(index)
 * Event:     "raynuc-change"  (event.detail = { index, name })
 *
 * No dependencies. Works in plain HTML, React/Next.js (as a custom element) and Electron.
 */
(function (root) {
  'use strict';

  /* ---------- small helpers ---------- */
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rr(rng, a, b) { return a + (b - a) * rng(); }
  function smooth(e0, e1, x) { var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  // smooth periodic noise: sum of a few sines with random phase
  function makeNoise(rng) {
    var k = [[1, 1], [2, 0.55], [3, 0.35], [5, 0.18]].map(function (f) { return [f[0], f[1], rng() * Math.PI * 2]; });
    return function (x) { var s = 0; for (var i = 0; i < k.length; i++) s += k[i][1] * Math.sin(k[i][0] * x + k[i][2]); return s / 2.08; };
  }
  function rot(p, cx, cy, a) {
    var c = Math.cos(a), s = Math.sin(a), x = p[0] - cx, y = p[1] - cy;
    return [cx + x * c - y * s, cy + x * s + y * c];
  }
  // Catmull-Rom through control points -> dense points
  function spline(cp, per) {
    per = per || 14;
    var out = [];
    for (var i = 0; i < cp.length - 1; i++) {
      var p0 = cp[Math.max(0, i - 1)], p1 = cp[i], p2 = cp[i + 1], p3 = cp[Math.min(cp.length - 1, i + 2)];
      for (var j = 0; j < per; j++) {
        var t = j / per, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(cp[cp.length - 1]);
    return out;
  }
  // resample to even spacing so drawing speed is steady
  function resample(pts, step) {
    var out = [pts[0]], carry = 0;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy);
      var pos = step - carry;
      while (pos <= d) { out.push([a[0] + dx * pos / d, a[1] + dy * pos / d]); pos += step; }
      carry = d - (pos - step);
    }
    var last = pts[pts.length - 1], tail = out[out.length - 1];
    if (Math.abs(last[0] - tail[0]) + Math.abs(last[1] - tail[1]) > 0.05) out.push(last);
    return out;
  }

  /* ---------- pen strokes ---------- */
  // loose hand-drawn loop: radius drifts, ends overlap
  function loop(rng, o) {
    var noise = makeNoise(rng), pts = [], n = Math.round(150 * o.turns);
    var sq = rr(rng, 0.95, 1.05), tilt = rr(rng, -0.6, 0.6);
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = o.start + o.dir * t * o.turns * Math.PI * 2;
      var r = o.r + (o.r2 - o.r) * t + noise(a) * (o.wob || 1.3);
      var p = [o.cx + Math.cos(a) * r * sq, o.cy + Math.sin(a) * r / sq];
      pts.push(rot(p, o.cx, o.cy, tilt));
    }
    return { pts: pts, w: o.w };
  }
  // solid ink dot: a tight spiral of the pen
  function blob(rng, cx, cy, r) {
    var pts = [], turns = rr(rng, 2.1, 2.6), st = rng() * 6.28, n = 90;
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = st + t * turns * 6.28, rad = r * 0.62 * (1 - t) + 0.2;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * rr(rng, 0.97, 1.03)]);
    }
    return { pts: pts, w: r * 0.95, flat: true };
  }
  // coloured-in dot: zig-zag hatching like filling a bubble with a pen
  function hatch(rng, cx, cy, R) {
    var cp = [], d = 2.7, ang = rr(rng, -0.9, -0.5), dir = 1;
    for (var y = -R + d * 0.6; y <= R - d * 0.4; y += d) {
      var h = Math.sqrt(Math.max(0, R * R - y * y)) * rr(rng, 0.85, 1.08);
      cp.push([-h * dir, y], [h * dir, y + d * 0.15]);
      dir = -dir;
    }
    cp = cp.map(function (p) { return rot([cx + p[0], cy + p[1]], cx, cy, ang); });
    return { pts: spline(cp, 6), w: 2.3 };
  }
  function line(rng, cp, w, per) { return { pts: spline(cp, per || 16), w: w }; }
  function jit(rng, p, a) { return [p[0] + rr(rng, -a, a), p[1] + rr(rng, -a, a)]; }

  /* ---------- the drawings: a small cursive r, a planet and a line ---------- */
  var C = 50;
  // The r, traced from Raynuc's own hand sketch: rising stem, loop at the top,
  // a shoulder to the right, then a dip and a flick up like a small v.
  var R_PTS = [[29.2, 72.2], [42.4, 55.7], [49.7, 40.8], [49, 29.9], [40.8, 23.3], [29.2, 22.7], [20, 26.6], [17.7, 33.2], [24.3, 39.2], [39.1, 43.4], [54, 46.4], [59.4, 50.5], [59.2, 61], [57.8, 74.5], [60.5, 77.2], [66, 71.5], [76, 59.5], [87, 47.4]];
  function rStroke(rng, o) {
    o = o || {};
    var s = o.s || 1, cx = o.cx == null ? 0 : o.cx, cy = o.cy == null ? 0 : o.cy, a = o.j == null ? 0.7 : o.j;
    var cp = R_PTS.map(function (p) { return jit(rng, [C + (p[0] - 52.4 + cx) * s, C + (p[1] - 50 + cy) * s], a * s); });
    if (o.tail) cp = cp.concat(o.tail);
    var st = line(rng, cp, (o.w || 6) * Math.max(0.75, s), 10); st.wave = true; return st;
  }
  function ellipse(rng, cx, cy, r, squash, tilt, w, turns, accent) {
    var s = loop(rng, { cx: cx, cy: cy, r: r, r2: r, start: rr(rng, -3, -2.2), dir: 1, turns: turns || rr(rng, 1.05, 1.12), w: w, wob: 0.9 });
    s.pts = s.pts.map(function (p) { return rot([p[0], cy + (p[1] - cy) * squash], cx, cy, tilt); });
    s.accent = !!accent;
    return s;
  }
  function acc(s) { s.accent = true; return s; }
  function bob(s) { s.bob = true; return s; } // floats a little while the logo is alive
  var VARIANTS = [
    { name: 'r', label: 'Your r', make: function (rng) { return [rStroke(rng, { s: 0.88, w: 6.4 })]; } },
    { name: 'planet', label: 'r and planet', make: function (rng) {
      // the flick of the r flies off and lands as a small planet
      return [rStroke(rng, { s: 0.8, cx: -6, cy: 5, w: 6 }), bob(acc(blob(rng, 79, 26, 6.8)))];
    } },
    { name: 'pen', label: 'Pen', make: function (rng) {
      // the r, then a pen whose nib rests where the flick ends
      var tip = [70.5, 49], u = [0.5, -0.866], n = [0.866, 0.5];
      function P(x, y, a) { return jit(rng, [tip[0] + u[0] * x + n[0] * y, tip[1] + u[1] * x + n[1] * y], a == null ? 0.35 : a); }
      var body = [[0.6, 0.2], [7.5, -3.4], [11, -4.3], [19, -4.5], [26.5, -4.2], [29, -2.6], [29.5, 0], [29, 2.6], [26.5, 4.2], [19, 4.5], [11, 4.3], [7.5, 3.4], [0, -0.2]];
      var pen = bob(line(rng, body.map(function (p) { return P(p[0], p[1]); }), 3.4, 9));
      var band = bob(line(rng, [P(11.5, -4.1, 0.2), P(12, 0, 0.2), P(11.5, 4.1, 0.2)], 2.8, 8));
      var slit = bob(acc(line(rng, [P(1.8, 0, 0.1), P(6.6, 0, 0.1)], 2.2, 8)));
      var hole = bob(acc(blob(rng, P(7.6, 0, 0)[0], P(7.6, 0, 0)[1], 2.2)));
      return [rStroke(rng, { s: 0.74, cx: -10, cy: 6, w: 6 }), pen, band, slit, hole];
    } },
    { name: 'saturn', label: 'Planet', make: function (rng) {
      var t = rr(rng, -0.42, -0.3);
      return [
        loop(rng, { cx: C, cy: C, r: 17, r2: 16.2, start: rr(rng, -2.6, -2.0), dir: 1, turns: rr(rng, 1.12, 1.2), w: 5.2 }),
        acc(hatch(rng, C + 1.5, C + 2, 11.5)),
        ellipse(rng, C, C, 34, 0.3, t, 3.8, rr(rng, 1.02, 1.08), false),
        bob(acc(blob(rng, 82, 24, 4.6)))
      ];
    } },
    { name: 'line', label: 'Underline', make: function (rng) {
      // the r, then one pen line swept under it
      var u = [[15, 84], [36, 82.5], [58, 80.5], [78, 77], [88, 72.5]].map(function (p) { return jit(rng, p, 0.7); });
      var ul = acc(line(rng, u, 4.6, 14)); ul.wave = true;
      return [rStroke(rng, { s: 0.8, cy: -6, w: 6 }), ul];
    } },
    { name: 'spark', label: 'Bright idea', make: function (rng) {
      function star(cx, cy, s, w) {
        var cp = [[0, -1], [0.16, -0.16], [1, 0], [0.16, 0.16], [0, 1], [-0.16, 0.16], [-1, 0], [-0.16, -0.16], [0, -1.02]];
        return line(rng, cp.map(function (p) { return jit(rng, [cx + p[0] * s, cy + p[1] * s], s * 0.04); }), w, 10);
      }
      return [rStroke(rng, { s: 0.9, cx: -2, cy: 4, w: 6 }), bob(acc(star(81, 24, 8.5, 3.2))), bob(acc(blob(rng, 70, 13.5, 2.6)))];
    } },
    { name: 'notebook', label: 'Notebook', make: function (rng) {
      // a notebook page with spiral rings, the r written on it
      var page = line(rng, [[30, 16], [74, 15.5], [80.5, 17], [82, 23], [82.5, 50], [82, 79], [80, 84.5], [74, 85.5], [30, 86], [27.5, 84], [27, 50], [27.5, 18], [30.5, 16.2]].map(function (p) { return jit(rng, p, 0.45); }), 4.2, 9);
      var out = [page];
      [26, 39, 52, 65, 78].forEach(function (y) {
        out.push(acc(loop(rng, { cx: 26.5, cy: y, r: 3.6, r2: 3.4, start: rr(rng, -2.6, -2.2), dir: 1, turns: rr(rng, 0.92, 1), w: 2.6, wob: 0.2 })));
      });
      out.push(acc(line(rng, [[38, 76], [56, 75.4], [74, 74.8]].map(function (p) { return jit(rng, p, 0.4); }), 2.4, 10)));
      out.push(rStroke(rng, { s: 0.58, cx: 14, cy: -2, w: 5.4 }));
      return out;
    } }
  ];

  /* ---------- build a drawing ---------- */
  function build(index, seed) {
    var v = VARIANTS[((index % VARIANTS.length) + VARIANTS.length) % VARIANTS.length];
    var rng = rngFrom(seed * 7919 + 13);
    var strokes = v.make(rng);
    var t = 0, GAP = 70;
    strokes.forEach(function (s) {
      s.pts = resample(s.pts, 0.55);
      var L = (s.pts.length - 1) * 0.55;
      s.len = L;
      s.dur = 110 + 5.2 * Math.pow(L, 0.85);
      s.t0 = t; t += s.dur + GAP;
      var nz = makeNoise(rng);
      s.width = function (u) { // pen pressure along the stroke
        if (s.flat) return s.w;
        var p = 0.55 + 0.45 * smooth(0, 0.1, u);
        p *= 1 - 0.38 * smooth(0.84, 1, u);
        return s.w * p * (1 + 0.07 * nz(u * 9));
      };
    });
    return { name: v.name, label: v.label, strokes: strokes, total: t - GAP };
  }
  function ease(t) { return 0.3 * t + 0.7 * (0.5 - 0.5 * Math.cos(Math.PI * t)); }

  // progress of every stroke at time ms (ms >= total means finished)
  function progressAt(d, ms) {
    return d.strokes.map(function (s) { return Math.min(1, Math.max(0, (ms - s.t0) / s.dur)); }).map(ease);
  }

  /* ---------- turn strokes into SVG paths (variable width pen) ---------- */
  function f(n) { return Math.round(n * 100) / 100; }
  function strokePaths(s, prog, wv) {
    if (!(prog > 0)) return '';
    var pts = s.pts;
    if (wv && s.wave) {
      // living ink: a slow wave travels along the stroke, ends held a little steadier
      var a = wv.amp, t = wv.t, N = pts.length;
      pts = pts.map(function (p, i) {
        var u = i / (N - 1), env = 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
        return [p[0] + a * 0.45 * env * Math.sin(p[1] * 0.12 + t * 1.9),
                p[1] + a * env * Math.sin(p[0] * 0.13 - t * 2.6)];
      });
    }
    var n = pts.length, end = prog * (n - 1), k = Math.floor(end), fr = end - k;
    var use = pts.slice(0, k + 1);
    if (k < n - 1 && fr > 0) use.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * fr, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * fr]);
    if (use.length < 2) use.push([use[0][0] + 0.01, use[0][1]]);
    var out = '', start = 0, q = function (i) { return Math.round(s.width(i / (n - 1)) / 0.18) * 0.18; };
    var cur = q(0);
    for (var i = 1; i < use.length; i++) {
      var w = q(Math.min(i, n - 1));
      if (w !== cur || i - start >= 80 || i === use.length - 1) {
        var d = 'M' + f(use[start][0]) + ' ' + f(use[start][1]);
        for (var j = start + 1; j <= i; j++) d += 'L' + f(use[j][0]) + ' ' + f(use[j][1]);
        out += '<path d="' + d + '" stroke-width="' + f(cur) + '"/>';
        start = i; cur = w;
      }
    }
    return out;
  }

  var THEMES = {
    tile: { ink: 'var(--raynuc-ink, #ffffff)', acc: 'var(--raynuc-accent, #A6E0CE)', tile: true },
    ink: { ink: 'var(--raynuc-ink, #2D6B5B)', acc: 'var(--raynuc-accent, #3E9A80)', tile: false },
    night: { ink: 'var(--raynuc-ink, #71C3AB)', acc: 'var(--raynuc-accent, #A6E0CE)', tile: false },
    white: { ink: 'var(--raynuc-ink, #ffffff)', acc: 'var(--raynuc-accent, #A6E0CE)', tile: false }
  };
  // plain colours, for exports that can't use CSS variables
  var PLAIN = { tile: ['#ffffff', '#A6E0CE'], ink: ['#2D6B5B', '#3E9A80'], night: ['#71C3AB', '#A6E0CE'], white: ['#ffffff', '#A6E0CE'] };

  function toSVG(d, progs, opt) {
    opt = opt || {};
    var th = opt.theme || 'tile', uid = opt.uid || 'rl', boil = opt.boil == null ? 1 : opt.boil;
    if (opt.shape === 'circle' && !THEMES[th].tile) th = 'tile'; // the round badge always wears the sage fill with light ink
    var ink = opt.plain ? PLAIN[th][0] : THEMES[th].ink, acc = opt.plain ? PLAIN[th][1] : THEMES[th].acc, size = opt.size ? ' width="' + opt.size + '" height="' + opt.size + '"' : '';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"' + size + ' role="img" aria-label="Raynuc Learning">';
    s += '<defs>';
    var circle = opt.shape === 'circle', badge = THEMES[th].tile || circle;
    if (badge) {
      var t1 = opt.plain ? '#33735F' : 'var(--raynuc-tile, #33735F)', t2 = opt.plain ? '#28614F' : 'var(--raynuc-tile-2, #28614F)';
      s += '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t1 + '"/><stop offset="1" stop-color="' + t2 + '"/></linearGradient>';
    }
    s += '<filter id="' + uid + 'f" filterUnits="userSpaceOnUse" x="-4" y="-4" width="108" height="108"><feTurbulence type="fractalNoise" baseFrequency="0.34" numOctaves="2" seed="' + boil + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter>';
    s += '</defs>';
    if (circle) s += '<circle cx="50" cy="50" r="46" fill="url(#' + uid + 'g)"/>';
    else if (badge) s += '<rect x="4" y="4" width="92" height="92" rx="24" fill="url(#' + uid + 'g)"/>';
    if (circle) s += '<g transform="translate(50 50) scale(.8) translate(-50 -50)">';
    s += '<g fill="none" stroke="' + ink + '" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + uid + 'f)">';
    var bb = opt.bob || [0, 0], bt = bb[0] || bb[1] ? ' transform="translate(' + f(bb[0]) + ' ' + f(bb[1]) + ')"' : '';
    d.strokes.forEach(function (st, i) {
      var p = strokePaths(st, progs[i], opt.wave); if (!p) return;
      if (st.accent) p = '<g stroke="' + acc + '">' + p + '</g>';
      s += st.bob && bt ? '<g' + bt + '>' + p + '</g>' : p;
    });
    s += '</g>' + (circle ? '</g>' : '') + '</svg>';
    return s;
  }

  var API = {
    variants: VARIANTS.map(function (v) { return { name: v.name, label: v.label }; }),
    build: build,
    progressAt: progressAt,
    toSVG: toSVG,
    // finished drawing as an SVG string (for static files)
    svg: function (index, seed, opt) { var d = build(index, seed || 1); return toSVG(d, d.strokes.map(function () { return 1; }), opt); }
  };

  /* ---------- <raynuc-logo> custom element ---------- */
  if (typeof window !== 'undefined' && window.customElements && !customElements.get('raynuc-logo')) {
    var uidN = 0;
    var Elem = function () { return Reflect.construct(HTMLElement, [], Elem); };
    Elem.prototype = Object.create(HTMLElement.prototype);
    Elem.prototype.constructor = Elem;
    Object.setPrototypeOf(Elem, HTMLElement);
    Object.defineProperty(Elem, 'observedAttributes', { get: function () { return ['size', 'theme', 'variant', 'autoplay', 'static', 'shape']; } });

    Elem.prototype.connectedCallback = function () {
      if (!this._root) {
        this._root = this.attachShadow({ mode: 'open' });
        this._root.innerHTML = '<style>:host{display:inline-block;line-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none;border-radius:26%}:host(:focus-visible){box-shadow:0 0 0 3px rgba(45,107,91,.45)}#w{width:100%;height:100%;transform-origin:50% 50%}svg{width:100%;height:100%;display:block;overflow:visible}</style><div id="w"></div>';
        this._w = this._root.getElementById('w');
        this._uid = 'rl' + (++uidN) + '_';
        this._seed = (Math.random() * 1e6) | 0;
        this._boil = 1;
        this.setAttribute('role', 'button');
        if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
        if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Raynuc Learning logo. Press to draw another form');
        var self = this;
        this.addEventListener('click', function () { self.next(); });
        this.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.next(); } });
        // rest when scrolled out of view, so a page full of logos stays light
        this._vis = true;
        if (window.IntersectionObserver) {
          this._io = new IntersectionObserver(function (en) { self._vis = en[en.length - 1].isIntersecting; if (self._vis) self._loop(); });
        }
      }
      if (this._io) this._io.observe(this);
      this._size();
      this._index = this._parseVariant();
      this._data = build(this._index, this._seed);
      this._phase = 'draw'; this._t0 = performance.now();
      if (this._still()) this._phase = 'idle';
      this._loop();
      this._auto();
    };
    Elem.prototype.disconnectedCallback = function () { cancelAnimationFrame(this._raf); clearInterval(this._timer); this._raf = null; if (this._io) this._io.disconnect(); };
    Elem.prototype.attributeChangedCallback = function (name) {
      if (!this._root) return;
      if (name === 'size') this._size();
      if (name === 'autoplay') this._auto();
      if (name === 'variant') this.go(this._parseVariant());
      this._paint();
    };
    Elem.prototype._still = function () {
      return this.hasAttribute('static') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    Elem.prototype._size = function () { var a = this.getAttribute('size'); if (a === 'auto') { this.style.width = ''; this.style.height = ''; return; } var s = parseFloat(a) || 96; this.style.width = s + 'px'; this.style.height = s + 'px'; };
    Elem.prototype._parseVariant = function () {
      var v = this.getAttribute('variant'); if (v == null) return 0;
      var i = parseInt(v, 10); if (!isNaN(i)) return i;
      for (var k = 0; k < VARIANTS.length; k++) if (VARIANTS[k].name === v) return k;
      return 0;
    };
    Elem.prototype._auto = function () {
      clearInterval(this._timer);
      var s = parseFloat(this.getAttribute('autoplay'));
      var self = this;
      if (s > 0) this._timer = setInterval(function () { if (self._phase === 'idle') self.next(); }, Math.max(1.2, s) * 1000);
    };
    Elem.prototype.next = function () { this.go(this._index + 1); };
    Elem.prototype.redraw = function () { this.go(this._index, true); };
    Elem.prototype.go = function (i) {
      if (!this._data) return;
      this._target = ((i % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
      this._seed = (this._seed * 16807 + 1) % 2147483647;
      if (this._still()) { this._swap(); this._phase = 'idle'; this._paint(); return; }
      if (this._phase !== 'erase') { this._phase = 'erase'; this._t0 = performance.now(); this._eraseFrom = this._progs || progressAt(this._data, 1e9); }
      if (this._w.animate) this._w.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(.9) rotate(-4deg)', offset: .3 }, { transform: 'scale(1.05) rotate(2deg)', offset: .65 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 520, easing: 'ease-out' });
      this._loop();
    };
    Elem.prototype._swap = function () {
      this._index = this._target;
      this._data = build(this._index, this._seed);
      this.dispatchEvent(new CustomEvent('raynuc-change', { detail: { index: this._index, name: VARIANTS[this._index].name, label: VARIANTS[this._index].label }, bubbles: true }));
    };
    Elem.prototype._loop = function () {
      if (this._raf) return;
      var self = this, lastBoil = 0, lastPaint = 0;
      var tick = function (now) {
        self._raf = null;
        if (!self.isConnected) return;
        if (self._phase === 'idle' && !self._vis) return; // paused until it scrolls back into view
        if (self._phase === 'idle' && now - lastPaint < 32) { self._raf = requestAnimationFrame(tick); return; } // ~30 fps when resting
        lastPaint = now;
        var still = self._still();
        if (!still && now - lastBoil > 140) { self._boil = 1 + ((self._boil + 1 + (Math.random() * 3 | 0)) % 6); lastBoil = now; }
        var el = now - self._t0;
        if (self._phase === 'erase') {
          var k = Math.min(1, el / 200);
          self._progs = self._eraseFrom.map(function (p) { return p * (1 - k * k); });
          if (k >= 1) { self._swap(); self._phase = 'draw'; self._t0 = now; self._progs = progressAt(self._data, 0); }
        } else if (self._phase === 'draw') {
          self._progs = progressAt(self._data, el);
          if (el >= self._data.total) self._phase = 'idle';
        } else {
          self._progs = progressAt(self._data, 1e9);
        }
        self._now = now;
        self._paint();
        if (!still || self._phase !== 'idle') self._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    };
    Elem.prototype._paint = function () {
      if (!this._data) return;
      var progs = this._progs || progressAt(this._data, this._phase === 'idle' ? 1e9 : 0);
      var th = this.getAttribute('theme'); if (!THEMES[th]) th = 'tile';
      var still = this._still(), t = (this._now || 0) / 1000, bobv = [0, 0], lift = '', wave = null;
      var shape = this.getAttribute('shape') === 'square' ? 'square' : 'circle';
      this.style.borderRadius = shape === 'circle' ? '50%' : '26%';
      if (!still) {
        // alive: the ink keeps a gentle pen shimmer, the mark breathes and small parts float
        bobv = [Math.sin(t * 1.3) * 0.7, Math.sin(t * 1.9 + 1) * 1.6];
        wave = { t: t, amp: this._phase === 'idle' ? 1.7 : 0.6 };
        lift = 'translate(0,' + f(Math.sin(t * 1.05) * 1.4) + '%) rotate(' + f(Math.sin(t * 0.7 + 0.5) * 1.3) + 'deg)';
      }
      this._w.innerHTML = toSVG(this._data, progs, { theme: th, uid: this._uid, boil: still ? 1 : this._boil, bob: bobv, wave: wave, shape: shape });
      if (lift) this._w.firstChild.style.transform = lift;
    };
    customElements.define('raynuc-logo', Elem);
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.RaynucLogo = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
