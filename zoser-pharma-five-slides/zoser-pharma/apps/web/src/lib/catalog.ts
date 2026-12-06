import catalog from "./content/products.json";

export const products = catalog.listings;
export type Product = (typeof products)[number];
export const categories = {
  "adult-vitamins": "Adult range",
  "kids-vitamins": "Kids’ range",
} as const;
export type Category = keyof typeof categories;
export const offerSlug = "double-care-skin-gel-50gm";
export const offerPath = "/products/" + offerSlug + "/";
const names: Record<string, [string, string]> = {
  "MELATONIN DROPS 2MG / 1 ML": ["Melatonin Drops", "2 mg / ml"],
  "LIPRONE DROPS 30ml": ["Liprone Drops", "30 ml"],
  "DOUBLE CARE SKIN GEL 50GM": ["Double Care Skin Gel", "50 g"],
  "SELENIUM DAILY VIT 30 TAB": ["Selenium Daily Vit", "30 tablets"],
  "EYE DAILY VIT 30 CAPSULES": ["Eye Daily Vit", "30 capsules"],
  "KIDS APPETITE syrup 125 ML": ["Kids Appetite Syrup", "125 ml"],
  "Kids Daily-Vit Sleep": ["Kids Daily-Vit Sleep", ""],
};
export function label(product: Product) {
  const [title, pack] = names[product.name] ?? [product.name, ""];
  return { title, pack, range: categories[product.categories[0] as Category] };
}
export function price(product: Product) {
  return product.listedPrice.amount.toLocaleString("en-EG") + " EGP";
}
export const featured = [
  "double-care-skin-gel-50gm",
  "kids-appetite-syrup-125-ml",
  "selenium-daily-vit-30-tab",
  "melatonin-1",
].map((slug) => products.find((item) => item.slug === slug)!);
