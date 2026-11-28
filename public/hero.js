/* Hero: the Project Q swarm animation (formation morphs), scrubbed by scroll. Honeycomb backdrop. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var N = 57, T = 14.4;
  var PH = [{ k: "circle", a: 0, b: 2.4 }, { m: 1, a: 2.4, b: 3.8 }, { k: "chev", a: 3.8, b: 6.4 }, { m: 1, a: 6.4, b: 7.8 }, { k: "trio", a: 7.8, b: 10.8 }, { m: 1, a: 10.8, b: 12.4 }, { k: "circle", a: 12.4, b: 14.4 }];
  var MSG = [[0, "Waking the queen"], [2.4, "Forming up"], [6.4, "Splitting into squads"], [10.8, "Regrouping"], [12.4, "Ready"]];
  var PAL = ["#161F5C", "#2A3F9E", "#4560CC", "#6B86E3", "#93A8F0"], NAVY = "22,31,92", GOLD = "#F2A900";
  var rings = [{ n: 1, r: 0, s: 2.6 }, { n: 7, r: 100, s: 1.0 }, { n: 11, r: 165, s: .95 }, { n: 16, r: 225, s: .85 }, { n: 22, r: 275, s: .8 }];
  var D = []; rings.forEach(function (g, j) { for (var k = 0; k < g.n; k++) D.push({ layer: j, k: k, n: g.n, r: g.r, s: g.s, dash: j === 3 }); });
  function E(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function circle(i, gt) { var d = D[i]; if (d.layer === 0) return [0, 0]; var amp = [0, .35, .3, .26, .22][d.layer], dir = d.layer % 2 ? 1 : -1;
    var a = -Math.PI / 2 + 2 * Math.PI * d.k / d.n + dir * amp * Math.sin(2 * Math.PI * gt / T) + (d.layer % 2 ? 0 : Math.PI / d.n);
    var r = d.r * (1 + .012 * Math.sin(2 * Math.PI * gt * 4 / T + d.layer)); return [r * Math.cos(a), r * Math.sin(a)]; }
  function vslot(i, tx, ty, th, sp, lanes, lw, flap, tau) { var p = Math.floor((i - 1) / 2), up = (i - 1) % 2 === 0, st = Math.floor(p / lanes) + 1, ln = p % lanes, c = Math.cos(th), sn = Math.sin(th), dir = up ? -1 : 1;
    var x = tx - st * sp * c + ln * lw * sn, y = ty + dir * (st * sp * sn + ln * lw * c); if (flap) y += dir * flap * Math.sin(tau * 5.2 - st * .6) * (st / 6); return [x, y]; }
  function chev(i, gt, tau) { var u = tau / 2.6, tx = 240 + 110 * u, ty = 8 * Math.sin(tau * 1.6); if (i === 0) return [tx, ty];
    var q = vslot(i, tx, ty, 27 * Math.PI / 180, 40, 3, 36, 5, tau); q[1] += 3 * Math.sin(tau * 3 + i * .3); return q; }
  function trio(i, gt, tau) { var u = tau / 3, eu = E(clamp(u)); var f = i % 3, rank = Math.floor(i / 3);
    var tips = [[-60 + 360 * eu, 10 * Math.sin(tau * 1.4)], [-170 + 350 * eu, -185 - 40 * eu + 8 * Math.sin(tau * 1.4 + 1.7)], [-170 + 350 * eu, 185 + 40 * eu + 8 * Math.sin(tau * 1.4 + 3.1)]];
    var t = tips[f]; if (rank === 0) return [t[0], t[1]]; return vslot(rank, t[0], t[1], 28 * Math.PI / 180, 44, 2, 36, 9, tau); }
  function Fk(name, i, gt, tau) { return name === "circle" ? circle(i, gt) : name === "chev" ? chev(i, gt, tau) : trio(i, gt, tau); }
  function pos(i, t) { for (var p = 0; p < PH.length; p++) { var ph = PH[p]; if (t >= ph.a && t < ph.b) {
      if (ph.k) return Fk(ph.k, i, t, t - ph.a);
      var A = PH[p - 1], B = PH[p + 1], dur = ph.b - ph.a; var a = Fk(A.k, i, A.b, A.b - A.a), b = Fk(B.k, i, B.a, 0); if (B.k === "circle") b = circle(i, ph.b);
      var md = .5, del = md * i / (N - 1), l = clamp(((t - ph.a) / dur - del) / (1 - md)), e = E(l);
      var dx = b[0] - a[0], dy = b[1] - a[1], c = .14 * Math.sin(Math.PI * l) * ((i % 2) ? 1 : -1);
      return [a[0] + dx * e - dy * c, a[1] + dy * e + dx * c]; } } return circle(i, t); }

  function createScene(cv, layout) {
    var ctx = cv.getContext("2d"), stat = document.createElement("canvas"), sctx = stat.getContext("2d"), W, H, S, dpr, cx, cy;
    function glyph(x, y, s, col, dash, queen) { ctx.save(); ctx.translate(x, y); ctx.scale(s * S, s * S); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = "round";
      if (queen) { ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.2832); ctx.globalAlpha = .13; ctx.fill(); ctx.globalAlpha = 1; }
      var a = 8.5, v = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; ctx.lineWidth = 2.2; ctx.beginPath(); v.forEach(function (q) { ctx.moveTo(0, 0); ctx.lineTo(q[0] * a, q[1] * a); }); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.setLineDash(dash ? [2, 2] : []); v.forEach(function (q) { ctx.beginPath(); ctx.arc(q[0] * a, q[1] * a, 6.2, 0, 6.2832); ctx.globalAlpha = .26; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); });
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, 6.2832); ctx.fill();
      if (queen) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-4.5, -4); ctx.lineTo(-4.5, -10); ctx.lineTo(-2, -7); ctx.lineTo(0, -11.5); ctx.lineTo(2, -7); ctx.lineTo(4.5, -10); ctx.lineTo(4.5, -4); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
    function buildStatic() { stat.width = W * dpr; stat.height = H * dpr; var c = sctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      var a = 44 * S, hw = 1.5 * a, hh = Math.sqrt(3) * a; c.strokeStyle = "rgba(" + NAVY + ",.075)"; c.lineWidth = 1; c.beginPath();
      for (var q = -16; q <= 16; q++) for (var r = -12; r <= 12; r++) { var x = cx + q * hw, y = cy + r * hh + (q % 2 ? hh / 2 : 0); if (x < -a || x > W + a || y < -a || y > H + a) continue;
        for (var k = 0; k < 6; k++) { var an = Math.PI / 3 * k, px = x + a * Math.cos(an), py = y + a * Math.sin(an); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }
      c.stroke();
      [106, 212].forEach(function (r) { c.beginPath(); c.arc(cx, cy, r * S, 0, 6.2832); c.strokeStyle = "rgba(42,63,158,.2)"; c.lineWidth = 1; c.setLineDash([3, 6]); c.stroke(); c.setLineDash([]); });
      var R = 318 * S; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.strokeStyle = "rgba(" + NAVY + ",.2)"; c.lineWidth = 1; c.stroke();
      for (var d = 0; d < 360; d += 5) { var an2 = (d - 90) * Math.PI / 180, len = d % 30 === 0 ? 13 : d % 10 === 0 ? 8 : 4;
        c.beginPath(); c.moveTo(cx + R * Math.cos(an2), cy + R * Math.sin(an2)); c.lineTo(cx + (R - len) * Math.cos(an2), cy + (R - len) * Math.sin(an2)); c.strokeStyle = d % 90 === 0 ? "rgba(242,169,0,.95)" : "rgba(" + NAVY + ",.33)"; c.lineWidth = d % 30 === 0 ? 1.4 : 1; c.stroke(); }
      c.font = "700 11px Inter,system-ui,sans-serif"; c.fillStyle = "#4B5478"; c.textAlign = "center"; c.textBaseline = "middle";
      [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(function (l) { var an3 = (l[1] - 90) * Math.PI / 180; c.fillText(l[0], cx + (R + 16) * Math.cos(an3), cy + (R + 16) * Math.sin(an3)); }); }
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var wide = W > 900; S = wide ? Math.min(H * .72 / 700, W * .7 / 760) : Math.min(H * .5 / 640, W / 760); cx = W * .5; cy = H * .46; buildStatic(); }
    function sweep(now) { var R = 318 * S, a0 = (now / 6000) * 6.2832 - Math.PI / 2, n = 26, span = 1.05;
      for (var i = 0; i < n; i++) { var a1 = a0 - i * span / n, a2 = a0 - (i + 1) * span / n; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a2, a1); ctx.closePath(); ctx.fillStyle = "rgba(42,63,158," + (.12 * (1 - i / n) * (1 - i / n)).toFixed(3) + ")"; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0)); ctx.strokeStyle = "rgba(42,63,158,.5)"; ctx.lineWidth = 1.2; ctx.stroke(); }
    function render(t, now) { ctx.clearRect(0, 0, W, H); ctx.drawImage(stat, 0, 0, W, H); sweep(now);
      for (var i = N - 1; i >= 0; i--) { var p = pos(i, t), d = D[i]; glyph(cx + p[0] * S, cy + p[1] * S, d.s * 1.3 * (d.layer === 0 ? 1.08 : 1), PAL[d.layer], d.dash, d.layer === 0); } }
    size(); addEventListener("resize", size);
    return { render: render, size: size, center: function () { return [cx, cy]; } };
  }

  /* Preloader: the whole animation, sped up, then a zoom into the site once everything is ready. */
  function preloader(ready) {
    var pre = document.getElementById("pre");
    if (!pre) return;
    var seen = false; try { seen = sessionStorage.getItem("q-pre") === "1"; } catch (e) {}
    if (reduce || seen) { pre.remove(); document.documentElement.classList.add("ready"); return; }
    document.documentElement.classList.add("loading");
    var cv = document.getElementById("preCv"), scene = createScene(cv), st = document.getElementById("preSt"), bar = document.getElementById("preBar");
    var SPEED = 2.2, t0 = performance.now(), done = false, loaded = false, last = "", animEnd = false;
    Promise.resolve(ready).then(function () { loaded = true; });
    function finish() { if (done) return; done = true; try { sessionStorage.setItem("q-pre", "1"); } catch (e) {}
      var c = scene.center(); pre.style.transformOrigin = c[0] + "px " + c[1] + "px"; pre.classList.add("out"); document.documentElement.classList.remove("loading"); document.documentElement.classList.add("ready");
      setTimeout(function () { pre.remove(); }, 900); }
    document.getElementById("skip").onclick = finish;
    (function frame(now) { if (done) return; var t = Math.min(((now - t0) / 1000) * SPEED, T - .01); if (t >= T - .02) animEnd = true;
      scene.render(t, now); var m = MSG[0][1]; for (var q = 0; q < MSG.length; q++) if (t >= MSG[q][0]) m = MSG[q][1]; if (m !== last) { st.textContent = m; last = m; } bar.style.width = (t / T * 100) + "%";
      if (animEnd && loaded) { setTimeout(finish, 350); return; }
      requestAnimationFrame(frame); })(performance.now());
  }
  window.QHero = { preloader: preloader };
})();
