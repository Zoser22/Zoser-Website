import { Checkout } from "@/components/store/checkout/Checkout";
export const metadata = { title: "Checkout" };
export default function Page() {
  return (
    <div className="container ck">
      <p className="eyebrow">
        <span />
        Secure checkout
      </p>
      <h1>Checkout</h1>
      <Checkout />
    </div>
  );
}
