import { Anvil, BrickWall, Cog, Factory, Pickaxe, Plane, Recycle, ShoppingCart, Warehouse, Wheat, type LucideIcon } from "lucide-react";

/**
 * "Industries we serve" (homepage + Services page, one compact sliding row with ← → arrows).
 * Owner, 2026-12-18: only MAIN industries, with similar ones grouped together and the sub-industries named in the line
 * under the title. No breweries/alcohol, no seafood or meat. No customer names.
 */
export type Industry = { id: string; title: string; text: string; icon: LucideIcon };

export const INDUSTRIES: Industry[] = [
  { id: "industry-food", title: "Food & agriculture", icon: Wheat, text: "Food processing, farms, produce and greenhouses. Clean new or Grade A pallets, with stock ready for harvest season." },
  { id: "industry-retail", title: "Retail & distribution", icon: ShoppingCart, text: "Grocery, retail and e-commerce distribution centres. Standard 48 × 40 pallets in steady supply." },
  { id: "industry-3pl", title: "Warehousing & logistics", icon: Warehouse, text: "3PL warehouses, trucking, freight and import/export. Scheduled deliveries and pickup of used pallets." },
  { id: "industry-building", title: "Building materials & construction", icon: BrickWall, text: "Lumber, concrete, precast, pavers and contractors. Heavy-duty pallets, skids and cribbing." },
  { id: "industry-steel", title: "Steel & metal fabrication", icon: Anvil, text: "Coils, beams, pipe, plate and fabricated parts. Strong skids and cribbing built to the load." },
  { id: "industry-equipment", title: "Heavy machinery & equipment", icon: Cog, text: "Machines, engines and large parts. Custom skids and crates sized to each piece." },
  { id: "industry-aerospace", title: "Aerospace & automotive", icon: Plane, text: "Aircraft, jet, helicopter and vehicle parts. Custom crates and skids, with the ISPM 15 mark for export." },
  { id: "industry-manufacturing", title: "Manufacturing", icon: Factory, text: "Chemicals, plastics, electrical, furniture, paper and packaging plants. Standard or custom sizes for any product." },
  { id: "industry-mining", title: "Mining, oil & gas", icon: Pickaxe, text: "Equipment, parts and supplies for remote sites. Heavy-duty skids, crates and cribbing." },
  { id: "industry-recycling", title: "Recycling & waste", icon: Recycle, text: "Baled and sorted materials. Sturdy pallets, plus pickup of your used pallets." },
];
