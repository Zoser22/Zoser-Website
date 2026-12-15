/* Zoser Pharma website: ticker, nav, mega menu, mobile menu, filters,
   cart (kept in this browser only), product page, checkout. */
(function () {
  var ZP = window.ZP || { items: {}, freeFrom: 600 };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function money(n) { return Math.round(n).toLocaleString("en-US") + " EGP"; }
  /* Meta Pixel: events wait in _zpq until /api/meta-pixel loads; with no Pixel ID they go nowhere */
  function pixel(name, params, eventID) {
    var a = ["track", name, params || {}];
    if (eventID) a.push({ eventID: eventID });
    try {
      if (typeof window.fbq === "function") window.fbq.apply(window, a);
      else (window._zpq = window._zpq || []).push(a);
    } catch (e) {}
  }
  function pixelItems(ls) {
    return {
      content_ids: ls.map(function (l) { return l.id; }),
      content_type: "product",
      num_items: ls.reduce(function (s, l) { return s + l.qty; }, 0),
      currency: "EGP"
    };
  }

  /* Where the visit came from: ad links carry utm_* and fbclid. Kept for 30 days in this browser
     and sent with the order, so each order can be traced to its campaign in Shopify. */
  var ATTR_KEY = "zp-attr";
  (function () {
    try {
      var q = new URLSearchParams(location.search), keep = {}, any = false;
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach(function (k) {
        var v = q.get(k); if (v) { keep[k] = v.slice(0, 100); any = true; }
      });
      if (any) {
        keep.landing = location.pathname; keep.t = Date.now();
        localStorage.setItem(ATTR_KEY, JSON.stringify(keep));
      }
    } catch (e) {}
  })();
  function attribution() {
    try {
      var a = JSON.parse(localStorage.getItem(ATTR_KEY));
      return a && Date.now() - a.t < 30 * 864e5 ? a : null;
    } catch (e) { return null; }
  }

  /* ---------- ticker ---------- */
  var track = $(".ticker .track");
  function buildTicker() {
    if (!track) return;
    var base = track.getAttribute("data-base");
    if (!base) { base = track.innerHTML; track.setAttribute("data-base", base); }
    track.innerHTML = base;
    if (reduce) return;
    var setW = track.scrollWidth;
    var copies = Math.max(2, Math.ceil((window.innerWidth * 2) / setW) + 1);
    var html = "";
    for (var i = 0; i < copies; i++) html += base;
    track.innerHTML = html;
    var speed = window.innerWidth < 600 ? 30 : 40;
    track.style.setProperty("--tick-shift", -setW + "px");
    track.style.setProperty("--tick-dur", setW / speed + "s");
  }
  buildTicker();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildTicker);
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(buildTicker, 200); });

  /* ---------- nav ---------- */
  var nav = document.getElementById("nav");
  var isHome = document.body.classList.contains("home");
  function onScroll() {
    if (isHome) nav.classList.toggle("fixed", window.scrollY > 40);
    else nav.classList.toggle("shadow", window.scrollY > 4);
    var sb = document.getElementById("stickybuy");
    if (sb) {
      var add = document.getElementById("addbig");
      var show = add && add.getBoundingClientRect().bottom < 0;
      sb.classList.toggle("show", !!show);
      sb.setAttribute("aria-hidden", show ? "false" : "true");
      $("#stickyadd").tabIndex = show ? 0 : -1;
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mega menu ---------- */
  var mega = $(".hasmega");
  var trig = mega && $(".megatrigger", mega);
  var closeT;
  function openMega() { clearTimeout(closeT); mega.classList.add("open"); trig.setAttribute("aria-expanded", "true"); }
  function closeMega() { mega.classList.remove("open"); trig.setAttribute("aria-expanded", "false"); }
  if (mega) {
    mega.addEventListener("mouseenter", openMega);
    mega.addEventListener("mouseleave", function () { closeT = setTimeout(closeMega, 120); });
    mega.addEventListener("focusin", openMega);
    mega.addEventListener("focusout", function (e) { if (!mega.contains(e.relatedTarget)) closeMega(); });
  }

  /* ---------- mobile menu ---------- */
  var burger = $(".burger");
  var panel = document.getElementById("mnav");
  var closeBtn = $(".mclose", panel);
  function openPanel() { panel.hidden = false; document.body.classList.add("locked"); burger.setAttribute("aria-expanded", "true"); closeBtn.focus(); }
  function closePanel(refocus) { panel.hidden = true; document.body.classList.remove("locked"); burger.setAttribute("aria-expanded", "false"); if (refocus) burger.focus(); }
  burger.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", function () { closePanel(true); });
  panel.addEventListener("click", function (e) { if (e.target.closest("a,[data-open-cart]")) closePanel(false); });

  /* ---------- filters ---------- */
  var pills = $$(".fp");
  pills.forEach(function (p) {
    p.addEventListener("click", function () {
      var f = p.getAttribute("data-f");
      pills.forEach(function (o) { var on = o === p; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on ? "true" : "false"); });
      $$(".grid .card[data-cat]").forEach(function (c) { c.hidden = !(f === "all" || c.getAttribute("data-cat").split(" ").indexOf(f) > -1); });
    });
  });

  /* ---------- cart ---------- */
  var KEY = "zp-preview-cart";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} render(); }
  function lines() { return load().filter(function (l) { return ZP.items[l.id] && l.qty > 0; }); }
  function count() { return lines().reduce(function (s, l) { return s + l.qty; }, 0); }
  function subtotal() { return lines().reduce(function (s, l) { return s + l.qty * ZP.items[l.id].price; }, 0); }
  /* offers: 10% off 2 items, 15% off 3 or more (counted by quantity) */
  function discRate() { var n = count(); return n >= 3 ? 0.15 : n >= 2 ? 0.10 : 0; }
  function discount() { return Math.round(subtotal() * discRate()); }
  function discLabel() { return "Discount (" + Math.round(discRate() * 100) + "% off " + (count() >= 3 ? "3 or more" : "2") + " products)"; }
  function offerHint() {
    var n = count();
    if (n === 1) return '<span>Add <b>1 more product</b> to get 10% off.</span>';
    if (n === 2) return '<span><b>10% off</b> applied. Add 1 more product for 15% off.</span>';
    return '<span><b>15% off</b> applied to your order.</span>';
  }
  function add(id, qty) {
    var it = ZP.items[id];
    if (it) pixel("AddToCart", { content_ids: [id], content_name: it.name, content_type: "product",
      num_items: qty, value: it.price * qty, currency: "EGP" });
    var c = load(), f = c.filter(function (l) { return l.id === id; })[0];
    if (f) f.qty = Math.min(20, f.qty + qty); else c.push({ id: id, qty: qty });
    save(c);
    $$(".hcart").forEach(function (h) { h.classList.remove("bump"); void h.offsetWidth; h.classList.add("bump"); });
  }
  function setQty(id, qty) {
    var c = load().map(function (l) { if (l.id === id) l.qty = Math.max(0, Math.min(20, qty)); return l; })
      .filter(function (l) { return l.qty > 0; });
    save(c);
  }
  function lineHTML(l, editable) {
    var it = ZP.items[l.id];
    return '<div class="dline"><a class="dimg" href="' + it.url + '"><img src="' + it.img + '" alt=""></a>' +
      '<div class="dinfo"><a href="' + it.url + '"><b>' + it.name + '</b></a><small>' + it.sub + '</small>' +
      (editable ? '<div class="dqty"><button type="button" data-q="-1" data-id="' + l.id + '" aria-label="One less">−</button><span>' + l.qty +
        '</span><button type="button" data-q="1" data-id="' + l.id + '" aria-label="One more">+</button>' +
        '<button type="button" class="drm" data-rm="' + l.id + '">Remove</button></div>' : '<small>Qty ' + l.qty + '</small>') +
      '</div><div class="dprice">' + money(l.qty * it.price) + '</div></div>';
  }
  function render() {
    var n = count(), sub = subtotal(), ls = lines();
    $$(".cartn").forEach(function (el) { el.textContent = n; });
    $$(".hcart").forEach(function (h) { h.setAttribute("aria-label", "cart, " + n + (n === 1 ? " item" : " items")); });
    var list = document.getElementById("dlist");
    if (list) {
      list.innerHTML = ls.length ? ls.map(function (l) { return lineHTML(l, true); }).join("") :
        '<div class="dempty"><p>Your cart is empty.</p><a class="tlink" href="/products/">Browse the products</a></div>';
      $("#dsub").textContent = money(sub);
      var d = discount();
      $("#ddiscrow").hidden = !d; $("#dtotrow").hidden = !d;
      if (d) { $("#ddisclbl").textContent = discLabel(); $("#ddisc").textContent = "− " + money(d); $("#dtot").textContent = money(sub - d); }
      var free = $("#dfree"), left = ZP.freeFrom - sub;
      free.innerHTML = !ls.length ? "" : '<div class="doffer">' + offerHint() + '</div>' + (left > 0 ?
        '<span>Add <b>' + money(left) + '</b> more for free delivery.</span><i><s style="width:' + Math.min(100, sub / ZP.freeFrom * 100) + '%"></s></i>' :
        '<span><b>Free delivery</b> on this order.</span><i><s style="width:100%"></s></i>');
      $(".dgo").classList.toggle("disabled", !ls.length);
    }
    renderCheckout();
  }
  var drawer = document.getElementById("cart"), scrim = $(".drawer-scrim"), lastFocus;
  function openCart() {
    lastFocus = document.activeElement;
    scrim.hidden = false; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked"); setTimeout(function () { $(".dclose").focus(); }, 50);
  }
  function closeCart() {
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true;
    document.body.classList.remove("locked"); if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-cart]"); if (t) { openCart(); return; }
    if (e.target.closest("[data-close-cart]")) { closeCart(); return; }
    var a = e.target.closest("[data-add]");
    if (a) {
      add(a.getAttribute("data-add"), 1);
      a.classList.add("done");
      var l = $(".l", a), s = $(".s", a);
      if (l) { l.textContent = "Added"; s.textContent = "Added"; }
      setTimeout(function () { a.classList.remove("done"); if (l) { l.textContent = "Add to cart"; s.textContent = "Add"; } }, 1400);
      return;
    }
    var q = e.target.closest("[data-q]");
    if (q) { var id = q.getAttribute("data-id"); var cur = load().filter(function (x) { return x.id === id; })[0]; setQty(id, (cur ? cur.qty : 0) + +q.getAttribute("data-q")); return; }
    var rm = e.target.closest("[data-rm]");
    if (rm) setQty(rm.getAttribute("data-rm"), 0);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (drawer.classList.contains("open")) closeCart();
    else if (!panel.hidden) closePanel(true);
    else if (mega && mega.classList.contains("open")) { closeMega(); trig.focus(); }
  });
  window.addEventListener("storage", function (e) { if (e.key === KEY) render(); });

  /* ---------- product page ---------- */
  var gimg = document.getElementById("gimg");
  /* the main picture box takes the picture's own shape (between 4:5 and 4:3), so it is filled edge to edge */
  function fitMain() {
    if (!gimg || !gimg.naturalWidth) return;
    var r = Math.max(0.8, Math.min(4 / 3, gimg.naturalWidth / gimg.naturalHeight));
    gimg.parentNode.style.setProperty("--ar", r.toFixed(3));
  }
  if (gimg) { gimg.addEventListener("load", fitMain); fitMain(); }
  $$(".gth").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".gth").forEach(function (o) { o.classList.toggle("on", o === b); });
      gimg.src = b.getAttribute("data-src"); gimg.alt = b.getAttribute("data-alt");
      gimg.parentNode.classList.toggle("photo", b !== $(".gth"));
    });
  });
  var addbig = document.getElementById("addbig");
  if (addbig) {
    var vid = addbig.getAttribute("data-id"), vit = ZP.items[vid];
    if (vit) pixel("ViewContent", { content_ids: [vid], content_name: vit.name, content_type: "product", value: vit.price, currency: "EGP" });
    var qty = document.getElementById("qty");
    var clamp = function () { qty.value = Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1)); };
    $(".qminus").addEventListener("click", function () { qty.value = (parseInt(qty.value, 10) || 1) - 1; clamp(); });
    $(".qplus").addEventListener("click", function () { qty.value = (parseInt(qty.value, 10) || 1) + 1; clamp(); });
    qty.addEventListener("change", clamp);
    $$(".vopt").forEach(function (v) {
      v.addEventListener("click", function () {
        $$(".vopt").forEach(function (o) { var on = o === v; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on ? "true" : "false"); });
        addbig.setAttribute("data-id", v.getAttribute("data-id"));
        $("#pprice").textContent = v.getAttribute("data-price");
        $("#sprice").textContent = v.getAttribute("data-price");
      });
    });
    var doAdd = function (btn, n) {
      add(addbig.getAttribute("data-id"), n);
      var t = btn.textContent; btn.textContent = "Added to cart"; btn.classList.add("ok");
      setTimeout(function () { btn.textContent = t; btn.classList.remove("ok"); }, 1300);
      openCart();
    };
    addbig.addEventListener("click", function () { clamp(); doAdd(addbig, parseInt(qty.value, 10)); });
    $("#stickyadd").addEventListener("click", function () { doAdd(this, 1); });
  }

  /* ---------- checkout ---------- */
  var coform = document.getElementById("coform");
  function deliveryFee() {
    var sel = document.getElementById("gov"); if (!sel || !sel.value) return null;
    if (subtotal() >= ZP.freeFrom) return 0;
    return +sel.options[sel.selectedIndex].getAttribute("data-fee");
  }
  function renderCheckout() {
    if (!coform) return;
    var ls = lines(), sub = subtotal(), fee = deliveryFee();
    $("#colist").innerHTML = ls.length ? ls.map(function (l) { return lineHTML(l, true); }).join("") :
      '<div class="dempty"><p>Your cart is empty.</p><a class="tlink" href="/products/">Browse the products</a></div>';
    $("#cosub").textContent = money(sub);
    var d = discount();
    $("#codiscrow").hidden = !d;
    if (d) { $("#codisclbl").textContent = discLabel(); $("#codisc").textContent = "− " + money(d); }
    var gsel = document.getElementById("gov");
    $("#codelrow").hidden = fee === null; $("#codelhint").hidden = fee !== null;
    if (fee !== null) {
      $("#codellbl").textContent = "Delivery to " + gsel.value.split(" (")[0];
      $("#codel").textContent = fee === 0 ? "Free" : money(fee);
    }
    $("#cotot").textContent = money(sub - d + (fee || 0));
  }
  if (coform) {
    if (lines().length) {
      var ic = pixelItems(lines()); ic.value = subtotal() - discount();
      pixel("InitiateCheckout", ic);
    }
    $("#gov").addEventListener("change", renderCheckout);
    coform.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = $("#coerr");
      if (!lines().length) { err.textContent = "Your cart is empty. Add a product first."; err.hidden = false; return; }
      if (!coform.checkValidity()) {
        err.textContent = "Please fill in your name, phone, governorate and address."; err.hidden = false;
        var bad = $(":invalid", coform); if (bad) bad.focus(); return;
      }
      err.hidden = true;
      var btn = $("button[type=submit]", coform), label = btn && btn.textContent;
      if (btn) { btn.disabled = true; btn.textContent = "Placing your order..."; }
      var f = new FormData(coform);
      var bought = lines(), paid = subtotal() - discount() + (deliveryFee() || 0);
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"), phone: f.get("phone"), gov: f.get("gov"),
          address: f.get("address"), notes: f.get("notes"), attr: attribution(),
          items: lines().map(function (l) { return { id: l.id, qty: l.qty }; })
        })
      }).then(function (r) { if (!r.ok) throw new Error("order"); return r.json(); }).then(function (data) {
        /* event ID is the Shopify order number, so a repeat or a server-side event with the same ID counts once */
        var pp = pixelItems(bought); pp.value = paid;
        pixel("Purchase", pp, "order-" + String((data && data.order) || Date.now()).replace(/[^0-9A-Za-z-]/g, ""));
        try { localStorage.removeItem(KEY); } catch (x) {}
        coform.hidden = true; $(".cosum").hidden = true; $("#codone").hidden = false;
        render(); window.scrollTo(0, 0);
      }).catch(function () {
        err.textContent = "We could not place your order. Please try again, or call us."; err.hidden = false;
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  }

  /* ---------- Shopify checkout (only when the server is switched to it; otherwise nothing changes) ---------- */
  function cookie(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  function toShopify(onFallback) {
    var a = attribution() || {};
    a.fbp = cookie("_fbp"); a.fbc = cookie("_fbc");
    fetch("/api/checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines().map(function (l) { return { id: l.id, qty: l.qty }; }), attr: a })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.url) window.location.href = d.url; else onFallback();
    }).catch(onFallback);
  }
  document.addEventListener("click", function (e) {
    var go = e.target.closest(".dgo");
    if (!go || go.classList.contains("disabled") || !lines().length) return;
    e.preventDefault();
    toShopify(function () { window.location.href = "/checkout/"; });
  });
  if (coform && lines().length) toShopify(function () {});

  render();

  /* ---------- bundles notify ---------- */
  var blink = $(".blink"), form = document.getElementById("notify"), thanks = $(".nthanks");
  if (blink && form) {
    blink.addEventListener("click", function () { form.hidden = false; blink.hidden = true; blink.setAttribute("aria-expanded", "true"); $("input", form).focus(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); form.hidden = true; thanks.hidden = false; });
  }
})();

