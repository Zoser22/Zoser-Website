// Store settings — edit this file to change delivery, promo codes and regions.

/** Flat delivery fee in EGP. */
export const DELIVERY_FEE = 65;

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

export const REGIONS = [
  "Cairo", "Giza", "Alexandria", "Qalyubia", "Sharqia", "Dakahlia",
  "Gharbia", "Monufia", "Beheira", "Kafr El Sheikh", "Damietta",
  "Port Said", "Ismailia", "Suez", "North Sinai", "South Sinai", "Fayoum",
  "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan",
  "Red Sea", "New Valley", "Matrouh",
];

export function money(amount: number) {
  return (
    (Math.round(amount * 100) / 100).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    }) + " EGP"
  );
}
