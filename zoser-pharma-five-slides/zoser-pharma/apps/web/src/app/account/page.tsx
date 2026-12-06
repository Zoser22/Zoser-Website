import { AccountPanel } from "@/components/AccountPanel";
export const metadata = { title: "My account" };
export default function Page() {
  return (
    <div className="container ck">
      <AccountPanel />
    </div>
  );
}