/* ---------- light motion: scroll reveal, hero float, count-up ---------- */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sel = [
    ".sec .eyebrow", ".sec h2", ".sec .lead", ".card", ".ctile", ".oitem", ".otitle", ".story", ".tcard",
    ".badge", ".ti", ".vchip", ".vmcard", ".abmodel", ".stratrow li", ".valquote", ".nsrow > *", ".btrow > *",
    ".pbig", ".psmall", ".ccard", ".cform", ".smore"
  ].join(",");
  var els = Array.prototype.slice.call(document.querySelectorAll(sel));
  var vh = window.innerHeight;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var tg = en.target;
      tg.classList.add("in");
      io.unobserve(tg);
      /* hand the element back to its normal hover transitions once it has arrived */
      setTimeout(function () { tg.classList.remove("rv", "in"); tg.style.removeProperty("--rd"); }, 1300 + (parseInt(tg.style.getPropertyValue("--rd"), 10) || 0));
      var n = en.target.querySelector && en.target.querySelector("[data-count]");
      if (n) countUp(n);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el) {
    if (el.getBoundingClientRect().top < vh * 0.9) return; /* already on screen: leave as is */
    var sibs = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function (c) { return els.indexOf(c) > -1; }) : [];
    var i = Math.max(0, sibs.indexOf(el));
    el.style.setProperty("--rd", Math.min(i, 6) * 70 + "ms");
    el.classList.add("rv");
    io.observe(el);
  });
  function countUp(el) {
    var to = +el.getAttribute("data-count"), t0 = null, dur = 900;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.firstChild.nodeValue = v + "%";
      if (p < 1) requestAnimationFrame(step);
    }
    el.firstChild.nodeValue = "0%";
    requestAnimationFrame(step);
  }
})();

