/**
 * Site-wide settings. Change business details here and every page, the footer and
 * Google's structured data update together.
 */

/** Public address of the site. Set SITE_URL in the deploy workflow; no trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://geopalletltd.com").replace(/\/$/, "");

/** "/Geo-Pallet" on the github.io test address, "" on geopalletltd.com. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * true only when Google may list the site. The test address keeps this false so Google
 * doesn't see a second copy of geopalletltd.com. Set NEXT_PUBLIC_INDEXABLE=true at go-live.
 */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === "true";

/** Full public (canonical) URL for a path, e.g. absoluteUrl("/about/") -> https://geopalletltd.com/about/. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Path with the base path, for plain <img>/<a> tags outside next/link and next/image. */
export function withBase(path: string): string {
  return /^https?:/.test(path) ? path : `${BASE_PATH}${path}`;
}

export const BUSINESS = {
  name: "Geo Pallet Ltd.",
  shortName: "Geo Pallet",
  tagline: "For lower cost get more strength",
  description:
    "Wooden pallet manufacturer and supplier in British Columbia, Canada, with yards in Surrey and Langley: new, custom, ISPM 15 heat-treated and recycled pallets, skids, crates, cribbing, pallet repair and delivery across the Lower Mainland.",
  /** What we make and do, in the words buyers search with (Google and AI search read this). Only real products/services. */
  specialties: [
    "Wooden pallets", "Custom wooden pallets", "ISPM 15 heat-treated pallets", "Export pallets", "2-way stringer pallets",
    "4-way stringer pallets", "Block pallets", "Wing pallets", "Wooden skids", "Wooden crates", "Wood cribbing",
    "Recycled pallets (Grade A and Grade B)", "Pallet repair", "Used pallet pickup and buy-back", "Pallet delivery",
  ],
  email: "sales@geopalletltd.com",
  formEmail: "office@geopalletltd.com",
  phones: [
    { label: "604 584 4368", tel: "+16045844368" },
    { label: "604 584 4367", tel: "+16045844367" },
  ],
  /** "Text us" number in the quote section. TESTING number for now: swap for the company's texting number before go-live. */
  textNumber: { label: "+91 97797 25737", tel: "+919779725737" },
  locations: [
    {
      id: "surrey",
      label: "Surrey",
      street: "11180 120 Street",
      city: "Surrey",
      region: "BC",
      postalCode: "V3V 8B8",
      country: "CA",
      display: "Surrey: 11180 120 Street Surrey, BC Canada V3V 8B8",
    },
    {
      id: "langley",
      label: "Langley",
      street: "8910 256 Street Unit #1",
      city: "Langley Township",
      region: "BC",
      postalCode: "V1M 3N7",
      country: "CA",
      display: "Langley: 8910 256 Street Unit #1, Langley Township, BC V1M 3N7",
    },
  ],
  /** Google Calendar booking page for yard appointments (owner creates it; Services → "For drivers"). Empty = the
   *  "Pick a time" link is hidden and drivers use the request form only. */
  bookingUrl: "",
  /** Client portal (clients + inventory). Empty = the "Client Login" button shows but goes nowhere yet
   *  (owner, 2026-12-12: trial). Put the portal's web address here and the button opens it. */
  portalUrl: "",
  hoursText: "Mon–Thu: 7 am – 4 pm | Fri: 7 am – 3 pm | Sat & Sun: Closed",
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "07:00", closes: "16:00" },
    { days: ["Friday"], opens: "07:00", closes: "15:00" },
  ],
  logo: "/wp-content/uploads/2024/04/geo-pallet-logo.png",
  shareImage: "/home-hero-poster.jpg",
  social: [
    { name: "Facebook", icon: "facebook", url: "https://www.facebook.com/GeoPallet" },
    { name: "LinkedIn", icon: "linkedin", url: "https://ca.linkedin.com/company/geopalletltd" },
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/geopallet" },
    { name: "TikTok", icon: "tiktok", url: "https://www.tiktok.com/@geopallet" },
    { name: "YouTube", icon: "youtube", url: "https://www.youtube.com/@GeoPallet" },
    // Google G (owner, 2026-12-12): one icon, opens the Surrey yard's Google profile (Langley: Contact page + reviews section)
    { name: "Google (Surrey yard)", icon: "google", url: "https://www.google.com/maps/place/?q=place_id:ChIJMwANzRjYhVQRvA4V67b5zHI" },
  ],
  areaServed: ["Surrey", "Langley", "Abbotsford", "Delta", "Richmond", "Vancouver", "Burnaby", "Coquitlam", "British Columbia"],
} as const;

