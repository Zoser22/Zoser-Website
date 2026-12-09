/* Zoser Pharma homepage preview: ticker loop, nav, mega menu, mobile menu, filters, cart count, notify form. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ticker: duplicate the messages until the track is at least twice the screen, then loop seamlessly. */
  var track = document.querySelector(".ticker .track");
  function buildTicker() {
    if (!track) return;
    var base = track.getAttribute("data-base");
    if (!base) { base = track.innerHTML; track.setAttribute("data-base", base); }
    track.innerHTML = base;
    if (reduce) return;
    var setW = track.scrollWidth;
    var copies = Math.max(2, Math.ceil((window.innerWidth * 2) / setW));
    var html = "";
    for (var i = 0; i < copies; i++) html += base;
    track.innerHTML = html;
    var speed = window.innerWidth < 600 ? 30 : 40; /* px per second; slower on a phone */
    track.style.setProperty("--tick-shift", -setW + "px");
    track.style.setProperty("--tick-dur", setW / speed + "s");
  }
  buildTicker();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildTicker);
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(buildTicker, 200); });

  /* Nav: fixed and white after 40 px of scroll. */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("fixed", window.scrollY > 40); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mega menu: hover, focus, Escape. */
  var mega = document.querySelector(".hasmega");
  var trig = mega && mega.querySelector(".megatrigger");
  var closeT;
  function openMega() { clearTimeout(closeT); mega.classList.add("open"); trig.setAttribute("aria-expanded", "true"); }
  function closeMega() { mega.classList.remove("open"); trig.setAttribute("aria-expanded", "false"); }
  if (mega) {
    mega.addEventListener("mouseenter", openMega);
    mega.addEventListener("mouseleave", function () { closeT = setTimeout(closeMega, 120); });
    mega.addEventListener("focusin", openMega);
    mega.addEventListener("focusout", function (e) { if (!mega.contains(e.relatedTarget)) closeMega(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mega.classList.contains("open")) { closeMega(); trig.focus(); }
    });
  }

  /* Mobile menu: full screen, page scroll locked. */
  var burger = document.querySelector(".burger");
  var panel = document.getElementById("mnav");
  var closeBtn = panel.querySelector(".mclose");
  function openPanel() {
    panel.hidden = false; document.body.classList.add("locked");
    burger.setAttribute("aria-expanded", "true"); closeBtn.focus();
  }
  function closePanel() {
    panel.hidden = true; document.body.classList.remove("locked");
    burger.setAttribute("aria-expanded", "false"); burger.focus();
  }
  burger.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", closePanel);
  panel.addEventListener("click", function (e) { if (e.target.closest("a")) { panel.hidden = true; document.body.classList.remove("locked"); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) closePanel(); });

  /* Filters: All / Kids / Adults. */
  var pills = document.querySelectorAll(".fp");
  var cards = document.querySelectorAll(".grid .card[data-cat]");
  pills.forEach(function (p) {
    p.addEventListener("click", function () {
      var f = p.getAttribute("data-f");
      pills.forEach(function (o) { var on = o === p; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on ? "true" : "false"); });
      cards.forEach(function (c) { c.hidden = !(f === "all" || c.getAttribute("data-cat") === f); });
    });
  });

  /* Cart count (preview only: counts clicks on this page). */
  var count = 0;
  var cartLinks = document.querySelectorAll(".hcart");
  document.querySelectorAll("button.add").forEach(function (b) {
    b.addEventListener("click", function () {
      count++;
      document.querySelectorAll(".cartn").forEach(function (n) { n.textContent = count; });
      cartLinks.forEach(function (c) {
        c.setAttribute("aria-label", "cart, " + count + (count === 1 ? " item" : " items"));
        c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
      });
      b.classList.add("done");
      var l = b.querySelector(".l"), s = b.querySelector(".s");
      var ol = l.textContent, os = s.textContent;
      l.textContent = "Added"; s.textContent = "Added";
      setTimeout(function () { b.classList.remove("done"); l.textContent = ol; s.textContent = os; }, 1400);
    });
  });

  /* Bundles: notify form. */
  var blink = document.querySelector(".blink");
  var form = document.getElementById("notify");
  var thanks = document.querySelector(".nthanks");
  if (blink && form) {
    blink.addEventListener("click", function () {
      form.hidden = false; blink.hidden = true; blink.setAttribute("aria-expanded", "true");
      form.querySelector("input").focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.hidden = true; thanks.hidden = false;
    });
  }
})();