/* ---------- highlight the current page in the menus ---------- */
(function () {
  var path = location.pathname.replace(/index\.html$/, "");
  if (path.slice(-1) !== "/") path += "/";
  function section(p) {
    if (p === "/") return "/";
    if (/^\/(products|kids|adults)\//.test(p)) return "/products/";
    var m = p.match(/^\/[^\/]+\//); return m ? m[0] : "";
  }
  var sec = section(path);
  document.querySelectorAll(".hmenu > a, .hmenu .megatrigger").forEach(function (a) {
    if (a.getAttribute("href") === sec) { a.classList.add("on"); a.setAttribute("aria-current", "page"); }
  });
  var mob = document.querySelectorAll(".mnav-links a"), exact = null;
  mob.forEach(function (a) { if (a.getAttribute("href") === path) exact = a; });
  if (!exact) mob.forEach(function (a) { if (a.getAttribute("href") === sec) exact = a; });
  if (exact) { exact.classList.add("on"); exact.setAttribute("aria-current", "page"); }
})();

/* Search: the magnifier in the navbar opens a search bar with live results
   over products and pages (data in catalog.js, ZP.search). */
(function () {
  var data = (window.ZP && window.ZP.search) || [];
  var btns = document.querySelectorAll(".hsearch");
  if (!data.length || !btns.length) return;
  function norm(s) {
    return (s || "").toLowerCase()
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ً-ْ]/g, "")
      .replace(/[^\w؀-ۿ ]+/g, " ");
  }
  data.forEach(function (d) { d._t = norm(d.t); d._all = norm(d.t + " " + d.s + " " + d.k); });
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var wrap = document.createElement("div");
  wrap.className = "srch"; wrap.hidden = true;
  wrap.innerHTML =
    '<div class="srch-scrim" data-sclose></div>' +
    '<div class="srch-panel" role="dialog" aria-modal="true" aria-label="Search">' +
      '<div class="srch-bar">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>' +
        '<input type="search" id="srch-in" placeholder="Search products, needs or pages" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="srch-list" aria-autocomplete="list">' +
        '<button type="button" class="srch-x" data-sclose aria-label="Close search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</div>' +
      '<div class="srch-res" id="srch-list" role="listbox" aria-label="Results"></div>' +
    '</div>';
  document.body.appendChild(wrap);
  var input = wrap.querySelector("input"), list = wrap.querySelector(".srch-res"), active = -1, shown = [], opener = null;

  function score(d, toks) {
    var sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (d._all.indexOf(t) < 0) return 0;
      sc += d._t.indexOf(t) === 0 ? 6 : d._t.indexOf(t) > 0 ? 4 : 1;
    }
    return sc + (d.g === "Products" ? 0.5 : 0);
  }
  function row(d, i) {
    var pic = d.i ? '<img src="' + esc(d.i) + '" alt="">' :
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    return '<a class="srch-row" role="option" id="srch-o' + i + '" href="' + esc(d.u) + '"><span class="srch-pic">' + pic +
      '</span><span><b>' + esc(d.t) + '</b><small>' + esc(d.s) + '</small></span></a>';
  }
  function render() {
    var q = norm(input.value).trim(), toks = q ? q.split(/\s+/) : [];
    active = -1; input.removeAttribute("aria-activedescendant");
    if (!toks.length) {
      shown = data.filter(function (d) { return d.g === "Pages"; }).slice(0, 4).concat(data.filter(function (d) { return d.g === "Products"; }).slice(0, 4));
    } else {
      shown = data.map(function (d) { return [score(d, toks), d]; }).filter(function (x) { return x[0] > 0; })
        .sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }).slice(0, 8);
    }
    if (!shown.length) {
      list.innerHTML = '<div class="srch-empty"><b>No results for “' + esc(input.value.trim()) + '”</b>' +
        '<span>Try a product name, or a need like sleep, iron or skin.</span><a class="tlink" href="/products/">See all products</a></div>';
      return;
    }
    var html = "", group = "";
    shown.forEach(function (d, i) {
      var g = toks.length ? d.g : (d.g === "Pages" ? "Go to" : "Popular products");
      if (g !== group) { html += '<div class="srch-g">' + g + "</div>"; group = g; }
      html += row(d, i);
    });
    list.innerHTML = html;
  }
  function setActive(i) {
    var rows = list.querySelectorAll(".srch-row");
    if (!rows.length) return;
    active = (i + rows.length) % rows.length;
    rows.forEach(function (r, k) { r.classList.toggle("on", k === active); r.setAttribute("aria-selected", k === active ? "true" : "false"); });
    input.setAttribute("aria-activedescendant", rows[active].id);
    rows[active].scrollIntoView({ block: "nearest" });
  }
  function open(e) {
    if (e) e.preventDefault();
    opener = document.activeElement;
    var mn = document.getElementById("mnav"); if (mn && !mn.hidden) { var c = mn.querySelector(".mclose"); if (c) c.click(); }
    wrap.hidden = false; document.documentElement.classList.add("srch-open");
    requestAnimationFrame(function () { wrap.classList.add("in"); });
    input.value = ""; render(); input.focus();
  }
  function close() {
    wrap.classList.remove("in"); document.documentElement.classList.remove("srch-open");
    wrap.hidden = true;
    if (opener && opener.focus) opener.focus();
  }
  btns.forEach(function (b) { b.setAttribute("role", "button"); b.setAttribute("aria-label", "Search"); b.addEventListener("click", open); });
  wrap.addEventListener("click", function (e) { if (e.target.closest("[data-sclose]")) close(); });
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") {
      var rows = list.querySelectorAll(".srch-row"), r = rows[active < 0 ? 0 : active];
      if (r && input.value.trim()) { e.preventDefault(); location.href = r.getAttribute("href"); }
      else if (r && active >= 0) { e.preventDefault(); location.href = r.getAttribute("href"); }
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !wrap.hidden) close();
    else if (e.key === "/" && wrap.hidden && !/input|textarea|select/i.test((document.activeElement || {}).tagName || "")) open(e);
  });
})();
