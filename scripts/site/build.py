#!/usr/bin/env python3
"""Builds the Zoser Pharma website into apps/web/site/ (served by Vercel, see apps/web/vercel.json).

Run from the repository root:  python3 scripts/site/build.py
Every page shares one header, footer, mobile menu and cart drawer.
Hand-written files (styles.css, site.js, snow.js, img/) live in apps/web/site/ too.
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(__file__).resolve().parent
OUT = ROOT / "apps/web/site"
B = ""

PHONE = "+20 2 2274 9277"
PHONE_TEL = "+20222749277"
MOBILE = "+20 111 335 2056"
MOBILE_TEL = "+201113352056"
EMAIL = "info@zoserpharma.com"
PRODUCT_EMAIL = "Admin@zoserpharma.com"
ADDRESS = "93 Farid Semeka St, 4th floor, Apt 402"
FREE_FROM = 600
ZONES = [
    ("Cairo & Giza", 75, ["Cairo", "Giza"]),
    ("Giza outskirts", 80, ["Giza outskirts (6th of October, Sheikh Zayed, Hawamdeya, Badrashin)"]),
    ("Delta & Alexandria", 100, ["Alexandria", "Qalyubia", "Sharqia", "Dakahlia", "Gharbia", "Monufia", "Beheira",
                                 "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia", "Suez"]),
    ("Upper Egypt & far governorates", 120, ["Fayoum", "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan",
                                             "Red Sea", "New Valley", "Matrouh", "North Sinai", "South Sinai"]),
]

# ---------------------------------------------------------------- products
# Copy written from the product details on the current site (Arabic), in plain English.
PRODUCTS = [
    dict(
        key="liprone", name="Liprone", sub="Liposomal iron drops · 30 ml", cat="kids", price=200,
        pk="pk_liprone.webp", gallery=[("card/liprone.webp","Liprone drops, bottle and pack"),("p/liprone-ingredients.webp","Liprone with its four key ingredients"),("p/liprone-4.webp","Liprone supplement facts")],
        desc="Liposomal iron drops for children, with vitamin C, vitamin B12 and folic acid. "
             "Supports the normal formation of red blood cells and haemoglobin.",
        facts=[("Form", "Oral drops with a dropper"), ("Size", "30 ml"), ("Age", "From 6 months")],
        benefits=[
            ("Healthy blood", "Helps the normal formation of red blood cells and haemoglobin, which carry oxygen around the body."),
            ("Focus and learning", "Iron supports normal brain development, attention and learning."),
            ("Everyday energy", "Helps the body make energy, so your child feels less tired during the day."),
            ("Better absorption", "Vitamin C helps the body take up the iron, and supports normal immune function."),
        ],
        ingredients=[("Liposomal iron", "supports haemoglobin formation."),
                     ("Vitamin C", "helps the body absorb iron."),
                     ("Vitamin B12 and folic acid", "support red blood cell formation.")],
        use=[("From 6 months", "1 ml a day."), ("Under 6 months", "Ask your doctor for the right dose.")],
    ),
    dict(
        key="kids-appetite", name="Kids Appetite Syrup", sub="Appetite and growth syrup · 125 ml", cat="kids", price=140,
        pk="pk_kidsapp.webp", gallery=[("card/kids-appetite.webp","Kids Appetite Syrup, bottle and pack"),("p/kids-appetite-ingredients.webp","Kids Appetite Syrup ingredients")],
        variants=[("125 ml", 140, "kids-appetite"), ("250 ml", 200, "kids-appetite-250")],
        desc="Orange-flavoured syrup for children with L-lysine, vitamin B complex, iron, zinc and omega 3 fish oil. "
             "Supports a healthy appetite and normal growth.",
        facts=[("Form", "Syrup, orange flavour"), ("Size", "125 ml or 250 ml"), ("Age", "4 to 17 years")],
        benefits=[
            ("A healthy appetite", "Helps children who fill up fast or pick at their food come back to their meals."),
            ("Energy to play", "Iron and vitamin B complex help the body make energy and reduce tiredness."),
            ("Focus and growth", "Omega 3 and L-lysine help the body build protein and support focus at school."),
            ("A taste they take", "Zinc supports the immune system, and the orange flavour makes the daily dose easy."),
        ],
        ingredients=[("L-lysine", ""), ("Zinc", ""), ("Iron", ""), ("Vitamin B complex", ""), ("Fish oil (omega 3)", "")],
        use=[("When", "Once a day, half an hour before a meal."), ("Age 4 to 11", "5 ml."), ("Age 12 to 17", "10 ml.")],
    ),
    dict(
        key="kids-daily-vit-sleep", name="Kids Daily-Vit Sleep", sub="Gentle sleep syrup · 60 ml", cat="kids", price=110,
        pk="pk_kidssleep.webp", gallery=[("card/kids-daily-vit-sleep.webp","Kids Daily-Vit Sleep, bottle and pack"),("p/kids-daily-vit-sleep-1.webp","A child asleep, with Kids Daily-Vit Sleep on the bedside table")],
        desc="Orange-flavoured syrup with 1 mg melatonin for children aged 4 and over. "
             "Helps settle a regular sleep routine, without a strong sedative effect.",
        facts=[("Form", "Syrup, orange flavour"), ("Size", "60 ml"), ("Age", "From 4 years")],
        benefits=[
            ("A regular bedtime", "Helps your child relax and keep a calm, regular sleep routine at night."),
            ("Made for children", "No alcohol, no gluten, no artificial colours and no preservatives."),
            ("Orange flavour", "A taste children like, so the dose before bed is not a fight."),
        ],
        ingredients=[("Melatonin 1 mg", "a natural hormone that helps set the body clock."),
                     ("Flavour", "orange, with a sweetener.")],
        use=[("Age 4 to 5", "4 ml, 30 minutes before bed."), ("Age 6 to 12", "8 ml, 30 minutes before bed.")],
    ),
    dict(
        key="melatonin", name="Melatonin Drops", sub="Melatonin drops · 30 ml", cat="adults", price=180,
        pk="pk_melatonin.webp", gallery=[("card/melatonin.webp","Melatonin Drops, bottle and pack"),("p/melatonin-3.webp","Melatonin Drops leaflet"),("p/melatonin-4.webp","Melatonin Drops supplement facts")],
        desc="Melatonin drops, 2 mg per ml, with an orange flavour. "
             "Helps the body keep a regular sleep pattern, so you wake up ready for the day.",
        facts=[("Form", "Oral drops, orange flavour"), ("Size", "30 ml"), ("Strength", "2 mg per ml")],
        benefits=[
            ("A regular sleep pattern", "Helps the body get ready for sleep, useful when bedtime keeps moving or after night shifts."),
            ("Wake up fresh", "Better night sleep, so you start the day alert instead of sluggish."),
            ("Liquid drops", "Drops are taken up quickly, and you can measure the dose exactly."),
            ("Orange flavour", "A light taste that is easy to take every night."),
        ],
        ingredients=[("Melatonin", "2 mg per 1 ml."), ("Flavour", "orange.")],
        use=[("Dose", "1 to 2 ml, half an hour before bed, as written on the pack or as your doctor advises.")],
    ),
    dict(
        key="eye-daily-vit", name="Eye Daily Vit", sub="Eye support capsules · 30 caps", cat="adults", price=200,
        pk="pk_eye.webp", gallery=[("card/eye-daily-vit.webp","Eye Daily Vit pack"),("p/eye-daily-vit-1.webp","Eye Daily Vit pack"),("p/eye-daily-vit-2.webp","Eye Daily Vit pack and eye"),("p/eye-daily-vit-3.webp","Eye Daily Vit supplement facts")],
        desc="A 2 in 1 capsule with lutein and zeaxanthin, plus vitamins, minerals and antioxidants. "
             "Made for long days in front of a screen.",
        facts=[("Form", "Capsules"), ("Size", "30 capsules"), ("For", "Adults")],
        benefits=[
            ("Screens and blue light", "Lutein and zeaxanthin collect in the centre of the eye and work as a natural filter for blue light."),
            ("Comfortable eyes", "Helps keep your eyes comfortable and your vision clear after long working hours."),
            ("Antioxidant support", "Vitamins, minerals and antioxidants help protect eye cells from daily strain."),
            ("2 in 1", "Eye support and a daily multivitamin in one capsule."),
        ],
        ingredients=[("Lutein and zeaxanthin", "nutrients found in the centre of the eye."),
                     ("Multivitamins and minerals", "with antioxidants, for the eyes and the body.")],
        use=[("Dose", "As written on the pack, or as your doctor advises."),
             ("Good for", "People who spend long hours on a computer or phone, or whose eyes feel tired or blurry after work.")],
    ),
    dict(
        key="double-care", name="Double Care Skin Gel", sub="Soothing skin gel · 50 g", cat="adults", cats=["kids", "adults"], price=120,
        pk="pk_doublecare.webp", gallery=[("card/double-care.webp","Double Care Skin Gel, tube and pack"),("p/double-care-botanical.webp","Double Care Skin Gel with tea tree, aloe vera and jojoba")],
        desc="A light skin gel with aloe vera, panthenol and tea tree oil. "
             "Soothes redness, keeps skin from drying out and calms minor scratches and superficial burns.",
        facts=[("Form", "Skin gel, for external use"), ("Size", "50 g tube"), ("For", "The whole family")],
        benefits=[
            ("Calms redness", "Aloe vera gel soothes the skin and calms redness from the first use."),
            ("Minor scratches and burns", "A light formula that calms the skin and supports recovery."),
            ("Moisture", "Panthenol, rosehip oil and vitamins A and E keep skin from drying out."),
            ("Clean skin", "Tea tree oil and grapefruit seed extract help keep skin clean, in a tube that fits in a bag."),
        ],
        ingredients=[("Aloe vera gel", ""), ("Panthenol", ""), ("Tea tree oil", ""), ("Rosehip oil", ""),
                     ("Grapefruit seed extract", ""), ("Vitamins E and A", "")],
        use=[("How", "Spread a small amount gently on the area when needed. For external use only."),
             ("Storage", "Keep in a dry place below 30°C, away from children and open flames.")],
    ),
    dict(
        key="selenium-daily-vit", name="Selenium Daily Vit", sub="Immune support tablets · 30 tabs", cat="adults", price=155,
        pk="pk_selenium.webp", gallery=[("card/selenium-daily-vit.webp","Selenium Daily Vit pack"),("p/selenium-daily-vit-0.webp","Selenium Daily Vit pack, front"),("p/selenium-daily-vit-1.webp","Selenium Daily Vit pack")],
        desc="One tablet a day with 200 mcg selenium, vitamins A, C and E, and zinc. "
             "Supports the immune system and protects cells with antioxidants.",
        facts=[("Form", "Tablets"), ("Size", "30 tablets"), ("Dose", "1 a day")],
        benefits=[
            ("Immune support", "A complete formula that supports the body's natural defences every day."),
            ("Antioxidant protection", "Selenium with vitamins A, C and E helps protect cells from oxidative stress."),
            ("Thyroid and energy", "Selenium supports normal thyroid function and energy production."),
            ("Daily balance", "Zinc and core vitamins help keep the body in balance."),
        ],
        ingredients=[("Selenium", "200 mcg."), ("Vitamins A, C and E", "antioxidants."), ("Zinc", "for immune support.")],
        use=[("Dose", "1 tablet a day, or as your doctor advises.")],
    ),
]
BY = {p["key"]: p for p in PRODUCTS}


def cats_of(key):
    return BY[key].get("cats", [BY[key]["cat"]])


def in_cat(key, cat):
    return cat in cats_of(key)


def cat_label(key):
    return " & ".join("Kids" if c == "kids" else "Adults" for c in cats_of(key))
HOME_ORDER = ["kids-appetite", "liprone", "melatonin", "double-care"]
ALL_ORDER = ["liprone", "kids-appetite", "kids-daily-vit-sleep", "melatonin", "eye-daily-vit", "double-care", "selenium-daily-vit"]
CATS = {
    "kids": dict(label="Kids", title="The kids' shelf", h="Better appetite, calmer sleep, <em>the right iron.</em>",
                 lead="Flavours children actually take, in doses written for their age. Every dose is printed on the pack."),
    "adults": dict(label="Adults", title="The adults' shelf", h="Sleep, eyes, skin and <em>everyday immune support.</em>",
                   lead="For the end of a long day, and the morning after a short night."),
}


def e(s):
    return html.escape(s, quote=True)


def purl(key):
    return f"{B}/products/{key}/"


# ---------------------------------------------------------------- shared parts
def head(title, desc):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{B}/img/pk_liprone.webp">
<link rel="icon" href="{B}/img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&family=Cairo:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{B}/styles.css">
</head>"""


