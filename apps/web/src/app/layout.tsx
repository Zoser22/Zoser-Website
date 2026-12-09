import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/01-header/Header";
import { Footer } from "@/components/layout/06-footer/Footer";
import { BottomBar } from "@/components/layout/07-bottom-bar/BottomBar";
import { BagFlight } from "@/components/store/cart/BagFlight";
import { CartDrawer } from "@/components/store/cart/CartDrawer";
import { WelcomeLoader } from "@/components/shared/WelcomeLoader";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";
import { LangProvider } from "@/lib/lang";
import "../../../../packages/ui/brand.css";

export const metadata: Metadata = {
  title: {
    default: "ZOSER Pharma | Pharmaceuticals & nutrition",
    template: "%s | ZOSER Pharma",
  },
  description:
    "Explore ZOSER Pharma’s Egyptian pharmaceutical, nutrition and skin care ranges.",
  icons: { icon: "/assets/brand/logos/zoser-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider>
          <AuthProvider>
            <CartProvider>
              <WelcomeLoader />
              <Header />
              <main id="main">{children}</main>
              <Footer />
              <BottomBar />
              <BagFlight />
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}
