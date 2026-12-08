import { label, price, products } from "@/lib/catalog";

const heroBoxes = [
  ["liprone-drops-30ml", "liprone"],
  ["kids-appetite-syrup-125-ml", "kids"],
  ["melatonin-1", "melatonin"],
  ["double-care-skin-gel-50gm-1", "double"],
  ["eye-daily-vit-30-capsules", "eye"],
  ["kids-daily-vit-sleep", "kidssleep"],
  ["selenium-daily-vit-30-tab", "selenium"],
] as const;

const HERO_BLURBS: Record<string, string> = {
  "liprone-drops-30ml":
    "A 30 ml liquid liposomal iron supplement with vitamins C, B12 and folic acid to support healthy blood formation.",
  "kids-appetite-syrup-125-ml":
    "An orange-flavoured nutritional syrup with L-lysine, B vitamins, iron, zinc and omega-3 to support appetite and growth.",
  "melatonin-1":
    "Fast-absorbing 2 mg/ml orange-flavoured melatonin oral drops to support natural sleep and circadian rhythm.",
  "double-care-skin-gel-50gm-1":
    "A soothing 50 g topical gel with aloe vera, panthenol and tea tree oil to calm redness and hydrate skin.",
  "eye-daily-vit-30-capsules":
    "A 2-in-1 eye health formula with lutein, zeaxanthin, vitamins and antioxidants to protect against screen strain.",
  "kids-daily-vit-sleep":
    "Gentle 60 ml orange-flavoured melatonin syrup (1 mg) formulated to support restful sleep for kids aged 4+.",
  "selenium-daily-vit-30-tab":
    "Daily antioxidant formula combining 200 mcg selenium with vitamins A, C, E and zinc to support immune health.",
};

export const heroItems = heroBoxes.map(([slug, box]) => {
  const product = products.find((p) => p.slug === slug)!;
  const { title, pack, range } = label(product);
  const blurb = HERO_BLURBS[slug] ?? "";
  const ar = label(product, true);
  const text = String(product.description ?? "").replace(/\s+/g, " ").trim();
  return {
    slug,
    box,
    title,
    pack,
    range,
    price: price(product),
    blurb,
    titleAr: ar.title,
    packAr: ar.pack,
    blurbAr: text.length > 150 ? text.slice(0, text.lastIndexOf(" ", 150)) + "…" : text,
  };
});
