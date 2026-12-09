// Store settings — edit this file to change delivery, promo codes and regions.

/** Fallback fee, only used if a region is unknown. */
export const DELIVERY_FEE = 75;

export type Promo =
  | { type: "percent"; value: number } // value = percent off the order
  | { type: "fixed"; value: number } // value = EGP off the order
  | { type: "freeship" }; // free delivery

/**
 * Promo codes (UPPERCASE keys). Add a code here and it is applied to the
 * order summary automatically. Examples:
 *   ZOSER10: { type: "percent", value: 10 },
 *   WELCOME50: { type: "fixed", value: 50 },
 *   FREESHIP: { type: "freeship" },
 */
export const PROMOS: Record<string, Promo> = {};

export function getPromo(code: string | null): Promo | undefined {
  if (!code) return undefined;
  return Object.prototype.hasOwnProperty.call(PROMOS, code)
    ? PROMOS[code]
    : undefined;
}

export const OFFER_LABEL = "Buy 2, get 1 free";

/** Shipping fee (EGP) per zone. Edit here to change prices. */
export const SHIPPING_ZONES = {
  greater_cairo: { fee: 75, label: "Cairo & Giza" },
  giza_outskirts: { fee: 80, label: "Giza outskirts" },
  delta: { fee: 100, label: "Delta & Alexandria" },
  upper: { fee: 120, label: "Upper Egypt & far governorates" },
} as const;
export type ShippingZone = keyof typeof SHIPPING_ZONES;

/** Every governorate (plus "Giza outskirts") mapped to a shipping zone. */
export const REGION_ZONES: Record<string, ShippingZone> = {
  Cairo: "greater_cairo",
  Giza: "greater_cairo",
  "Giza outskirts (6th of October, Sheikh Zayed, Hawamdeya, Badrashin…)": "giza_outskirts",
  Alexandria: "delta",
  Qalyubia: "delta",
  Sharqia: "delta",
  Dakahlia: "delta",
  Gharbia: "delta",
  Monufia: "delta",
  Beheira: "delta",
  "Kafr El Sheikh": "delta",
  Damietta: "delta",
  "Port Said": "delta",
  Ismailia: "delta",
  Suez: "delta",
  Fayoum: "upper",
  "Beni Suef": "upper",
  Minya: "upper",
  Asyut: "upper",
  Sohag: "upper",
  Qena: "upper",
  Luxor: "upper",
  Aswan: "upper",
  "Red Sea": "upper",
  "New Valley": "upper",
  Matrouh: "upper",
  "North Sinai": "upper",
  "South Sinai": "upper",
};
export const REGIONS = Object.keys(REGION_ZONES);

export function shippingFor(region: string | null | undefined): number | null {
  if (!region) return null;
  const zone = REGION_ZONES[region];
  return zone ? SHIPPING_ZONES[zone].fee : null;
}
export function money(amount: number) {
  return (
    (Math.round(amount * 100) / 100).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    }) + " EGP"
  );
}
