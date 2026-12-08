import { boxPhoto } from "@/lib/product-assets";

/** The real carton that goes into the bag: proportions (height-relative), body colour and which faces have a photo. */
export type BoxDef = {
  folder: string;
  w: number;
  h: number;
  d: number;
  color: string;
  faces: string[];
  sprite?: string;
};

/** Asks the bag overlay to play the add-to-bag animation, then runs `commit` when the product lands. */
export type BagDetail = {
  image: string;
  box: BoxDef | null;
  from: { left: number; top: number; width: number; height: number } | null;
  commit: () => void;
};

const BOX: Record<string, string> = {
  "melatonin-1": "melatonin",
  "liprone-drops-30ml": "liprone",
  "kids-appetite-syrup-125-ml": "kids",
  "double-care-skin-gel-50gm": "double",
  "eye-daily-vit-30-capsules": "eye",
  "kids-daily-vit-sleep": "kidssleep",
  "selenium-daily-vit-30-tab": "selenium",
};

// Same cartons as the product photos in /public/assets/products/<folder>/box
const DEFS: Record<string, BoxDef> = {
  liprone: { folder: "liprone", w: 0.744, h: 1, d: 0.4, color: "#4a1a1d", faces: ["front", "back", "left", "right", "top"] },
  "kids-appetite": { folder: "kids-appetite", w: 0.418, h: 1, d: 0.418, color: "#efe9df", faces: ["front", "back", "left", "right"] },
  melatonin: { folder: "melatonin", w: 0.715, h: 1, d: 0.393, color: "#14224a", faces: ["front", "back", "left", "right"] },
  "eye-daily-vit": { folder: "eye-daily-vit", w: 1.2, h: 0.79, d: 0.5, color: "#a9b2b5", faces: ["front", "back", "top", "bottom"] },
  "kids-daily-vit-sleep": { folder: "kids-daily-vit-sleep", w: 0.5, h: 1, d: 0.42, color: "#e9e5dc", faces: ["front", "back", "left", "right"] },
  "selenium-daily-vit": { folder: "selenium-daily-vit", w: 1.56, h: 1, d: 0.04, color: "#ffffff", faces: [], sprite: "/assets/products/selenium-daily-vit/box/hero.png" },
  "double-care": { folder: "double-care", w: 1.32, h: 0.376, d: 0.36, color: "#dfe8e0", faces: ["front", "back", "top", "bottom"] },
};

/** The straight-on packshot of the box when we have one, otherwise the given photo. */
export function boxImage(slug: string, fallback: string) {
  const k = BOX[slug] ?? BOX[slug.replace(/-1$/, "")] ?? BOX[slug + "-1"];
  return k ? boxPhoto(k) : fallback;
}

/** The 3D carton for a box packshot path (".../products/<folder>/box/front.jpg"), if we know that product. */
function boxFor(image: string): BoxDef | null {
  const m = /\/assets\/products\/([^/]+)\/box\//.exec(image);
  return m ? (DEFS[m[1]] ?? null) : null;
}

export function flyToBag(source: Element | null, image: string, commit: () => void) {
  const r = source?.getBoundingClientRect();
  const detail: BagDetail = {
    image,
    box: boxFor(image),
    from: r && r.width ? { left: r.left, top: r.top, width: r.width, height: r.height } : null,
    commit,
  };
  window.dispatchEvent(new CustomEvent<BagDetail>("zoser:bag", { detail }));
}