/**
 * Company facts used on several pages (owner-confirmed). Change a number here and every page that shows it updates.
 * Years in business are always counted from `foundedYear`, never typed.
 */
export const COMPANY = {
  foundedYear: 2007,
  /** pallets a day across both yards */
  /** shown as "4,000+" (owner, 2026-12-15; was 3,000) */
  dailyCapacity: 4000,
  automatedLineName: "Woodpecker",
  /** pallets a day on the automated nailing line */
  automatedLineCapacity: 1200,
  /** shown as "250+" */
  businessCustomers: 250,
  smallestCustomSize: "1 × 2 ft",
  largestCustomSize: "8 × 30 ft",
  deliveryArea: "the Lower Mainland and U.S. border towns in Washington",
  /** CFIA heat-treated wood program registration number. Empty = the CFIA line is hidden everywhere. */
  /** Facility number on our ISPM 15 mark, as printed on our own stamp photo (owner, 2026-12-09): "CA-01102 HT", agency box "CMSA 385". */
  cfiaNumber: "CA-01102",
  htAgency: "CMSA 385",
  /** Blog author shown on every article. Empty name = articles show "Published by Geo Pallet Ltd." as before. */
  author: { name: "", bio: "" },
} as const;

/** Industry associations Geo Pallet belongs to (About page, Products page, Google's structured data). */
export const MEMBERSHIPS = [
  { short: "CWPCA", name: "Canadian Wood Pallet & Container Association", logo: "/wp-content/uploads/2024/05/cwpca-member-logo.png", w: 115, h: 121, url: "https://www.canadianpallets.com", home: "https://www.canadianpallets.com" },
  { short: "NWPCA", name: "National Wooden Pallet & Container Association", logo: "/wp-content/uploads/2025/12/nwpca-member-logo.webp", w: 600, h: 132, url: "https://www.palletcentral.com/page/AboutPalletDesign", home: "https://www.palletcentral.com" },
] as const;

/** 3000 -> "3,000" */
export const fmt = (n: number) => n.toLocaleString("en-CA");
/** Years since the company was founded (counted when the page is built; YearsSince also updates it in the browser). */
export const yearsInBusiness = (now = new Date()) => now.getFullYear() - COMPANY.foundedYear;

export type NavItem = { label: string; href: string; children?: { label: string; href?: string; items?: { label: string; href: string }[] }[] };

const P = "/custom-pallets-british-columbia/";
export const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  {
    label: "Products",
    href: P,
    children: [
      {
        label: "Pallets",
        items: [
          { label: "2-way Pallet", href: `${P}#twoway` },
          { label: "4-way Pallet", href: `${P}#4way` },
          { label: "Skid Pallet", href: `${P}#skid` },
          { label: "Wing Pallet", href: `${P}#wing` },
          { label: "Block Pallet", href: `${P}#block` },
          { label: "Custom Pallet", href: `${P}#custom` },
          { label: "Grade-A Pallet", href: `${P}#grade1` },
          { label: "Grade-B Pallet", href: `${P}#grade2` },
        ],
      },
      // owner: no sub-list under Cribbing and Crates, they open the product directly
      { label: "Cribbing", href: `${P}#crib` },
      { label: "Crates", href: `${P}#Crates` },
    ],
  },
  { label: "Services", href: "/pallet-supplier-british-columbia/" },
  { label: "Blogs", href: "/blogs-geopallet/" },
  { label: "Contact", href: "/contact-geo-pallet/" },
];
