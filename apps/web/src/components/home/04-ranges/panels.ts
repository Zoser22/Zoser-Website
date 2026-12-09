import { featured, label, products } from "@/lib/catalog";

const pick = (slug: string) => products.find((p) => p.slug === slug)!;
const adult = pick("melatonin-1");
const kid = pick("kids-appetite-syrup-125-ml");

export const splitPanels = [
  {
    slug: "adult-vitamins",
    eyebrow: "Adult range",
    title: "For every day, for every adult.",
    text: "Sleep, eye care and skin care, made for adults.",
    link: "Explore adult products",
    background: adult.gallery[0].path,
    pack: "/assets/products/melatonin/box/front.jpg",
    product: label(adult).title,
    productHref: "/products/" + adult.slug + "/",
    price: "",
  },
  {
    slug: "kids-vitamins",
    eyebrow: "Kids’ range",
    title: "Little ones, big growth.",
    text: "Appetite, sleep and daily support, with flavours children accept.",
    link: "Explore kids’ products",
    background: featured[1].gallery[0].path,
    pack: "/assets/products/kids-appetite/box/front.jpg",
    product: label(kid).title,
    productHref: "/products/" + kid.slug + "/",
    price: "",
  },
];
