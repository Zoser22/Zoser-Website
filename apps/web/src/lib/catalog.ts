import liproneListings from "./content/products/liprone/listings.json";
import melatoninListings from "./content/products/melatonin/listings.json";
import kidsListings from "./content/products/kids-appetite/listings.json";
import kidssleepListings from "./content/products/kids-daily-vit-sleep/listings.json";
import eyeListings from "./content/products/eye-daily-vit/listings.json";
import doubleListings from "./content/products/double-care/listings.json";
import seleniumListings from "./content/products/selenium-daily-vit/listings.json";
import catalog from "./content/products/index.json";
import { VARIANT_BY_SLUG } from "./product-details";

const listings = [
  ...liproneListings,
  ...melatoninListings,
  ...kidsListings,
  ...kidssleepListings,
  ...eyeListings,
  ...doubleListings,
  ...seleniumListings,
];
export const products = catalog.order.map(
  (slug) => listings.find((item) => item.slug === slug)!,
);
export type Product = (typeof products)[number];
export const categories = {
  "adult-vitamins": "Adult range",
  "kids-vitamins": "Kids’ range",
} as const;
export type Category = keyof typeof categories;
export const offerSlug = "double-care-skin-gel-50gm-1";
export const offerPath = "/products/" + offerSlug + "/";
const names: Record<string, [string, string]> = {
  "MELATONIN DROPS 2MG / 1 ML": ["Melatonin Drops", "30 ml"],
  "LIPRONE DROPS 30ml": ["Liprone", "30 ml"],
  "DOUBLE CARE SKIN GEL 50GM": ["Double Care Skin Gel", "50 g"],
  "SELENIUM DAILY VIT 30 TAB": ["Selenium Daily Vit", "30 tablets"],
  "EYE DAILY VIT 30 CAPSULES": ["Eye Daily Vit", "30 capsules"],
  "KIDS APPETITE syrup 125 ML": ["Kids Appetite Syrup", "125 ml"],
  "Kids Daily-Vit Sleep": ["Kids Daily-Vit Sleep", "60 ml"],
};
const namesAr: Record<string, [string, string]> = {
  "MELATONIN DROPS 2MG / 1 ML": ["نقط ميلاتونين (Melatonin Drops) – لدعم النوم الطبيعي", "30 مل"],
  "LIPRONE DROPS 30ml": ["ليبرون (Liprone) – حديد ليبوزومال للأطفال", "30 مل"],
  "DOUBLE CARE SKIN GEL 50GM": ["دوبل كير جل (Double Care Gel) – جل ملطف ومرطب للجلد", "50 جرام"],
  "SELENIUM DAILY VIT 30 TAB": ["أقراص سيلينيوم ديلي فيت (Selenium Daily Vit) – لدعم المناعة ومضاد للأكسدة", "30 قرص (30 Tablets)"],
  "EYE DAILY VIT 30 CAPSULES": ["كبسولات آي ديلي فيت (Eye Daily Vit) – لدعم صحة العين والحماية من إجهاد الشاشات", "30 كبسولة (30 Capsules)"],
  "KIDS APPETITE syrup 125 ML": ["شراب كيدز أبيتيت (Kids Appetite Syrup)", "125 مل"],
  "Kids Daily-Vit Sleep": ["شراب كيدز ديلي فيت سليب (Kids Daily Vit Sleep) – لدعم النوم الصحي للأطفال من عمر 4 سنوات", "60 مل"],
};
/** English by default (whole site). Pass ar=true for the product page copy. */
export function label(product: Product, ar = false) {
  const [title, basePack] = (ar ? namesAr : names)[product.name] ?? [product.name, ""];
  const variant = VARIANT_BY_SLUG[product.slug];
  return {
    title,
    pack: variant ? (ar ? variant.sizeLabel : variant.sizeLabelEn) : basePack,
    range: categories[product.categories[0] as Category],
  };
}export function price(product: Product) {
  return product.listedPrice.amount.toLocaleString("en-EG") + " EGP";
}
export const featured = [
  "double-care-skin-gel-50gm-1",
  "kids-appetite-syrup-125-ml",
  "selenium-daily-vit-30-tab",
  "melatonin-1",
  "eye-daily-vit-30-capsules",
].map((slug) => products.find((item) => item.slug === slug)!);
