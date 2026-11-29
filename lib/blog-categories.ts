/**
 * Blog categories (owner-approved, 2026-11-30). The slug is the web address: /category/<slug>/.
 * Articles pick one with `categorySlug:` in their front matter.
 */
export const BLOG_CATEGORIES = [
  { slug: "wooden-pallets-solutions", name: "Wooden Pallets & Solutions", intro: "Pallet types, grades, wood and custom builds: what to choose and why." },
  { slug: "pallet-operations-management", name: "Pallet Operations & Management", intro: "Usable inventory, receiving, damage and safety on the warehouse floor." },
  { slug: "procurement-cost", name: "Procurement & Cost", intro: "True pallet cost, RFQs and supplier resilience for buyers." },
  { slug: "logistics-transportation", name: "Logistics & Transportation", intro: "Trucking, pickups, pallet recovery and reverse logistics." },
  { slug: "export-compliance", name: "Export & Compliance", intro: "ISPM 15, heat treatment and Canada–U.S. wood packaging rules." },
  { slug: "technology-design-automation", name: "Technology & Automation", intro: "Pallets in automated warehouses, conveyors and AS/RS." },
  { slug: "heavy-machinery-crating", name: "Heavy Machinery & Crating", intro: "Skids, oversized pallets and crates for heavy, high-value equipment." },
] as const;

/** Old category addresses that now live elsewhere. */
export const CATEGORY_MOVED: Record<string, string> = {
  "corporate-strategy-safety": "export-compliance",
};

export function categoryName(slug: string): string {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.name ?? "Uncategorized";
}
