/* Preloader: the Project Q swarm animation on its original tactical backdrop (grid, contours, rings, HUD). */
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
    var P = { ln: "rgba(22,31,92,.055)", mj: "rgba(22,31,92,.13)", cont: "rgba(22,31,92,.07)", tx: "rgba(22,31,92,.5)", acc: "42,63,158", ink: "22,31,92" };
    function buildStatic() { stat.width = W * dpr; stat.height = H * dpr; var c = sctx, g = 40 * S, mj = 5 * g;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = "butt";
      /* the tactical backdrop of the original animation: contours, grid, map references, crosshair, range and bearing rings, brackets, compass rose, scale bar */
      [[-.30, -.20, .3], [.30, .26, 1.7], [.06, -.36, 2.9]].forEach(function (h) { var hx = cx + h[0] * W, hy = cy + h[1] * H;
        for (var l = 1; l <= 8; l++) { var base = l * 30 * S; c.beginPath(); for (var a = 0; a <= 6.2832; a += .06) { var r = base * (1 + .14 * Math.sin(3 * a + h[2] + l * .2) + .08 * Math.sin(5 * a - h[2] * 1.3) + .05 * Math.sin(2 * a + l));
          var x = hx + r * Math.cos(a), y = hy + r * Math.sin(a); a ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.strokeStyle = P.cont; c.lineWidth = l % 4 === 0 ? 1.1 : .7; c.stroke(); } });
      function lines(step, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath();
        for (var x = cx - Math.floor(cx / step) * step; x <= W; x += step) { c.moveTo(Math.round(x) + .5, 0); c.lineTo(Math.round(x) + .5, H); }
        for (var y = cy - Math.floor(cy / step) * step; y <= H; y += step) { c.moveTo(0, Math.round(y) + .5); c.lineTo(W, Math.round(y) + .5); } c.stroke(); }
      lines(g, P.ln, 1); lines(mj, P.mj, 1);
      c.font = "500 10px Inter,system-ui,sans-serif"; c.fillStyle = P.tx; c.textBaseline = "middle";
      var k = 0; for (var x = cx - Math.floor(cx / mj) * mj; x <= W; x += mj, k++) { c.textAlign = "center"; c.fillText(String.fromCharCode(65 + k), x, 12); c.fillText(String.fromCharCode(65 + k), x, H - 12); }
      k = 1; for (var y = cy - Math.floor(cy / mj) * mj; y <= H; y += mj, k++) { c.textAlign = "left"; c.fillText(("0" + k).slice(-2), 10, y); c.textAlign = "right"; c.fillText(("0" + k).slice(-2), W - 10, y); }
      c.strokeStyle = "rgba(" + P.acc + ",.22)"; c.lineWidth = 1; c.setLineDash([2, 5]); c.beginPath(); c.moveTo(0, cy + .5); c.lineTo(W, cy + .5); c.moveTo(cx + .5, 0); c.lineTo(cx + .5, H); c.stroke(); c.setLineDash([]);
      [106, 212].forEach(function (r) { c.beginPath(); c.arc(cx, cy, r * S, 0, 6.2832); c.strokeStyle = "rgba(" + P.acc + ",.2)"; c.lineWidth = 1; c.setLineDash([3, 6]); c.stroke(); c.setLineDash([]); });
      var R = 318 * S; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.strokeStyle = "rgba(" + P.ink + ",.22)"; c.lineWidth = 1; c.stroke();
      for (var d = 0; d < 360; d += 5) { var an = (d - 90) * Math.PI / 180, len = d % 30 === 0 ? 13 : d % 10 === 0 ? 8 : 4;
        c.beginPath(); c.moveTo(cx + R * Math.cos(an), cy + R * Math.sin(an)); c.lineTo(cx + (R - len) * Math.cos(an), cy + (R - len) * Math.sin(an)); c.strokeStyle = d % 90 === 0 ? "rgba(242,169,0,.95)" : "rgba(" + P.ink + ",.35)"; c.lineWidth = d % 30 === 0 ? 1.4 : 1; c.stroke();
        if (d % 30 === 0 && R > 150) { c.fillStyle = d % 90 === 0 ? "rgb(" + P.acc + ")" : P.tx; c.textAlign = "center"; c.font = "600 10px Inter,system-ui,sans-serif"; c.fillText(d === 0 ? "N" : d === 90 ? "E" : d === 180 ? "S" : d === 270 ? "W" : ("00" + d).slice(-3), cx + (R + 14) * Math.cos(an), cy + (R + 14) * Math.sin(an)); } }
      c.strokeStyle = "rgba(" + P.ink + ",.55)"; c.lineWidth = 1.5; var m = 18, L = 26;
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1] + p[3] * L); c.lineTo(p[0], p[1]); c.lineTo(p[0] + p[2] * L, p[1]); c.stroke(); });
      if (W > 620) { var rx = m + 54, ry = H - m - 62, rr = 28; c.strokeStyle = "rgba(" + P.ink + ",.45)"; c.lineWidth = 1; c.beginPath(); c.arc(rx, ry, rr, 0, 6.2832); c.stroke();
        c.beginPath(); c.moveTo(rx, ry - rr - 6); c.lineTo(rx, ry + rr + 6); c.moveTo(rx - rr - 6, ry); c.lineTo(rx + rr + 6, ry); c.stroke();
        c.fillStyle = "rgb(" + P.acc + ")"; c.beginPath(); c.moveTo(rx, ry - rr - 4); c.lineTo(rx + 6, ry); c.lineTo(rx - 6, ry); c.closePath(); c.fill();
        c.fillStyle = "rgba(" + P.ink + ",.3)"; c.beginPath(); c.moveTo(rx, ry + rr + 4); c.lineTo(rx + 6, ry); c.lineTo(rx - 6, ry); c.closePath(); c.fill();
        c.fillStyle = P.tx; c.textAlign = "center"; c.font = "700 10px Inter,system-ui,sans-serif"; c.fillText("N", rx, ry - rr - 15);
        var sx = W - m - 130, sy = H - m - 30, sl = 100 * S; c.strokeStyle = "rgba(" + P.ink + ",.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + sl, sy); c.moveTo(sx, sy - 5); c.lineTo(sx, sy + 5); c.moveTo(sx + sl / 2, sy - 3); c.lineTo(sx + sl / 2, sy + 3); c.moveTo(sx + sl, sy - 5); c.lineTo(sx + sl, sy + 5); c.stroke();
        c.fillStyle = P.tx; c.textAlign = "left"; c.font = "500 10px Inter,system-ui,sans-serif"; c.fillText("0", sx - 3, sy - 12); c.textAlign = "right"; c.fillText("100 m", sx + sl + 3, sy - 12); } }
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var wide = W > 900; S = wide ? Math.min(H * .72 / 700, W * .7 / 760) : Math.min(H * .5 / 640, W / 760); cx = W * .5; cy = H * .40; buildStatic(); }
    function sweep(now) { var R = 318 * S, a0 = (now / 6000) * 6.2832 - Math.PI / 2, n = 26, span = 1.05;
      for (var i = 0; i < n; i++) { var a1 = a0 - i * span / n, a2 = a0 - (i + 1) * span / n; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a2, a1); ctx.closePath(); ctx.fillStyle = "rgba(" + P.acc + "," + (.14 * (1 - i / n) * (1 - i / n)).toFixed(3) + ")"; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0)); ctx.strokeStyle = "rgba(" + P.acc + ",.55)"; ctx.lineWidth = 1.2; ctx.stroke(); }
    function hud(t, qp) { var m = 18, ph = null; for (var p = 0; p < PH.length; p++) if (t >= PH[p].a && t < PH[p].b) ph = PH[p];
      var moving = ph && (ph.k === "chev" || ph.k === "trio"), form = ph && ph.k === "circle" ? "HOLD" : ph && ph.k === "chev" ? "ARROW" : ph && ph.k === "trio" ? "SPLIT X3" : (t < 3.8 ? "FORM UP" : t < 7.8 ? "SPLIT" : "RECOVER");
      var hdg = moving ? "090" : (ph && ph.k === "circle") ? "---" : "090", e = Math.round(5000 + qp[0] * 2), n = Math.round(2400 - qp[1] * 2);
      function row(txt, x, y, al, strong) { ctx.font = (strong ? "700" : "500") + " 11px Inter,system-ui,sans-serif"; ctx.fillStyle = strong ? "rgb(" + P.ink + ")" : P.tx; ctx.textAlign = al; ctx.textBaseline = "alphabetic"; ctx.fillText(txt, x, y); }
      row("MISSION GRID", m + 10, m + 22, "left", true); row("QUEEN-01   UNITS 57", m + 10, m + 38, "left");
      row("FORMATION  " + form, W - m - 34, m + 66, "right", true); row("HDG " + hdg + "   SPD " + (moving ? "12" : "00") + " M/S", W - m - 34, m + 82, "right");
      row("E " + ("0" + Math.floor(e / 1000)).slice(-2) + " " + ("00" + (e % 1000)).slice(-3) + "   N " + ("0" + Math.floor(n / 1000)).slice(-2) + " " + ("00" + (n % 1000)).slice(-3), m + 10, m + 54, "left");
      row("T+ " + t.toFixed(1) + " S", W - m - 34, m + 98, "right"); ctx.textBaseline = "alphabetic"; }
    function reticle(qp) { var x = cx + qp[0] * S, y = cy + qp[1] * S, r = 26 * S + 8, L = 7; ctx.strokeStyle = "rgba(" + P.acc + ",.9)"; ctx.lineWidth = 1.5;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (v) { ctx.beginPath(); ctx.moveTo(x + v[0] * r, y + v[1] * (r - L)); ctx.lineTo(x + v[0] * r, y + v[1] * r); ctx.lineTo(x + v[0] * (r - L), y + v[1] * r); ctx.stroke(); });
      ctx.font = "700 10px Inter,system-ui,sans-serif"; ctx.fillStyle = "rgb(" + P.acc + ")"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText("Q-01", x - r, y - r - 6); }
    function render(t, now) { ctx.clearRect(0, 0, W, H); ctx.drawImage(stat, 0, 0, W, H); sweep(now);
      for (var i = N - 1; i >= 0; i--) { var p = pos(i, t), d = D[i]; glyph(cx + p[0] * S, cy + p[1] * S, d.s * 1.3 * (d.layer === 0 ? 1.08 : 1), PAL[d.layer], d.dash, d.layer === 0); }
      var qp = pos(0, t); reticle(qp); hud(t, qp); }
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