def mega_row(key):
    p = BY[key]
    return (f'<a class="mrow" href="{purl(key)}"><span class="mth"><img src="{B}/img/{p["pk"]}" alt=""></span>'
            f'<span><b>{e(p["name"])}</b><small>{e(p["sub"])}</small></span></a>')


def topbar(home=False):
    cls = "hnav" if home else "hnav solid"
    kids = "\n              ".join(mega_row(k) for k in ALL_ORDER if in_cat(k, "kids"))
    adults = "\n              ".join(mega_row(k) for k in ALL_ORDER if in_cat(k, "adults"))
    ticker = """  <div class="ticker" aria-hidden="true"><div class="track">
    <span>10% off any 2 products, 15% off any 3<b></b></span>
    <span>Free delivery on orders from 600 EGP<b></b></span>
    <span>Delivery to all governorates<b></b></span>
    <span>Genuine Zoser Pharma products<b></b></span>
    <span>Cash on delivery<b></b></span>
  </div></div>"""
    nav = f"""  <header class="{cls}" id="nav">
    <a class="hbrand logo" href="{B}/" aria-label="Zoser Pharma home"><img src="{B}/img/logo.png" width="375" height="214" alt="Zoser Pharma"></a>
    <nav class="hmenu" aria-label="Main">
      <a href="{B}/">Home</a>
      <div class="hasmega">
        <a href="{B}/products/" class="megatrigger" aria-haspopup="true" aria-expanded="false" aria-controls="mega">Products</a>
        <div class="mega" id="mega">
          <div class="mcols">
            <div>
              <div class="mk">Kids</div>
              {kids}
            </div>
            <div>
              <div class="mk">Adults</div>
              {adults}
            </div>
          </div>
          <a class="mall" href="{B}/products/">See all products →</a>
        </div>
      </div>
      <a href="{B}/needs/">Your needs</a>
      <a href="{B}/about/">About</a>
      <a href="{B}/contact/">Contact</a>
    </nav>
    <div class="hright">
      <a class="hsearch" href="{B}/products/" aria-label="Browse all products"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg></a>
      <button class="hcart" type="button" data-open-cart aria-label="cart, 0 items"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg><span class="cartn">0</span></button>
      <a class="hbtn" href="{B}/products/">Shop now</a>
      <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span><span></span></button>
    </div>
  </header>"""
    if home:
        return ticker + "\n\n" + nav
    return ticker + "\n" + nav


