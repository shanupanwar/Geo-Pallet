import type { Metadata, Viewport } from "next";
import { Manrope, Poppins } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import JsonLd from "@/components/shared/JsonLd";
import Reveal from "@/components/layout/Reveal";
import { organizationLd, websiteLd } from "@/lib/seo";
import { BUSINESS, INDEXABLE, SITE_URL } from "@/lib/site";
import "./globals.css";

// Fonts are downloaded at build time and served from the site itself (fast, no Google Fonts request).
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-main",
  display: "swap",
});
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BUSINESS.name} – Wooden Pallets in British Columbia`, template: `%s | ${BUSINESS.name}` },
  description: BUSINESS.description,
  applicationName: BUSINESS.name,
  authors: [{ name: BUSINESS.name }],
  formatDetection: { telephone: false },
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" data-scroll-behavior="smooth" className={`${manrope.variable} ${poppins.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets the fade-in effect hide sections only when JavaScript is running. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
