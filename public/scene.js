/* Project Q hero: a dawn landscape with the fleet lifting off from a depot, the queen above them.
   Pure canvas, no assets. Brand navy tints for the ridges, gold for the crown and the sun. */
(function () {
  var GOLD = "#F2A900", INK = "22,31,92";
  var LAYERS = [
    { col: "#E8EDFB", base: .56, amp: .075, f: [1.3, 2.9, 5.2], ph: [.4, 1.9, .7], par: 3, dark: 0 },
    { col: "#CFD9F6", base: .63, amp: .08, f: [1.1, 2.4, 4.6], ph: [2.2, .5, 1.3], par: 6, dark: 0 },
    { col: "#A9B9F2", base: .70, amp: .085, f: [.9, 2.1, 3.9], ph: [1.1, 2.6, .2], par: 10, dark: 0 },
    { col: "#6B86E3", base: .77, amp: .08, f: [1.2, 2.7, 4.4], ph: [.2, 1.4, 2.9], par: 15, dark: 1 },
    { col: "#2A3F9E", base: .84, amp: .07, f: [1.0, 2.2, 3.8], ph: [1.8, .9, 2.1], par: 21, dark: 1 },
    { col: "#161F5C", base: .93, amp: .05, f: [.8, 1.9, 3.3], ph: [.6, 2.4, 1.2], par: 28, dark: 1 }
  ];
  var CHIPS = { 2: "D3 · 62 m above ground", 6: "D7 · battery 71%", 10: "D11 · zone North-east" };

  function hero(cv) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, mx = 0, tmx = 0, my = 0, tmy = 0, vis = true, raf = 0;
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    var t0 = performance.now(), N = 15, drones = [];
    function rnd(i, k) { var s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
    for (var i = 0; i < N; i++) drones.push({ ph: i / N, tu: .08 + rnd(i, 1) * .84, tv: .14 + rnd(i, 2) * .62, bend: .12 + rnd(i, 3) * .2, spin: rnd(i, 4) * 6.28 });

    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function box() { return W > 900 ? { x: .46 * W, w: .52 * W, y: .06 * H, h: .6 * H } : { x: .04 * W, w: .92 * W, y: Math.max(.45 * H, H - 330), h: 190 }; }
    function ridge(L, x, t) {
      var u = x / W, y = L.base * H, a = L.amp * H, s = 0;
      for (var k = 0; k < 3; k++) s += Math.sin(u * L.f[k] * 6.283 + L.ph[k] + t * .015 * (k + 1)) / (k + 1);
      y -= a * s;
      if (L.dark) y += Math.max(0, .56 - u) * (W > 900 ? .32 : .12) * H;     // keep the dark ridges below the headline
      var hill = Math.exp(-Math.pow((u - .76) / .16, 2)); y -= (L.dark ? .06 : .03) * H * hill; // a hill on the right for the depot
      return y;
    }
    function smooth(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    function glyph(x, y, s, col, alpha, queen, rot) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s * .82); ctx.rotate(rot || 0); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = "round";
      if (queen) { ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.2832); ctx.globalAlpha = alpha * .14; ctx.fill(); ctx.globalAlpha = alpha; }
      var a = 8.5, v = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; ctx.lineWidth = 2.2; ctx.beginPath();
      v.forEach(function (q) { ctx.moveTo(0, 0); ctx.lineTo(q[0] * a, q[1] * a); }); ctx.stroke();
      ctx.lineWidth = 1.5; v.forEach(function (q) { ctx.beginPath(); ctx.arc(q[0] * a, q[1] * a, 6.2, 0, 6.2832); ctx.globalAlpha = alpha * .26; ctx.fill(); ctx.globalAlpha = alpha; ctx.stroke(); });
      ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, 6.2832); ctx.fill();
      if (queen) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-4.5, -4); ctx.lineTo(-4.5, -10); ctx.lineTo(-2, -7); ctx.lineTo(0, -11.5); ctx.lineTo(2, -7); ctx.lineTo(4.5, -10); ctx.lineTo(4.5, -4); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    function chip(x, y, text, alpha, gold, ox, oy) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.font = "600 12px Inter, system-ui, sans-serif"; var w = ctx.measureText(text).width + 22, h = 24, cx = x + (ox == null ? 16 : ox), cy = y + (oy == null ? -26 : oy); cx = Math.min(cx, W - w - 14);
      ctx.strokeStyle = "rgba(" + INK + ",.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 3, y + (oy > 0 ? 4 : -4)); ctx.lineTo(Math.max(cx + 6, x + 6), cy + h / 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.94)"; ctx.strokeStyle = gold ? GOLD : "rgba(" + INK + ",.22)"; ctx.lineWidth = gold ? 1.6 : 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx, cy, w, h, 12); else ctx.rect(cx, cy, w, h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#161F5C"; ctx.textBaseline = "middle"; ctx.fillText(text, cx + 11, cy + h / 2 + .5); ctx.restore();
    }

    function frame(now) {
      var t = reduced ? 13 : (now - t0) / 1000; mx += (tmx - mx) * .06; my += (tmy - my) * .06;
      ctx.clearRect(0, 0, W, H);
      var B = box(), sx = B.x + B.w * .8, sy = B.y + B.h * .34;
      // sky: pale, with a low gold sun behind the ridges
      var g = ctx.createLinearGradient(0, 0, 0, H * .8); g.addColorStop(0, "rgba(238,241,251,0)"); g.addColorStop(.55, "rgba(220,230,251,.55)"); g.addColorStop(1, "rgba(255,236,190,.55)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var sg = ctx.createRadialGradient(sx - mx * 6, sy, 0, sx - mx * 6, sy, H * .55); sg.addColorStop(0, "rgba(242,169,0,.34)"); sg.addColorStop(.35, "rgba(242,169,0,.12)"); sg.addColorStop(1, "rgba(242,169,0,0)");
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(sx - mx * 6, sy, Math.min(W, H) * .045, 0, 6.2832); ctx.fillStyle = "rgba(242,169,0,.92)"; ctx.fill();

      // ridges back to front; remember the depot spot on the second-darkest ridge
      var pad = null;
      LAYERS.forEach(function (L, li) {
        var off = mx * L.par; ctx.beginPath(); ctx.moveTo(-20, H + 2);
        for (var x = -20; x <= W + 20; x += 8) ctx.lineTo(x, ridge(L, x - off, t) + my * L.par * .3);
        ctx.lineTo(W + 20, H + 2); ctx.closePath(); ctx.fillStyle = L.col; ctx.fill();
        if (li >= 2) { // contour lines, like the simulator's height map
          for (var c = 1; c <= (li === 5 ? 5 : 4); c++) {
            ctx.beginPath(); for (var x2 = -20; x2 <= W + 20; x2 += 10) { var yy = ridge(L, x2 - off, t) + my * L.par * .3 + c * (7 + li * 1.6); x2 === -20 ? ctx.moveTo(x2, yy) : ctx.lineTo(x2, yy); }
            ctx.strokeStyle = li < 4 ? "rgba(255,255,255," + (.34 - c * .05) + ")" : "rgba(147,168,240," + (.30 - c * .04) + ")"; ctx.lineWidth = 1; ctx.stroke();
          }
        }
        if (li === 4) { var px = B.x + B.w * .72; pad = { x: px, y: ridge(L, px - off, t) + my * L.par * .3 }; }
      });
      if (!pad) pad = { x: B.x + B.w * .72, y: H * .8 };

      // depot pad with a launch beam
      var pg = ctx.createLinearGradient(0, pad.y - H * .4, 0, pad.y); pg.addColorStop(0, "rgba(242,169,0,0)"); pg.addColorStop(1, "rgba(242,169,0,.35)");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(pad.x - 7, pad.y); ctx.lineTo(pad.x - 22, pad.y - H * .4); ctx.lineTo(pad.x + 22, pad.y - H * .4); ctx.lineTo(pad.x + 7, pad.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(pad.x, pad.y, 30, 7, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(pad.x, pad.y, 30, 7, 0, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(pad.x, pad.y, 6, 1.8, 0, 0, 6.2832); ctx.fill();

      // the queen, above the fleet
      var qx = B.x + B.w * .5 + mx * 10, qy = B.y + B.h * .3 + Math.sin(t * .9) * 5 + my * 6, qs = W > 900 ? 1.7 : 1.3;
      [64, 118, 180].forEach(function (r, i) { ctx.beginPath(); ctx.ellipse(qx, qy + 14, r * (qs / 1.7) * 1.5, r * (qs / 1.7) * .52, 0, 0, 6.2832); ctx.setLineDash([3, 6]); ctx.strokeStyle = "rgba(" + INK + "," + (.2 - i * .045) + ")"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); });

      // the fleet: each drone lifts from the pad, flies to a post, holds, then a new one takes its place
      var CYC = 22, live = [];
      drones.forEach(function (d, i) {
        var p = ((t / CYC) + d.ph) % 1, a = p < .08 ? smooth(0, .08, p) : p > .92 ? 1 - smooth(.92, 1, p) : 1; if (a <= 0.01) return;
        var tx = B.x + B.w * d.tu, ty = B.y + B.h * d.tv, e = p < .5 ? 1 - Math.pow(1 - p / .5, 3) : 1;
        var cx = pad.x - B.w * d.bend, cy = pad.y - B.h * .75;
        var bx = (1 - e) * (1 - e) * pad.x + 2 * (1 - e) * e * cx + e * e * tx, by = (1 - e) * (1 - e) * pad.y + 2 * (1 - e) * e * cy + e * e * ty;
        var hover = p >= .5 ? 1 : 0, x = bx + (hover ? Math.sin(t * .8 + d.spin) * 6 : 0) + mx * 12 * e, y = by + (hover ? Math.cos(t * .7 + d.spin) * 5 : 0) + my * 8 * e;
        // trace of the climb
        ctx.beginPath(); for (var s = 0; s <= 1.001; s += .05) { var ee = s * e; ctx.lineTo((1 - ee) * (1 - ee) * pad.x + 2 * (1 - ee) * ee * cx + ee * ee * tx, (1 - ee) * (1 - ee) * pad.y + 2 * (1 - ee) * ee * cy + ee * ee * ty); }
        ctx.setLineDash([2, 5]); ctx.strokeStyle = "rgba(" + INK + "," + (.22 * a) + ")"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
        live.push({ i: i, x: x, y: y, a: a, e: e, hover: hover, sc: (W > 900 ? .62 : .5) + e * .5 });
      });
      // links from the queen
      live.forEach(function (d) { if (!d.hover) return; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(d.x, d.y); ctx.setLineDash([1, 5]); ctx.strokeStyle = "rgba(" + INK + "," + (.2 * d.a) + ")"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); });
      live.forEach(function (d) { glyph(d.x, d.y, d.sc, d.i % 3 === 0 ? "#2A3F9E" : "#4560CC", d.a, false, t * 6 * (d.i % 2 ? 1 : -1) * 0); });
      glyph(qx, qy, qs, "#161F5C", 1, true, 0);
      if (W > 700) {
        live.forEach(function (d) { if (CHIPS[d.i] && d.hover) chip(d.x, d.y, CHIPS[d.i], d.a * .95); });
        chip(qx, qy, "Queen · reassigning a zone", 1, true, 34, 26);
      }
    }
    function loop(now) { raf = 0; if (!vis || document.hidden) return; frame(now); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && !reduced) raf = requestAnimationFrame(loop); }
    size(); frame(performance.now());
    window.addEventListener("resize", function () { size(); frame(performance.now()); });
    var host = cv.parentNode.parentNode; host.addEventListener("pointermove", function (e) { var r = host.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) start(); }, { threshold: 0 }).observe(cv);
    document.addEventListener("visibilitychange", start); start();
  }
  window.QScene = { hero: hero };
})();
