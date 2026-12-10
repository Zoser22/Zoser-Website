/* Winter snow. To remove it: delete this file and its <script> tag in scripts/new-home/build.py, then rebuild. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas"), ctx = c.getContext("2d");
  if (!ctx) return;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30";
  document.body.appendChild(c);
  var dpr = Math.min(2, window.devicePixelRatio || 1), W, H, flakes = [], raf = 0, last = 0;
  var COLORS = ["#8DBDE8", "#6FA8DC", "#9CC9F0"], S = 96;

  /* Crystal sprites, drawn once. 6 arms, three styles. */
  function sprite(style, color) {
    var o = document.createElement("canvas"); o.width = o.height = S;
    var g = o.getContext("2d"), R = S / 2 - 4;
    g.translate(S / 2, S / 2); g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round";
    for (var k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
      g.lineWidth = 3; g.beginPath();
      if (style === 0) {            /* fern: two pairs of branches */
        [0.45, 0.72].forEach(function (p) { var b = R * (0.85 - p) * 0.9 + 6;
          g.moveTo(0, -R * p); g.lineTo(-b, -R * p - b); g.moveTo(0, -R * p); g.lineTo(b, -R * p - b); });
      } else if (style === 1) {     /* star: many fine rays */
        g.moveTo(0, -R * 0.2); g.lineTo(-R * 0.22, -R * 0.9); g.moveTo(0, -R * 0.2); g.lineTo(R * 0.22, -R * 0.9);
        g.moveTo(-6, -R * 0.82); g.lineTo(6, -R * 0.82);
      } else {                      /* jewel: petal core plus tip forks */
        g.moveTo(0, -R * 0.12); g.quadraticCurveTo(-R * 0.2, -R * 0.3, 0, -R * 0.48);
        g.quadraticCurveTo(R * 0.2, -R * 0.3, 0, -R * 0.12);
        g.moveTo(0, -R * 0.7); g.lineTo(-R * 0.17, -R * 0.88); g.moveTo(0, -R * 0.7); g.lineTo(R * 0.17, -R * 0.88);
      }
      g.stroke(); g.restore();
    }
    if (style === 1) { g.fillStyle = color; g.beginPath(); g.arc(0, 0, 6, 0, 6.283); g.fill(); }
    return o;
  }
  var sprites = [];
  for (var s = 0; s < 3; s++) for (var q = 0; q < COLORS.length; q++) sprites.push(sprite(s, COLORS[q]));

  function count() { return window.innerWidth < 600 ? 14 : window.innerWidth < 1100 ? 24 : 34; }
  function make(top) {
    var dot = Math.random() < 0.35, size = dot ? 3 + Math.random() * 4 : 12 + Math.random() * 22;
    return { x: Math.random() * W, y: top ? -size : Math.random() * H, size: size, dot: dot,
             img: sprites[(Math.random() * sprites.length) | 0],
             vy: 0.22 + size * 0.012 + Math.random() * 0.2, drift: Math.random() * 6.283, sway: 0.2 + Math.random() * 0.4,
             rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 0.008,
             a: dot ? 0.45 + Math.random() * 0.25 : 0.4 + Math.random() * 0.3 };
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
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.drift += 0.01 * dt; f.rot += f.vr * dt;
      f.y += f.vy * dt; f.x += Math.sin(f.drift) * f.sway * 0.4 * dt;
      if (f.y > H + f.size || f.x < -f.size || f.x > W + f.size) { flakes[i] = make(true); continue; }
      ctx.globalAlpha = f.a;
      if (f.dot) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.size / 2, 0, 6.283); ctx.fillStyle = "#8DBDE8"; ctx.fill();
      } else {
        var cs = Math.cos(f.rot) * dpr, sn = Math.sin(f.rot) * dpr;
        ctx.setTransform(cs, sn, -sn, cs, f.x * dpr, f.y * dpr);
        ctx.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size);
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  size(); start();
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
})();
