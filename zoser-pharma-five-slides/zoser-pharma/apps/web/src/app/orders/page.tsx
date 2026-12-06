import { OrdersList } from "@/components/OrdersList";
export const metadata = { title: "My orders" };
export default function Page() {
  return (
    <div className="container ck">
      <p className="eyebrow">
        <span />
        My account
      </p>
      <h1>My orders</h1>
      <OrdersList />
    </div>
  );
}