def mnav():
    return f"""<div class="mnav" id="mnav" hidden>
  <div class="mnav-top">
    <a class="hbrand logo" href="{B}/"><img src="{B}/img/logo.png" width="375" height="214" alt="Zoser Pharma"></a>
    <button class="mclose" type="button" aria-label="Close menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
  <nav class="mnav-links" aria-label="Mobile">
    <a href="{B}/">Home</a>
    <a href="{B}/products/">All products</a>
    <a href="{B}/kids/">Kids</a>
    <a href="{B}/adults/">Adults</a>
    <a href="{B}/needs/">Your needs</a>
    <a href="{B}/about/">About</a>
    <a href="{B}/contact/">Contact</a>
  </nav>
  <div class="mnav-foot">
    <button class="mcart" type="button" data-open-cart><span>Cart · <span class="cartn">0</span> items</span></button>
    <a class="btn" href="{B}/products/">Shop now</a>
  </div>
</div>"""


ICONS = {
    "Facebook": '<path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/>',
    "Instagram": '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/>',
    "TikTok": '<path fill="currentColor" d="M16.6 3h-3.1v12.2a2.7 2.7 0 11-2.7-2.7c.3 0 .6 0 .8.1V9.4a5.8 5.8 0 105 5.8V9.1a7.3 7.3 0 004.1 1.3V7.3A4.2 4.2 0 0116.6 3z"/>',
    "LinkedIn": '<path fill="currentColor" d="M4.5 9h3v11h-3zM6 3.8a1.8 1.8 0 110 3.6 1.8 1.8 0 010-3.6zM10 9h2.9v1.5h.1c.4-.8 1.4-1.7 3-1.7 3.1 0 3.7 2.1 3.7 4.8V20h-3v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V20H10z"/>',
    "WhatsApp": '<path fill="currentColor" d="M12 2.5A9.4 9.4 0 003.9 16.6L2.6 21.4l4.9-1.3A9.4 9.4 0 1012 2.5zm0 17.1c-1.4 0-2.8-.4-4-1.1l-.3-.2-2.9.8.8-2.8-.2-.3a7.7 7.7 0 116.6 3.6zm4.2-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 01-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1 4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1 0-.1-.2-.2-.5-.3z"/>',
}
SOCIAL = [
    ("Facebook", "https://www.facebook.com/share/1Dyb4uSfuh/"),
    ("Instagram", "https://www.instagram.com/zoserpharma"),
    ("TikTok", "https://www.tiktok.com/@zoser.pharma"),
    ("LinkedIn", "https://www.linkedin.com/company/zoser-pharma/"),
    ("WhatsApp", f"https://wa.me/{MOBILE_TEL.lstrip('+')}"),
]


def footer():
    soc = "".join(f'<a href="{u}" target="_blank" rel="noopener" aria-label="Zoser Pharma on {n}" title="{n}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg></a>' for n, u in SOCIAL)
    return f"""<footer>
  <div class="wrap">
    <div class="fgrid">
      <div class="fbrandcol">
        <div class="fbrand logo"><img src="{B}/img/logo-white.png" width="338" height="193" alt="Zoser Pharma"></div>
        <div class="fp1">Dietary supplements for kids and adults, made in Egypt. Clear doses, printed on every pack.</div>
        <div class="fsoc">{soc}</div>
      </div>
      <div><h6>Shop</h6><ul><li><a href="{B}/products/">All products</a></li><li><a href="{B}/kids/">Kids</a></li><li><a href="{B}/adults/">Adults</a></li><li><a href="{B}/needs/">Your needs</a></li></ul></div>
      <div><h6>Company</h6><ul><li><a href="{B}/about/">About Zoser</a></li><li><a href="{B}/contact/">Contact</a></li></ul></div>
      <div><h6>Contact</h6><ul>
        <li>{ADDRESS}</li>
        <li><a href="tel:{PHONE_TEL}">{PHONE}</a></li>
        <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li>Cash on delivery · all governorates</li></ul></div>
    </div>
    <div class="fbot">
      <div>© Zoser Pharma for Pharmaceutical Industries 2026</div>
    </div>
  </div>
</footer>

<div class="drawer-scrim" data-close-cart hidden></div>
<aside class="drawer" id="cart" aria-label="Your cart" aria-hidden="true">
  <div class="dhead"><h2>Your cart</h2><button type="button" class="dclose" data-close-cart aria-label="Close cart"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="dfree" id="dfree"></div>
  <div class="dlist" id="dlist"></div>
  <div class="dfoot">
    <div class="drow"><span>Subtotal</span><b id="dsub">0 EGP</b></div>
    <div class="drow disc" id="ddiscrow" hidden><span id="ddisclbl">Discount</span><b id="ddisc">0 EGP</b></div>
    <div class="drow dtot" id="dtotrow" hidden><span>Total before delivery</span><b id="dtot">0 EGP</b></div>
    <p class="dnote">10% off any 2 products, 15% off any 3. Delivery is worked out at checkout, free from {FREE_FROM} EGP. You pay cash on delivery.</p>
    <a class="btn dgo" href="{B}/checkout/">Checkout</a>
    <button type="button" class="dcont" data-close-cart>Continue shopping</button>
  </div>
</aside>

<script src="{B}/catalog.js"></script>
<script src="{B}/site.js" defer></script>
<script src="{B}/snow.js" defer></script>
<script src="{B}/api/meta-pixel" async></script>"""


def page(title, desc, body, cls=""):
    return (head(title, desc) + f'\n<body class="{cls}">\n' + topbar() + "\n" + mnav() +
            '\n<main id="main">\n' + body + "\n</main>\n\n" + footer() + "\n</body>\n</html>\n")


def card(key, tag=True):
    p = BY[key]
    t = f'<span class="tag">{cat_label(key)}</span>' if tag else ""
    return f"""      <article class="card" data-cat="{" ".join(cats_of(key))}"><a class="plate photo" href="{purl(key)}">{t}<img src="{B}/img/card/{key}-600.webp" srcset="{B}/img/card/{key}-600.webp 600w, {B}/img/card/{key}.webp 1000w" sizes="(max-width: 599px) 48vw, 300px" width="600" height="600" alt="{e(p["name"])}" loading="lazy"></a>
        <div class="meta"><h3><a href="{purl(key)}">{e(p["name"])}</a></h3><div class="sub">{e(p["sub"])}</div>
        <div class="row"><span class="price">{p["price"]}<i>EGP</i></span><button type="button" class="add" data-add="{key}" aria-label="Add {e(p["name"])} to cart"><span class="l">Add to cart</span><span class="s">Add</span></button></div></div></article>"""


