import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PillNav } from "@/components/PillNav";
import { Footer } from "@/components/Shell";
import { CartDrawer } from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";
import "../../../../packages/ui/brand.css";

export const metadata: Metadata = {
  title: {
    default: "ZOSER Pharma | Pharmaceuticals & nutrition",
    template: "%s | ZOSER Pharma",
  },
  description:
    "Explore ZOSER Pharma's Egyptian pharmaceutical, nutrition and skin care ranges.",
  icons: { icon: "/brand/zoser-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <CartProvider>
            <PillNav />
            <main id="main">{children}</main>
            <Footer />
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
