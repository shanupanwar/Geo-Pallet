import type { Metadata } from "next";
import { googleLinks } from "@/content/data/testimonials";
import { BUSINESS, COMPANY, INDEXABLE, MEMBERSHIPS, SITE_URL, absoluteUrl } from "./site";

type PageSeo = {
  /** Google title (shown as-is; keep under ~60 characters). */
  title: string;
  /** Google description (keep 120-160 characters). */
  description: string;
  /** Path of the page, with trailing slash: "/about/". */
  path: string;
  /** Share picture (path under /public or full URL). */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Hide a single page from Google (e.g. redirects, thank-you pages). */
  noindex?: boolean;
};

/** Everything Google and social apps read for one page: title, description, canonical, previews, robots. */
export function pageMetadata(p: PageSeo): Metadata {
  const url = absoluteUrl(p.path);
  const image = p.image || BUSINESS.shareImage;
  const index = INDEXABLE && !p.noindex;
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: url },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
      : { index: false, follow: false },
    openGraph: {
      type: p.type || "website",
      url,
      title: p.title,
      description: p.description,
      siteName: BUSINESS.name,
      locale: "en_CA",
      images: [{ url: image, alt: p.imageAlt || p.title }],
      ...(p.type === "article" ? { publishedTime: p.publishedTime, modifiedTime: p.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: [image] },
  };
}

/* ---------------- Structured data (schema.org JSON-LD) ---------------- */

const ORG_ID = `${SITE_URL}/#business`;

function hoursSpec() {
  return BUSINESS.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes }));
}

function address(i: number) {
  const l = BUSINESS.locations[i];
  return { "@type": "PostalAddress", streetAddress: l.street, addressLocality: l.city, addressRegion: l.region, postalCode: l.postalCode, addressCountry: l.country };
}

/**
 * The company itself (every page). Its @id stays "/#business" so articles, services and the About page keep pointing
 * at it. The two yards are separate LocalBusiness entries (`yardsLd`, homepage + Contact; owner, 2026-12-09).
 */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: BUSINESS.name,
    alternateName: BUSINESS.shortName,
    description: BUSINESS.description,
    slogan: BUSINESS.tagline,
    url: absoluteUrl("/"),
    logo: absoluteUrl(BUSINESS.logo),
    image: absoluteUrl(BUSINESS.shareImage),
    foundingDate: String(COMPANY.foundedYear),
    foundingLocation: { "@type": "Place", name: "British Columbia, Canada" },
    telephone: BUSINESS.phones[0].tel,
    email: BUSINESS.email,
    address: address(0),
    areaServed: AREA,
    // what the company does, in the words buyers (and AI search tools) use
    knowsAbout: BUSINESS.specialties,
    memberOf: MEMBERSHIPS.map((m) => ({ "@type": "Organization", name: m.name, alternateName: m.short, url: m.home })),
    subOrganization: BUSINESS.locations.map((l) => ({ "@id": `${SITE_URL}/#${l.id}` })),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: BUSINESS.phones[0].tel,
      email: BUSINESS.email,
      areaServed: ["CA", "US"],
      availableLanguage: "English",
    },
    sameAs: BUSINESS.social.map((s) => s.url).filter(Boolean),
  };
}

/** Where we deliver: the towns, the Lower Mainland, British Columbia and the Washington border towns. */
const AREA = [
  ...BUSINESS.areaServed.map((name) => ({ "@type": "Place", name })),
  { "@type": "AdministrativeArea", name: "Lower Mainland, British Columbia, Canada" },
  { "@type": "AdministrativeArea", name: "Washington, USA" },
];

/** One LocalBusiness per yard (Surrey, Langley), each part of the company. No review stars (reviews live on Google). */
export function yardsLd() {
  return BUSINESS.locations.map((l, i) => {
    const g = googleLinks(l.label as "Surrey" | "Langley");
    return {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#${l.id}`,
      name: `${BUSINESS.name} – ${l.label}`,
      description: `${BUSINESS.name} wooden pallet yard in ${l.label}, British Columbia, Canada: new, custom, heat-treated and recycled pallets, pallet pickup and delivery.`,
      parentOrganization: { "@id": ORG_ID },
      url: absoluteUrl("/contact-geo-pallet/"),
      image: absoluteUrl(BUSINESS.shareImage),
      telephone: BUSINESS.phones[0].tel,
      email: BUSINESS.email,
      address: address(i),
      openingHoursSpecification: hoursSpec(),
      areaServed: AREA,
      knowsAbout: BUSINESS.specialties,
      hasMap: g.map,
      sameAs: [g.map],
    };
  });
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: absoluteUrl("/"),
    name: BUSINESS.name,
    inLanguage: "en-CA",
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function articleLd(a: { title: string; description: string; path: string; image: string; published: string; modified: string; category?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.description,
    image: absoluteUrl(a.image),
    datePublished: a.published,
    dateModified: a.modified,
    mainEntityOfPage: absoluteUrl(a.path),
    articleSection: a.category,
    // a named person once the owner gives one (COMPANY.author), otherwise the company
    author: COMPANY.author.name
      ? { "@type": "Person", name: COMPANY.author.name, ...(COMPANY.author.bio ? { description: COMPANY.author.bio } : {}), worksFor: { "@id": ORG_ID } }
      : { "@type": "Organization", name: BUSINESS.name, url: absoluteUrl("/") },
    publisher: { "@id": ORG_ID },
    inLanguage: "en-CA",
  };
}


export function serviceLd(s: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    url: absoluteUrl(s.path),
    provider: { "@id": ORG_ID },
    areaServed: AREA,
  };
}
