// The background: dose lines like those of a radiotherapy plan, drifting very slowly.
// Drawn once and left still for people who ask for less motion, and everyone can pause it in the footer.
(function () {
  var c = document.createElement("canvas"), g = c.getContext && c.getContext("2d");
  if (!g) return;
  c.className = "field"; c.setAttribute("aria-hidden", "true");
  document.body.insertBefore(c, document.body.firstChild);
  var calm = matchMedia("(prefers-reduced-motion: reduce)"), paused = false, clock = 40, last = 0, timer = 0, W, H, cols, rows, v, across, line, warm;
  try { paused = localStorage.getItem("field") === "still"; } catch (e) {}
  // beams: centre, how far and how fast it wanders, width, strength
  var beams = [[.12, .25, .07, .09, .050, .26, 1], [.86, .16, .08, .10, .041, .30, 1.05], [.55, .62, .12, .08, .033, .24, .8], [.95, .85, .07, .09, .047, .28, 1], [.10, .92, .09, .07, .038, .27, .95]];
  var levels = [.16, .28, .40, .52, .64, .76, .88], STEP = 12;
  function colours() {
    var s = getComputedStyle(document.documentElement);
    line = s.getPropertyValue("--field").trim(); warm = s.getPropertyValue("--field-warm").trim();
  }
  function size() {
    var r = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    cols = Math.ceil(W / STEP) + 1; rows = Math.ceil(H / STEP) + 1; v = new Float32Array(cols * rows); across = new Float32Array(cols);
  }
  function draw() {
    var i, j, k, b, d = Math.max(W, H), t = clock;
    v.fill(0);
    for (k = 0; k < beams.length; k++) {
      b = beams[k];
      var x = (b[0] + b[2] * Math.sin(t * b[4] + k * 2)) * W, y = (b[1] + b[3] * Math.cos(t * b[4] * .8 + k)) * H, s = 1 / (2 * Math.pow(b[5] * d * .55, 2));
      // a round beam is one curve across times one curve down, so two short lists are enough
      for (i = 0; i < cols; i++) across[i] = Math.exp(-Math.pow(i * STEP - x, 2) * s);
      for (j = 0; j < rows; j++) {
        var down = b[6] * Math.exp(-Math.pow((j * STEP - y) * (1 + .25 * Math.sin(k + t * .02)), 2) * s), at = j * cols;
        for (i = 0; i < cols; i++) v[at + i] += down * across[i];
      }
    }
    g.clearRect(0, 0, W, H); g.lineWidth = 1.1;
    levels.forEach(function (L, n) {
      g.beginPath(); g.strokeStyle = n === 5 ? warm : line;
      for (j = 0; j < rows - 1; j++) for (i = 0; i < cols - 1; i++) {
        var p = j * cols + i, A = v[p], B = v[p + 1], C = v[p + cols + 1], D = v[p + cols];
        if (A > L === B > L && B > L === C > L && C > L === D > L) continue;
        var q = [];
        if (A > L !== B > L) q.push(i + (L - A) / (B - A), j);
        if (B > L !== C > L) q.push(i + 1, j + (L - B) / (C - B));
        if (D > L !== C > L) q.push(i + (L - D) / (C - D), j + 1);
        if (A > L !== D > L) q.push(i, j + (L - A) / (D - A));
        for (k = 0; k + 3 < q.length; k += 4) { g.moveTo(q[k] * STEP, q[k + 1] * STEP); g.lineTo(q[k + 2] * STEP, q[k + 3] * STEP); }
      }
      g.stroke();
    });
  }
  function still() { return paused || calm.matches || document.hidden; }
  function tick(now) {
    timer = 0;
    if (still()) { last = 0; return; }
    if (!last) last = now;
    if (now - last > 64) { clock += Math.min(now - last, 200) / 1000; last = now; draw(); }
    timer = requestAnimationFrame(tick);
  }
  function go() { if (!timer && !still()) timer = requestAnimationFrame(tick); }
  function fresh() { colours(); draw(); go(); }
  size(); fresh();
  addEventListener("resize", function () { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) { size(); draw(); } });
  addEventListener("themechange", fresh);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", fresh);
  calm.addEventListener("change", function () { label(); go(); });
  document.addEventListener("visibilitychange", go);
  var foot = document.querySelector("footer"), b = document.createElement("button");
  function label() { b.textContent = paused ? "Move the background" : "Pause the background"; b.hidden = calm.matches; }
  b.type = "button"; b.className = "still"; label();
  b.addEventListener("click", function () { paused = !paused; try { localStorage.setItem("field", paused ? "still" : "moving"); } catch (e) {} label(); go(); });
  if (foot) foot.appendChild(b);
})();
