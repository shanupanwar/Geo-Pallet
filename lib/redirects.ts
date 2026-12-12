/**
 * Old WordPress addresses that other sites or old Google results may still use.
 * GitHub Pages can't do server redirects, so each gets a tiny page that forwards
 * instantly and tells Google the new address (canonical) without being listed itself.
 */
export const REDIRECTS: Record<string, string> = {
  aboutgeo: "/about/",
  "wooden-pallet-solutions": "/about/",
  contact: "/contact-geo-pallet/",
  geocontact: "/contact-geo-pallet/",
  products: "/custom-pallets-british-columbia/",
  geoproducts: "/custom-pallets-british-columbia/",
  services: "/pallet-supplier-british-columbia/",
  geoservices: "/pallet-supplier-british-columbia/",
  geoblogs: "/blogs-geopallet/",
  "custom-pallet-solutions": "/custom-pallets-british-columbia/",
  "wooden-pallets-british-columbia": "/custom-pallets-british-columbia/",
  // Site Map page removed (owner, 2026-11-30); old address forwards to the homepage.
  "contact-us_geopallet-site-map": "/",
  // Thank-you page removed (owner, 2026-12-12): the quote form now thanks the visitor on the same page.
  "thank-you": "/",
};
