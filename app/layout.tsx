import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import SitePopup from "@/components/SitePopup";
import AfterLoad from "@/components/AfterLoad";
import { BRAND_ALSO_KNOWN_AS, BRAND_NAME, BRAND_TAGLINE_HI, HERO_IMAGE, SITE_URL } from "@/lib/config";
import { getPopup } from "@/lib/data";
import { ORGANIZATION_JSONLD, jsonLd } from "@/lib/seo";

// Fonts are self-hosted from app/fonts, so the build never depends on Google Fonts.
// One family (Manrope) for text and headings keeps the first load light.
const manrope = localFont({
  src: "./fonts/manrope.woff2",
  variable: "--font-manrope",
  display: "swap",
  weight: "200 800",
});
// Only the Hindi line under the headline and in the footer uses this typeface, so it is fetched when needed
// instead of with every page. Two files of the same typeface:
//  - tiro-devanagari-tagline.woff2 (9 kB) holds just the letters of that one line;
//  - tiro-devanagari.woff2 (99 kB) holds the whole Hindi alphabet.
// The small one is used as long as the line is the one it was made for. If BRAND_TAGLINE_HI in lib/config.ts
// is ever changed, the site switches to the full file by itself, so no letter can go missing.
const HINDI_LINE_IN_SMALL_FONT = "अपना प्लॉट, अपना विला, अपना सपना";
const tiroTagline = localFont({
  src: "./fonts/tiro-devanagari-tagline.woff2",
  variable: "--font-tiro",
  display: "swap",
  weight: "400",
  preload: false,
});
const tiroFull = localFont({
  src: "./fonts/tiro-devanagari.woff2",
  variable: "--font-tiro",
  display: "swap",
  weight: "400",
  preload: false,
});
const tiro = BRAND_TAGLINE_HI === HINDI_LINE_IN_SMALL_FONT ? tiroTagline : tiroFull;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yatharth Dream Developers | Villas for Sale in Vatika, Jaipur",
    template: `%s – ${BRAND_NAME}`,
  },
  description: "Explore villas for sale in Vatika, Jaipur by Yatharth Dream Developers. View villa designs, prices, plot details and nearby locations, and enquire about buying a home.",
  applicationName: BRAND_NAME,
  keywords: [BRAND_NAME, ...BRAND_ALSO_KNOWN_AS, "villas in Jaipur", "villas in Vatika Jaipur", "villa for sale in Jaipur", "Jaipur Vatika villas"],
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    locale: "en_IN",
    url: SITE_URL,
    title: "Yatharth Dream Developers | Villas for Sale in Vatika, Jaipur",
    description: "Explore villa designs, prices and residential projects in Vatika, Jaipur.",
    images: [{ url: HERO_IMAGE, width: 1200, height: 630, alt: "Villa design by Yatharth Dream Developers in Vatika, Jaipur" }],
  },
  twitter: { card: "summary_large_image", title: "Yatharth Dream Developers | Villas in Jaipur", description: "Explore villas for sale in Vatika, Jaipur, with designs, prices and location details.", images: [HERO_IMAGE] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // To verify the site in Google Search Console, add GOOGLE_SITE_VERIFICATION in Vercel → Settings → Environment Variables.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const popup = await getPopup();
  return (
    <html lang="en" className={`${manrope.variable} ${tiro.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ORGANIZATION_JSONLD) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        <AfterLoad />
        {/* The opening picture, when the owner has switched it on in /admin → Home page */}
        {popup.active && popup.image.url && <SitePopup image={popup.image.url} />}
      </body>
    </html>
  );
}
