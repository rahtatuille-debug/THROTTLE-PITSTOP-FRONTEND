import { Archivo } from "next/font/google";
import "./globals.css";
import LoadingLights, { LoadingLightsBootstrap } from "@/components/LoadingLights";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/context/CartContext";
import { SHOP_LOCATION } from "@/lib/shop";

const archivo = Archivo({
  weight: "variable",
  axes: ["wdth"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo",
});

export const viewport = { themeColor: "#0A0A0A" };

export const metadata = {
  title: { default: "Throttle Pitstop | Motorcycle Gear & Workshop", template: "%s | Throttle Pitstop" },
  description: `Motorcycle gear and workshop services at ${SHOP_LOCATION.join(", ")}.`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-KE" className={archivo.variable} suppressHydrationWarning>
      <head><LoadingLightsBootstrap /></head>
      <body>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-brand-orange focus:text-brand-black focus:p-3">
          Skip to content
        </a>
        <LoadingLights />
        <CartProvider>
          <Header />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