def filters():
    return """      <div class="filters" role="group" aria-label="Filter products">
        <button type="button" class="fp on" data-f="all" aria-pressed="true">All</button>
        <button type="button" class="fp" data-f="kids" aria-pressed="false">Kids</button>
        <button type="button" class="fp" data-f="adults" aria-pressed="false">Adults</button>
      </div>"""


def trust_strip(title="Simple to order, easy to ask."):
    return f"""<section class="sec wash">
  <div class="wrap">
    <div class="eyebrow">Ordering and delivery</div>
    <h2>{title}</h2>
    <div class="trust">
      <div class="ti"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg></div>
        <div><h5>Delivery to all governorates</h5><p>We ship across Egypt, to the address you give at checkout.</p></div></div>
      <div class="ti"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/></svg></div>
        <div><h5>Cash on delivery</h5><p>Pay the courier when the order arrives. No card needed.</p></div></div>
      <div class="ti"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 4v6c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg></div>
        <div><h5>10% off 2 products, 15% off 3</h5><p>The discount is taken off in the cart, no code needed.</p></div></div>
      <div class="ti"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="M8 10h8M8 14h5"/></svg></div>
        <div><h5>Genuine Zoser products</h5><p>Made and packed by Zoser Pharma, not bought from a reseller.</p></div></div>
    </div>
  </div>
</section>"""


def next_step(k, title, text, primary, secondary=None):
    sec = f'<a class="tlink" href="{secondary[1]}">{secondary[0]}</a>' if secondary else ""
    return f"""<section class="nextstep">
  <div class="wrap nsrow">
    <div><div class="nsk">{k}</div><h2>{title}</h2><p>{text}</p></div>
    <div class="nsacts"><a class="btn" href="{primary[1]}">{primary[0]}</a>{sec}</div>
  </div>
</section>"""


