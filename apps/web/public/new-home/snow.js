/* Winter snow. To remove it: delete this file and its <script> tag in scripts/new-home/build.py, then rebuild. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas"), ctx = c.getContext("2d");
  if (!ctx) return;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30";
  document.body.appendChild(c);
  var dpr = Math.min(2, window.devicePixelRatio || 1), W, H, flakes = [], raf = 0, last = 0;
  function count() { return window.innerWidth < 600 ? 22 : window.innerWidth < 1100 ? 40 : 60; }
  function make(top) {
    var r = 1.2 + Math.random() * 2.6;
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: r, vy: 0.25 + r * 0.12 + Math.random() * 0.2,
             drift: Math.random() * Math.PI * 2, sway: 0.25 + Math.random() * 0.5, a: 0.45 + Math.random() * 0.4 };
  }
  function size() {
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count();
    while (flakes.length < n) flakes.push(make(false));
    flakes.length = n;
  }
  function frame(t) {
    var dt = last ? Math.min(3, (t - last) / 16.7) : 1; last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.drift += 0.01 * dt;
      f.y += f.vy * dt; f.x += Math.sin(f.drift) * f.sway * 0.4 * dt;
      if (f.y > H + 10 || f.x < -10 || f.x > W + 10) { flakes[i] = make(true); continue; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r + 1.2, 0, 6.283);
      ctx.fillStyle = "rgba(150,170,200," + (f.a * 0.35) + ")"; ctx.fill();
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")"; ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  size(); start();
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
})();
