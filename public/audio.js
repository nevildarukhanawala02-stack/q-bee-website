/* Project Q site: optional theme music. Off by default. Nothing is downloaded until someone turns it on.
   - On most pages it plays softly in a loop while sound is on.
   - On a mission page it follows the replay: it plays while the drones fly and pauses when the video does.
   A Web Audio loop is used so the loop point has no gap. The choice is remembered. */
(function () {
  var SRC = "audio/theme.mp3", VOL = .5, KEY = "q-snd", POS = "q-snd-pos";
  var btn = document.getElementById("snd"); if (!btn) return;
  var label = btn.querySelector("span");
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { btn.style.display = "none"; return; }
  var ctx = null, gain = null, buf = null, src = null, loading = null, startedAt = 0, offset0 = 0, want = false, playingNow = false;
  var followVideo = document.body.getAttribute("data-music") === "video", videoPlaying = false;
  var on = false; try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}

  function ui(state) { btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.setAttribute("data-state", state); btn.classList.toggle("on", on);
    label.textContent = !on ? "Sound off" : state === "waiting" ? "Tap to start" : followVideo && !videoPlaying ? "Sound on · plays with the replay" : "Sound on"; }
  function save(v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} }
  function pos() { if (!buf || !playingNow) return offset0; return (offset0 + (ctx.currentTime - startedAt)) % buf.duration; }
  function remember() { try { sessionStorage.setItem(POS, String(pos())); } catch (e) {} }
  function load() {
    if (buf) return Promise.resolve();
    if (loading) return loading;
    ctx = ctx || new AC(); gain = gain || ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    loading = fetch(SRC).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); }); }).then(function (b) { buf = b; });
    return loading;
  }
  function begin() {
    if (!buf || src) return;
    var from = 0; try { from = parseFloat(sessionStorage.getItem(POS) || "0") || 0; } catch (e) {} if (from >= buf.duration) from = 0;
    src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); offset0 = from; startedAt = ctx.currentTime; src.start(0, from);
  }
  function fade(to, secs) { var t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + secs); }
  function play() {
    want = true;
    return load().then(function () {
      if (!want) return;
      return ctx.resume().then(function () {
        if (ctx.state !== "running") { ui("waiting"); armGesture(); return; }
        if (!src) begin(); else if (!playingNow) { offset0 = parseFloat(sessionStorage.getItem(POS) || offset0) || 0; startedAt = ctx.currentTime; }
        playingNow = true; fade(VOL, .9); ui("playing");
      });
    }).catch(function () { ui("error"); });
  }
  function pause() {
    want = false; if (!ctx || !gain) { ui(on ? "idle" : "off"); return; }
    remember(); fade(0, .5);
    var c = ctx; setTimeout(function () { if (!want && c.state === "running") { offset0 = pos(); playingNow = false; try { src && src.stop(); } catch (e) {} src = null; c.suspend(); } }, 600);
    ui(on ? "idle" : "off");
  }
  var armed = false;
  function armGesture() { if (armed) return; armed = true; var go = function () { armed = false; ["pointerdown", "keydown"].forEach(function (n) { document.removeEventListener(n, go, true); }); if (on && shouldPlay()) play(); }; ["pointerdown", "keydown"].forEach(function (n) { document.addEventListener(n, go, true); }); }
  function shouldPlay() { return on && !document.hidden && (!followVideo || videoPlaying); }
  function sync() { if (shouldPlay()) play(); else pause(); }

  btn.addEventListener("click", function () { on = !on; save(on); if (on) { ui("idle"); sync(); } else pause(); });
  if (followVideo) { ["play", "playing"].forEach(function (n) { document.addEventListener(n, function (e) { if (e.target && e.target.tagName === "VIDEO") { videoPlaying = true; sync(); } }, true); });
    ["pause", "ended"].forEach(function (n) { document.addEventListener(n, function (e) { if (e.target && e.target.tagName === "VIDEO") { videoPlaying = false; sync(); } }, true); }); }
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", remember);
  setInterval(function () { if (playingNow) remember(); }, 1000);
  ui(on ? "idle" : "off");
  if (on && shouldPlay()) { play(); }
})();