def crumbs(items):
    parts = []
    for label, href in items:
        parts.append(f'<a href="{href}">{e(label)}</a>' if href else f'<span aria-current="page">{e(label)}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + '<span class="sep">/</span>'.join(parts) + "</nav>"


# ---------------------------------------------------------------- pages
STORIES = [
    ("kids-appetite", "stage/kids-appetite.webp", "Kids appetite", "A child who will not eat.",
     "The plate stays full after an hour at the table, or your child eats and still loses weight. Kids Appetite Syrup brings together L-lysine, iron, zinc, vitamin B complex and omega 3 to support a healthy appetite and normal growth, in an orange taste children take."),
    ("kids-daily-vit-sleep", "p/kids-daily-vit-sleep-1.webp", "Kids sleep", "Bedtime that never ends.",
     "Broken sleep, or a hard time settling down at the end of the day. Kids Daily-Vit Sleep gives 1 mg of melatonin in an orange syrup, to help children from age 4 keep a calm, regular bedtime without a strong sedative effect."),
    ("liprone", "p/liprone-2.webp", "Kids iron", "Iron they will actually take.",
     "The doctor asks for iron and the taste is the problem. Liprone is liposomal iron drops with vitamin C, vitamin B12 and folic acid. One millilitre a day from six months, to support healthy blood and everyday energy."),
    ("melatonin", "stage/melatonin.webp", "Melatonin", "A head that will not switch off.",
     "Night shifts, late screens, waking up tired. Melatonin Drops give 2 mg per ml to help your body keep a regular sleep pattern, so you wake up ready for the day."),
    ("eye-daily-vit", "p/eye-daily-vit-2.webp", "Adult eyes", "Tired eyes after a screen day.",
     "Burning, tired eyes at the end of a long day on a laptop or a phone. Eye Daily Vit puts lutein and zeaxanthin together with vitamins and minerals, to help filter blue light and keep your eyes comfortable."),
    ("double-care", "stage/double-care.webp", "Skin", "Redness, dryness and small scrapes.",
     "A light gel for the whole family. Double Care Skin Gel uses aloe vera, panthenol and tea tree oil to calm redness, keep skin from drying out and soothe minor scratches and superficial burns."),
    ("selenium-daily-vit", "stage/selenium-daily-vit.webp", "Immunity", "Steady support on busy weeks.",
     "Short nights, long days and a cold going around the office. Selenium Daily Vit is one tablet a day with selenium, vitamins A, C and E and zinc, to support your immune system and protect your cells with antioxidants."),
]


STORY_ALT = {
    "kids-appetite": "A family at lunch, with Kids Appetite Syrup on the table",
    "kids-daily-vit-sleep": "A child asleep, with Kids Daily-Vit Sleep on the bedside table",
    "liprone": "A child playing beside a Liprone pack",
    "melatonin": "A man asleep, with Melatonin Drops on the bedside table",
    "eye-daily-vit": "Eye Daily Vit pack",
    "double-care": "A woman putting Double Care Skin Gel on her hand",
    "selenium-daily-vit": "Selenium Daily Vit pack with selenium, vitamins A, C and E and zinc",
}


HOME_STAGES = ["kids-appetite", "melatonin", "double-care", "selenium-daily-vit"]


def build_stories(keys=None, more=False, header=True):
    rows = []
    picked = [st for st in STORIES if keys is None or st[0] in keys]
    for i, (key, img, stage, title, text) in enumerate(picked):
        p = BY[key]
        media = (f'<div class="smedia"><img src="{B}/img/{img}" width="1600" height="1200" alt="{e(STORY_ALT[key])}" loading="lazy"></div>')
        rows.append(f"""      <article class="story">
        {media}
        <div class="stext">
          <div class="snum">{i + 1:02d} · {e(stage)}</div>
          <h3>{e(title)}</h3>
          <p>{e(text)}</p>
          <a class="slink" href="{purl(key)}">See {e(p["name"])} <span>→</span></a>
        </div>
      </article>""")
    more_link = (f'    <div class="smore"><a class="btn" href="{B}/needs/">See all {len(STORIES)} needs</a>'
                 f'<span>Sleep, iron, eyes and more, each with the product that fits it.</span></div>') if more else ""
    top = ("""    <div class="eyebrow">Support at every stage</div>
    <h2>Find the support<br>that fits your day.</h2>
    <p class="lead">From a good appetite to a restful night, see which product helps with each part of your family's day.</p>""" if header else "")
    return f"""<!-- ============ SUPPORT AT EVERY STAGE ============ -->
<section class="sec stagesec{'' if header else ' nohead'}" id="stages">
  <div class="wrap">
{top}
    <div class="stories">
{chr(10).join(rows)}
    </div>
{more_link}
  </div>
</section>"""


def cat_tiles():
    tiles = []
    for cat, img, h, p, go in (
        ("kids", "p/liprone-2.webp", "Better appetite, calmer sleep, the right iron.",
         "Flavours children actually take, in doses written for their age.", "Shop kids products"),
        ("adults", "stage/melatonin.webp", "Sleep, eyes, skin and everyday immune support.",
         "For the end of a long day, and the morning after a short night.", "Shop adult products"),
    ):
        keys = [k for k in ALL_ORDER if in_cat(k, cat)]
        packs = "".join(f'<img style="--i:{i}" src="{B}/img/{BY[k]["pk"]}" alt="">' for i, k in enumerate(keys))
        tiles.append(f"""      <a class="ctile {cat}" href="{B}/{cat}/">
        <span class="cphoto" style="background-image:url({B}/img/{img})" aria-hidden="true"></span>
        <span class="cshade" aria-hidden="true"></span>
        <span class="carrow" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span>
        <span class="cbody">
          <span class="ck">{CATS[cat]["label"]} · {len(keys)} products</span>
          <span class="ch">{h}</span>
          <span class="cp">{p}</span>
          <span class="cpacks" aria-hidden="true">{packs}</span>
          <span class="cgo">{go} <span>→</span></span>
        </span>
      </a>""")
    return '    <div class="ctiles">\n' + "\n".join(tiles) + "\n    </div>"


OFFERS = """<!-- ============ OFFERS STRIP ============ -->
<section class="offers" aria-label="Offers">
  <div class="wrap ogrid">
    <div class="otitle"><span class="ok">Offers on every order</span><b>Buy more, pay less.</b></div>
    <div class="oitem"><span class="obig" data-count="10">10%<small>off</small></span><span class="otxt"><b>Any 2 products</b>Mix kids and adults as you like.</span></div>
    <div class="oitem"><span class="obig" data-count="15">15%<small>off</small></span><span class="otxt"><b>Any 3 products</b>Or more, the discount is taken off in the cart.</span></div>
    <div class="oitem"><span class="obig ic"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg></span><span class="otxt"><b>Free delivery</b>On orders of 600 EGP or more.</span></div>
  </div>
</section>"""


BADGES = """<!-- ============ TRUST BADGES ============ -->
<section class="badges" aria-label="Why Zoser">
  <div class="wrap bgrid">
    <div class="badge"><span class="bart"><svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="#FFF1E2" stroke="none"/><path d="M40 22h16M43 22v18L28 66a6 6 0 005 9h30a6 6 0 005-9L53 40V22"/><path d="M33 58h30" opacity=".5"/><circle cx="44" cy="64" r="2.5" fill="currentColor"/><circle cx="53" cy="68" r="1.8" fill="currentColor"/><circle cx="70" cy="30" r="11" fill="#fff"/><path d="M65.5 30l3 3 6-6"/></svg></span>
      <h3>Quality checked</h3><p>Every product is checked for quality and safety.</p></div>
    <div class="badge"><span class="bart"><svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="#FFF1E2" stroke="none"/><path d="M28 18h28l12 12v40H28z" fill="#fff"/><path d="M56 18v12h12M36 36h22M36 44h22M36 52h12"/><circle cx="60" cy="64" r="9" fill="#fff"/><path d="M55 71l-3 10 8-4 8 4-3-10"/><path d="M57 64l2 2 4-4"/></svg></span>
      <h3>Officially registered</h3><p>Our products carry their registration numbers on the pack.</p></div>
    <div class="badge"><span class="bart"><svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="#FFF1E2" stroke="none"/><path d="M30 28h36v46H30z" fill="#fff"/><path d="M30 38h36"/><path d="M37 48h3M44 48h15M37 56h3M44 56h15M37 64h3M44 64h10"/><path d="M40 20h16v8H40z" fill="#fff"/></svg></span>
      <h3>Clear doses</h3><p>The dose and the ingredients are printed on every pack.</p></div>
    <div class="badge"><span class="bart"><svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="#FFF1E2" stroke="none"/><circle cx="42" cy="34" r="9" fill="#fff"/><path d="M24 76v-8a18 18 0 0136 0v8" fill="#fff"/><path d="M36 52l6 8 6-8"/><path d="M42 60v16"/><rect x="58" y="22" width="22" height="16" rx="5" fill="#fff"/><path d="M63 38l-2 6 7-6M64 30h10M69 25v10"/></svg></span>
      <h3>Cash on delivery</h3><p>Pay the courier in cash when your order arrives.</p></div>
  </div>
</section>"""


def build_home():
    s = (SRC / "home.html").read_text()
    s = s.replace("{{HEAD}}", head("Zoser Pharma · Dietary supplements for every stage",
                                   "Dietary supplements for kids and adults, made in Egypt. Clear doses, printed on every pack."))
    s = s.replace("{{TOPBAR}}", topbar(home=True))
    s = s.replace("{{MNAV}}", mnav())
    s = s.replace("{{GRID}}", "\n".join(card(k) for k in HOME_ORDER))
    s = s.replace("{{FOOTER}}", footer() + "\n</body>\n</html>")
    s = s.replace("{{STORIES}}", OFFERS + "\n\n" + build_stories(HOME_STAGES, more=True))
    s = s.replace("{{BADGES}}", BADGES)
    s = s.replace("{{NEXT}}", next_step("Next step", "Ready when you are.",
                  "Pick a product, add it to the cart and pay cash when it arrives. Two or more products get a discount.",
                  ("Shop all products", f"{B}/products/"), ("Find your need first", f"{B}/needs/")))
    s = s.replace("{{CATS}}", cat_tiles())
    return s


def build_listing():
    grid = "\n".join(card(k) for k in ALL_ORDER)
    body = f"""<section class="phead wash">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("All products", None)])}
    <div class="head">
      <div>
        <div class="eyebrow">Our products</div>
        <h1 class="ph1">Every product, <em>one shelf.</em></h1>
        <p class="lead">Kids and adults, with the dose, the size and the price beside each pack. Tap a pack to read the ingredients and how to use it.</p>
      </div>
{filters()}
    </div>
  </div>
</section>
<section class="sec tight">
  <div class="wrap">
    <div class="grid">
{grid}
    </div>
  </div>
</section>
{OFFERS}
{trust_strip()}
{next_step("Not sure yet?", "Start from what you need.", "Pick what you want to support, like a good appetite or a restful night, and see the product made for it.", ("Find your need", f"{B}/needs/"), ("Contact us", f"{B}/contact/"))}"""
    return page("All products · Zoser Pharma", "Every Zoser Pharma supplement for kids and adults, with doses and prices.", body)


def build_category(cat):
    c = CATS[cat]
    other = "adults" if cat == "kids" else "kids"
    keys = [k for k in ALL_ORDER if in_cat(k, cat)]
    packs = "".join(f'<img src="{B}/img/{BY[k]["pk"]}" alt="">' for k in keys[:3])
    grid = "\n".join(card(k, tag=False) for k in keys)
    body = f"""<section class="phead cathead {cat}">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("All products", B + "/products/"), (c["label"], None)])}
    <div class="catrow">
      <div>
        <div class="eyebrow">{c["title"]}</div>
        <h1 class="ph1">{c["h"]}</h1>
        <p class="lead">{c["lead"]}</p>
      </div>
      <div class="catpacks" aria-hidden="true">{packs}</div>
    </div>
  </div>
</section>
<section class="sec tight">
  <div class="wrap">
    <div class="grid">
{grid}
    </div>
    <p class="othercat">Looking for the {"adults'" if other == "adults" else "kids'"} shelf? <a class="tlink" href="{B}/{other}/">Shop {CATS[other]["label"].lower()} products</a></p>
  </div>
</section>
{OFFERS}
{trust_strip()}"""
    return page(f'{c["label"]} · Zoser Pharma', c["lead"], body)


def acc(title, inner, open_=False):
    o = " open" if open_ else ""
    return f"""        <details class="acc"{o}>
          <summary>{title}<span class="pm" aria-hidden="true"></span></summary>
          <div class="accb">{inner}</div>
        </details>"""


def build_product(key):
    p = BY[key]
    imgs = [(f"{B}/img/{f}", alt) for f, alt in p["gallery"]]
    main = f'<div class="gmain pics"><img id="gimg" src="{imgs[0][0]}" alt="{e(imgs[0][1])}"></div>'
    thumbs = "".join(
        f'<button type="button" class="gth{" on" if i == 0 else ""}" data-src="{src}" data-alt="{e(alt)}" aria-label="Show image {i + 1}"><img src="{src}" alt="" loading="lazy"></button>'
        for i, (src, alt) in enumerate(imgs))
    facts = "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in p["facts"])
    if p.get("variants"):
        opts = "".join(
            f'<button type="button" class="vopt{" on" if i == 0 else ""}" data-id="{vid}" data-price="{price}" aria-pressed="{"true" if i == 0 else "false"}">{e(lbl)}<small>{price} EGP</small></button>'
            for i, (lbl, price, vid) in enumerate(p["variants"]))
        variants = f'<div class="vlabel">Size</div><div class="vopts" role="group" aria-label="Size">{opts}</div>'
    else:
        variants = ""
    ben = "<ul class=\"blist\">" + "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in p["benefits"]) + "</ul>"
    ing = "<ul class=\"ilist\">" + "".join(
        f"<li><b>{e(a)}</b>{(' <span>' + e(b) + '</span>') if b else ''}</li>" for a, b in p["ingredients"]) + "</ul>"
    use = "<ul class=\"ulist\">" + "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in p["use"]) + "</ul>"
    use += '<p class="caution">A dietary supplement, not a medicine. Do not take more than the dose on the pack. Ask your doctor or pharmacist if you are pregnant, breastfeeding or taking other medicines.</p>'
    deliv = (f"<p>We deliver to every governorate. Delivery is 75 to 120 EGP depending on where you live, and free on orders from {FREE_FROM} EGP. "
             "You pay the courier in cash when the order arrives.</p>"
             f'<p>Questions about the dose? Call us on <a href="tel:{PHONE_TEL}">{PHONE}</a> before you order.</p>')
    clabel = cat_label(key)
    cat_url = f"{B}/{p['cat']}/" if len(cats_of(key)) == 1 else f"{B}/products/"
    same = [k for k in ALL_ORDER if k != key and BY[k]["cat"] == p["cat"]]
    rest = [k for k in ALL_ORDER if k != key and BY[k]["cat"] != p["cat"]]
    related = (same + rest)[:4]
    rel = "\n".join(card(k) for k in related)
    body = f"""<section class="pdp">
  <div class="wrap">
    {crumbs([("Home", B + "/"), (clabel, cat_url), (p["name"], None)])}
    <div class="pgrid">
      <div class="gallery">
        {main}
        <div class="gthumbs">{thumbs}</div>
      </div>
      <div class="pinfo">
        <a class="pcat" href="{cat_url}">{clabel}</a>
        <h1>{e(p["name"])}</h1>
        <p class="psub">{e(p["sub"])}</p>
        <div class="pprice"><span id="pprice">{p["price"]}</span><i>EGP</i></div>
        <p class="pdesc">{e(p["desc"])}</p>
        <ul class="pfacts">{facts}</ul>
        {variants}
        <div class="buy">
          <div class="qty" role="group" aria-label="Quantity">
            <button type="button" class="qminus" aria-label="One less">−</button>
            <input type="number" id="qty" value="1" min="1" max="20" inputmode="numeric" aria-label="Quantity">
            <button type="button" class="qplus" aria-label="One more">+</button>
          </div>
          <button type="button" class="btn addbig" id="addbig" data-id="{key}">Add to cart</button>
        </div>
        <ul class="ptrust">
          <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>Delivery to all governorates, free from {FREE_FROM} EGP</li>
          <li class="poffer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>10% off any 2 products, 15% off any 3</li>
          <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/></svg>Cash on delivery</li>
          <li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 4v6c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7z"/><path d="M9.5 12l1.8 1.8L15 10"/></svg>Genuine Zoser Pharma product</li>
        </ul>
        <div class="accs">
{acc("Benefits", ben, True)}
{acc("Ingredients", ing)}
{acc("How to use", use)}
{acc("Delivery and payment", deliv)}
        </div>
      </div>
    </div>
  </div>
</section>
<section class="sec wash">
  <div class="wrap">
    <div class="eyebrow">You may also like</div>
    <h2>More from the shelf.</h2>
    <div class="grid rel">
{rel}
    </div>
  </div>
</section>
<div class="stickybuy" id="stickybuy" aria-hidden="true">
  <div><b>{e(p["name"])}</b><span><span id="sprice">{p["price"]}</span> EGP</span></div>
  <button type="button" class="btn" id="stickyadd" tabindex="-1">Add to cart</button>
</div>"""
    return page(f'{p["name"]} · Zoser Pharma', p["desc"], body, cls="has-sticky")


def build_needs():
    body = f"""<section class="phead wash">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("Your needs", None)])}
    <div class="eyebrow">Your needs</div>
    <h1 class="ph1">Find the right support, <em>for every day.</em></h1>
    <p class="lead">Seven everyday needs, from a good appetite to rested eyes after a long screen day. Pick yours, read how the product helps, then go straight to it.</p>
  </div>
</section>
{build_stories(header=False)}
{OFFERS}
{next_step("Next step", "Found your need?", "Add the product to your cart. Two products get 10% off, three get 15% off.", ("Shop all products", f"{B}/products/"), ("Contact us", f"{B}/contact/"))}"""
    return page("Your needs · Zoser Pharma", "Find the Zoser Pharma product for your need: appetite, sleep, iron, eyes, skin and immunity.", body)


def build_about():
    ic = {
        "eye": '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 10C13 10 5 18.5 2 24c3 5.5 11 14 22 14s19-8.5 22-14c-3-5.5-11-14-22-14zm0 23a9 9 0 110-18 9 9 0 010 18z"/><circle cx="24" cy="24" r="5.5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="21.5" cy="21.5" r="1.8" fill="currentColor"/></svg>',
        "target": '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="17"/><path d="M24 4v9M24 35v9M4 24h9M35 24h9"/></svg>',
        "diamond": '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M14 14h20l8 9-18 19L6 23zm-3.5 9h8.2l4 13.3zm11.2 0h4.6L24 34.5zm7.6 0h8.2l-12.2 13.3zM11 20l4-4.5L17.6 20zm9.5 0L24 15.7 27.5 20zm9.9 0 2.6-4.5 4 4.5z"/><path d="M24 3v5M12 6l2.5 4M36 6l-2.5 4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
        "people": '<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><circle cx="24" cy="13" r="6.5"/><circle cx="11" cy="17" r="5"/><circle cx="37" cy="17" r="5"/><path d="M14 40v-8a10 10 0 0120 0v8z"/><path d="M3 38v-6a8 8 0 0110.5-7.6A13 13 0 0011 32v6zM45 38v-6a8 8 0 00-10.5-7.6A13 13 0 0137 32v6z"/></svg>',
        "bullseye": '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><circle cx="22" cy="26" r="17"/><circle cx="22" cy="26" r="10"/><circle cx="22" cy="26" r="3.5" fill="currentColor"/><path d="M22 26L40 8M34 6v8h8"/></svg>',
    }
    values = [
        ("Responsibility", "We own our work and its effect on patients.", '<path d="M12 3l8 3.5v5.5c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.5V6.5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
        ("Integrity", "We do what we say, even when no one checks.", '<path d="M12 4v16M5 20h14M5 8h14M5 8l-3 6a3 3 0 006 0zM19 8l-3 6a3 3 0 006 0z"/>'),
        ("Achievement", "We set clear goals and deliver on them.", '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4a3 3 0 003 4M16 6h4a3 3 0 01-3 4M12 13v4M8 20h8M9.5 17h5"/>'),
        ("Courage", "We try new things and take hard decisions.", '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z"/>'),
        ("Respect", "We listen to patients, partners and each other.", '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.6 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>'),
        ("Transparency", "We share what we know, openly and clearly.", '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.2 3.5 5 3.5 8s-1 5.8-3.5 8c-2.5-2.2-3.5-5-3.5-8s1-5.8 3.5-8z"/>'),
    ]
    vals = "".join(
        f'<li class="vchip"><span class="vic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{svg}</svg></span><b>{n}</b><span>{d}</span></li>'
        for n, d, svg in values)
    body = f"""<section class="abhero">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("About Zoser", None)])}
    <div class="eyebrow">About ZOSER Pharma</div>
    <h1 class="abquote">“Patients are the center of <em>everything</em> we do.”</h1>
    <p class="lead">This is the core of our business and services.</p>
    <nav class="abjump" aria-label="On this page">
      <a href="#who">Who we are</a><a href="#vision">Vision and mission</a><a href="#values">Our values</a><a href="#strategy">Our strategy</a>
    </nav>
  </div>
</section>

<section class="sec" id="who">
  <div class="wrap abwho">
    <div class="abwhotxt">
      <span class="abic">{ic["people"]}</span>
      <div class="eyebrow">About ZOSER Pharma</div>
      <h2>One of the fastest growing pharmaceutical companies in Egypt.</h2>
      <p>ZOSER Pharma for Pharmaceutical Industries is recognized as one of the fastest growing pharmaceutical companies in the Egyptian market. We combine two business models built for the Egyptian market, and we provide essential products that help patients live a better life.</p>
    </div>
    <div class="abmodels">
      <div class="abmodel"><span class="abn">01</span><b>Toll manufacturing</b><p>Pharmaceutical products made under contract, for the Egyptian market.</p></div>
      <div class="abmodel"><span class="abn">02</span><b>Importation</b><p>Finished pharmaceuticals, medical devices, medical nutrition and food supplements.</p></div>
    </div>
  </div>
</section>

<section class="sec wash" id="vision">
  <div class="wrap vmgrid">
    <article class="vmcard vision">
      <span class="abic">{ic["eye"]}</span>
      <div class="vmk">Our vision</div>
      <p>To be a promising company that provides effective, high quality pharmaceutical products and services, on a scientific and ethical basis.</p>
    </article>
    <article class="vmcard mission">
      <span class="abic">{ic["target"]}</span>
      <div class="vmk">Our mission</div>
      <p>To become one of the most valued partners for healthcare professionals, employees and patients, by continuously developing and manufacturing a wide range of pharmaceutical products for a better quality of life.</p>
    </article>
  </div>
</section>

<section class="precious" aria-label="Human life is precious">
  <svg class="pulse" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60h420l30-40 40 80 34-60 22 20h654" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <div class="wrap"><p class="pbig">Human life <em>is precious.</em></p><p class="psmall">Every product we make or import starts from that idea.</p></div>
</section>

<section class="sec" id="values">
  <div class="wrap">
    <div class="valhead">
      <div>
        <span class="abic">{ic["diamond"]}</span>
        <div class="eyebrow">Our values</div>
        <h2>The mindset behind how we think and act.</h2>
        <p class="lead">Our values are the essence of what ties us together, today and tomorrow.</p>
      </div>
      <blockquote class="valquote">At ZOSER Pharma, we do business on the basis of common values. These values guide how we deal with customers and business partners every day, and how we work together as a team.</blockquote>
    </div>
    <ul class="vgrid">{vals}</ul>
  </div>
</section>

<section class="sec wash" id="strategy">
  <div class="wrap">
    <span class="abic">{ic["bullseye"]}</span>
    <div class="eyebrow">Company strategy</div>
    <h2>Aimed at success, <em>fair to everyone involved.</em></h2>
    <ol class="stratrow">
      <li><span class="abn">01</span><b>Balanced</b><p>Our strategy aims for success, and it equally respects the interests of our employees, customers, providers of capital and society.</p></li>
      <li><span class="abn">02</span><b>Clear direction</b><p>Our values and strategy give our employees clear direction in their daily work.</p></li>
      <li><span class="abn">03</span><b>A better life</b><p>We aim to make great things happen, and to help patients, customers, partners and our communities live a better life.</p></li>
    </ol>
  </div>
</section>
{next_step("Next step", "See what we make.", "Supplements for kids and adults, with the dose printed on every pack.", ("Shop all products", f"{B}/products/"), ("Find your need", f"{B}/needs/"))}"""
    return page("About Zoser · Zoser Pharma", "ZOSER Pharma: our vision, mission, values and strategy. Patients are the center of everything we do.", body, cls="aboutpg")


def build_contact():
    body = f"""<section class="phead wash">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("Contact", None)])}
    <div class="eyebrow">Contact</div>
    <h1 class="ph1">Ask before you order. <em>We answer.</em></h1>
    <p class="lead">A question about a dose, an order or a delivery? Call, email or send us a message, and we get back to you.</p>
  </div>
</section>
<section class="sec">
  <div class="wrap contact">
    <div class="ccards">
      <div class="ccard"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg></div>
        <h5>Phone</h5><p>Questions about a dose or an order.</p><a href="tel:{PHONE_TEL}">{PHONE}</a><a href="tel:{MOBILE_TEL}">{MOBILE}</a></div>
      <div class="ccard"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></div>
        <h5>General enquiries</h5><p>Orders, delivery, distribution and partnerships.</p><a href="mailto:{EMAIL}">{EMAIL}</a></div>
      <div class="ccard"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 4v6c0 4-3 6.5-7 8-4-1.5-7-4-7-8V7z"/><path d="M12 8v5M12 16h.01"/></svg></div>
        <h5>Product questions</h5><p>A question about a product, or to report a side effect.</p><a href="mailto:{PRODUCT_EMAIL}">{PRODUCT_EMAIL}</a></div>
      <div class="ccard"><div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></div>
        <h5>Head office</h5><p>{ADDRESS}, Egypt</p></div>
    </div>
    <form class="cform" id="cform" action="mailto:{EMAIL}" method="post" enctype="text/plain">
      <h3>Send us a message</h3>
      <div class="frow"><label>Your name<input name="name" required autocomplete="name"></label>
      <label>Phone<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label></div>
      <label>Subject<select name="subject"><option>A question about a product</option><option>An order or a delivery</option><option>Something else</option></select></label>
      <label>Message<textarea name="message" rows="5" required></textarea></label>
      <button class="btn" type="submit">Send message</button>
      <p class="fhint">This opens your email app with the message ready to send.</p>
    </form>
  </div>
</section>
{next_step("Next step", "Know what you need?", "Order online and pay cash on delivery, or call us first with any question.", ("Shop all products", f"{B}/products/"), ("Find your need", f"{B}/needs/"))}"""
    return page("Contact · Zoser Pharma", "Call, email or message Zoser Pharma.", body)


def build_checkout():
    opts = []
    for label, fee, govs in ZONES:
        opts.append(f'<optgroup label="{e(label)}">' +
                    "".join(f'<option value="{e(g)}" data-fee="{fee}">{e(g)}</option>' for g in govs) + "</optgroup>")
    body = f"""<section class="phead wash slim">
  <div class="wrap">
    {crumbs([("Home", B + "/"), ("Checkout", None)])}
    <h1 class="ph1">Checkout</h1>
  </div>
</section>
<section class="sec tight">
  <div class="wrap co">
    <form class="coform" id="coform" novalidate>
      <h3>Delivery details</h3>
      <div class="frow"><label>Full name<input name="name" required autocomplete="name"></label>
      <label>Phone<input name="phone" type="tel" required autocomplete="tel" inputmode="tel" pattern="[0-9+ ]{{10,15}}"></label></div>
      <label>Governorate<select name="gov" id="gov" required><option value="">Choose your governorate</option>{"".join(opts)}</select></label>
      <label>Address<input name="address" required autocomplete="street-address" placeholder="Street, building, floor, apartment"></label>
      <label>Notes for the courier (optional)<textarea name="notes" rows="3"></textarea></label>
      <h3>Payment</h3>
      <div class="paybox"><span class="radio on"></span><div><b>Cash on delivery</b><small>Pay the courier in cash when the order arrives.</small></div></div>
      <button class="btn cobtn" type="submit">Place order</button>
      <p class="fhint err" id="coerr" hidden role="alert"></p>
    </form>
    <aside class="cosum">
      <h3>Your order</h3>
      <div id="colist"></div>
      <div class="drow"><span>Subtotal</span><b id="cosub">0 EGP</b></div>
      <div class="drow disc" id="codiscrow" hidden><span id="codisclbl">Discount</span><b id="codisc">0 EGP</b></div>
      <div class="drow" id="codelrow" hidden><span id="codellbl">Delivery</span><b id="codel"></b></div>
      <p class="dpick" id="codelhint">Choose your governorate to see the delivery cost.</p>
      <div class="drow total"><span>Total</span><b id="cotot">0 EGP</b></div>
      <p class="dnote">10% off any 2 products, 15% off any 3. Free delivery on orders from {FREE_FROM} EGP.</p>
    </aside>
    <div class="codone" id="codone" hidden>
      <div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h2>Thank you. Your order is in.</h2>
      <p>We call you to confirm before we ship.</p>
      <a class="btn" href="{B}/products/">Back to the shop</a>
    </div>
  </div>
</section>"""
    return page("Checkout · Zoser Pharma", "Checkout", body, cls="checkout")


def catalog_js():
    items = {}
    for p in PRODUCTS:
        base = dict(name=p["name"], sub=p["sub"], price=p["price"], img=f'{B}/img/{p["pk"]}', url=purl(p["key"]))
        items[p["key"]] = base
        for lbl, price, vid in p.get("variants", []):
            if vid != p["key"]:
                items[vid] = dict(base, price=price, sub=f'{p["sub"].split(" · ")[0]} · {lbl}')
    return "window.ZP=" + json.dumps(dict(items=items, freeFrom=FREE_FROM, search=search_index()), ensure_ascii=False) + ";\n"


# Arabic names and everyday words people may type, per product.
SEARCH_AR = {
    "liprone": "ليبرون حديد انيميا فقر دم نقط اطفال",
    "kids-appetite": "كيدز ابيتيت فاتح شهية شهيه اكل نمو اطفال شراب",
    "kids-daily-vit-sleep": "كيدز ديلي فيت سليب نوم اطفال ميلاتونين شراب",
    "melatonin": "ميلاتونين نوم ارق نقط كبار",
    "eye-daily-vit": "اي ديلي فيت عين عيون نظر شاشة كبسولات",
    "double-care": "دبل كير جل بشرة جلد احمرار حروق خدوش",
    "selenium-daily-vit": "سيلينيوم ديلي فيت مناعة فيتامينات اقراص",
}
NEED_OF = {k: lbl for k, _img, lbl, *_ in STORIES}


def search_index():
    out = []
    for p in PRODUCTS:
        words = [p["sub"], p["desc"], cat_label(p["key"]), NEED_OF.get(p["key"], ""), SEARCH_AR.get(p["key"], "")]
        words += [t for t, _ in p.get("benefits", [])] + [t for t, _ in p.get("ingredients", [])]
        out.append(dict(t=p["name"], s=f'{cat_label(p["key"])} · {p["sub"]}', u=purl(p["key"]), i=f'{B}/img/{p["pk"]}', k=" ".join(words), g="Products"))
    pages = [
        ("All products", "Every product on one shelf", "/products/", "shop store catalog منتجات كل المنتجات"),
        ("Kids", "Products for children", "/kids/", "children child baby اطفال طفل"),
        ("Adults", "Products for adults", "/adults/", "adult men women كبار"),
        ("Your needs", "Appetite, sleep, iron, eyes, skin, immunity", "/needs/", "need help sleep appetite iron eyes skin immunity احتياج"),
        ("About Zoser", "Vision, mission, values and strategy", "/about/", "about company vision mission values strategy من نحن الشركة رؤية"),
        ("Contact", "Phone, email and address", "/contact/", "contact phone call email address whatsapp تواصل اتصل رقم"),
        ("Cart and checkout", "Cash on delivery, all governorates", "/checkout/", "checkout cart order delivery shipping دفع طلب شحن توصيل"),
    ]
    for t, sub, u, k in pages:
        out.append(dict(t=t, s=sub, u=B + u, k=k, g="Pages"))
    return out


def write(rel, text):
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def main():
    write("index.html", build_home())
    write("products/index.html", build_listing())
    for cat in CATS:
        write(f"{cat}/index.html", build_category(cat))
    for p in PRODUCTS:
        write(f'products/{p["key"]}/index.html', build_product(p["key"]))
    write("about/index.html", build_about())
    write("needs/index.html", build_needs())
    write("contact/index.html", build_contact())
    write("checkout/index.html", build_checkout())
    write("catalog.js", catalog_js())
    print("built", OUT)


if __name__ == "__main__":
    main()
