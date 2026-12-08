import { AccountPanel } from "@/components/account/AccountPanel";
export const metadata = { title: "My account" };
export default function Page() {
  return (
    <div className="container ck">
      <AccountPanel />
    </div>
  );
}
