import { label } from "@/lib/catalog";
import { OFFER_LABEL, money } from "@/lib/store";
import type { PricedLine, Totals } from "@/lib/cart";
import { Icon } from "./Icons";

export function LinePrice({ line }: { line: PricedLine }) {
  return (
    <div className="pr">
      {line.offer > 0 && <s>{money(line.gross)}</s>}
      {money(line.gross - line.offer)}
    </div>
  );
}
export function OfferLine({ line }: { line: PricedLine }) {
  if (!line.freeUnits) return null;
  return (
    <div className="of">
      <Icon name="tag" size={13} />
      Offer ({OFFER_LABEL}) −{money(line.offer)}
    </div>
  );
}
export function SummaryItems({ totals }: { totals: Totals }) {
  return (
    <>
      {totals.lines.map((line) => (
        <div className="si" key={line.product.slug}>
          <div className="th">
            <img src={line.product.gallery[0].path} alt="" />
            <b>{line.qty}</b>
          </div>
          <div>
            <strong>{label(line.product).title}</strong>
            <OfferLine line={line} />
          </div>
          <LinePrice line={line} />
        </div>
      ))}
    </>
  );
}
export function Breakdown({
  totals,
  promo,
}: {
  totals: Totals;
  promo: string | null;
}) {
  return (
    <>
      <div className="ln">
        <span>Subtotal</span>
        <span>{money(totals.subtotal)}</span>
      </div>
      {totals.offerDiscount > 0 && (
        <div className="ln disc">
          <span>Offer ({OFFER_LABEL})</span>
          <span>−{money(totals.offerDiscount)}</span>
        </div>
      )}
      {totals.promoDiscount > 0 && (
        <div className="ln disc">
          <span>Promo ({promo})</span>
          <span>−{money(totals.promoDiscount)}</span>
        </div>
      )}
      <div className="ln">
        <span>Delivery</span>
        <span>{totals.freeDelivery ? "Free" : money(totals.delivery)}</span>
      </div>
      <div className="ln t">
        <span>Total</span>
        <span>{money(totals.total)}</span>
      </div>
      {totals.saved > 0 && <p className="saved">You saved {money(totals.saved)}</p>}
    </>
  );
}
