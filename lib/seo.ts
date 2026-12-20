import { BRAND_ALSO_KNOWN_AS, BRAND_LEGAL_NAME, BRAND_NAME, COMPANY, FACEBOOK_URL, HERO_IMAGE, INSTAGRAM_URL, SITE_URL, WHATSAPP_NUMBER, YOUTUBE_URL } from "@/lib/config";

// The company's details in the form search engines read (schema.org JSON-LD).
// Nothing here is shown on the page. It tells Google who the site belongs to, the other
// spellings of the name people type, the address, the phone and the social pages.

const absolute = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url}`);
const withoutQuery = (url: string) => url.split("?")[0];

export const ORGANIZATION_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "RealEstateAgent",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND_NAME,
      alternateName: BRAND_ALSO_KNOWN_AS,
      legalName: BRAND_LEGAL_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      image: absolute(HERO_IMAGE),
      telephone: `+${WHATSAPP_NUMBER}`,
      foundingDate: "2025-04-22", // COMPANY.incorporatedOn
      address: {
        "@type": "PostalAddress",
        streetAddress: COMPANY.office.split(", Jaipur")[0],
        addressLocality: "Jaipur",
        addressRegion: "Rajasthan",
        postalCode: COMPANY.office.match(/\b\d{6}\b/)?.[0],
        addressCountry: "IN",
      },
      areaServed: [{ "@type": "City", name: "Jaipur" }, { "@type": "Place", name: "Vatika, Sanganer, Jaipur" }, { "@type": "AdministrativeArea", name: "Rajasthan" }],
      identifier: { "@type": "PropertyValue", propertyID: "CIN", value: COMPANY.cin },
      sameAs: [INSTAGRAM_URL, FACEBOOK_URL, YOUTUBE_URL].map(withoutQuery),
      knowsAbout: ["Residential villas", "Villa construction", "Residential property in Vatika, Jaipur"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND_NAME,
      alternateName: BRAND_ALSO_KNOWN_AS,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

/** "Home › Villas › This villa" for search results. `trail` is a list of [name, path]. */
export function breadcrumbJsonLd(trail: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}

/** Text for a <script type="application/ld+json"> tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
