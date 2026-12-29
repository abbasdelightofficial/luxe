import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { CompareProvider } from "@/components/compare-context";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LUXE TRESSES — International Luxury Human Hair Wigs",
    template: "%s | LUXE TRESSES",
  },
  description:
    "Single-donor raw and virgin human hair wigs with undetectable Swiss HD lace. Compare specifications, shop in your currency, and ship worldwide with transparent duties.",
  openGraph: {
    title: "LUXE TRESSES — International Luxury Human Hair Wigs",
    description:
      "Premium HD lace frontals, glueless closure wigs, and virgin bundles shipped worldwide.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh bg-[#FAF8F5] text-[#181615] antialiased">
        <CompareProvider>{children}</CompareProvider>
      </body>
    </html>
  );
}

