import { Apple, BrickWall, Factory, Warehouse, Wheat, type LucideIcon } from "lucide-react";

/**
 * "Industries we serve" (owner's pick A, 2026-12-09): five columns on the Services page (#industry-…, linkable by
 * sales) and five small tiles on the homepage that jump there. Text from the owner's report; no customer names.
 */
export type Industry = { id: string; title: string; short: string; text: string; icon: LucideIcon };

export const INDUSTRIES: Industry[] = [
  { id: "industry-food", title: "Food processing", short: "Food processing", icon: Apple, text: "Clean new or Grade A pallets in consistent sizes that retailer warehouses accept." },
  { id: "industry-building", title: "Building materials", short: "Building materials", icon: BrickWall, text: "Heavy-duty pallets and skids for pavers, block, wire and glass." },
  { id: "industry-equipment", title: "Equipment & metal fabrication", short: "Equipment & metal", icon: Factory, text: "Custom skids, cribbing and export crates with the ISPM 15 mark." },
  { id: "industry-3pl", title: "Warehouses & 3PL", short: "Warehouses & 3PL", icon: Warehouse, text: "Steady 48 × 40 supply, scheduled deliveries and pickup of your used pallets." },
  { id: "industry-agriculture", title: "Agriculture & produce", short: "Agriculture & produce", icon: Wheat, text: "Pallets for bins and totes, with stock ready for harvest season." },
];
