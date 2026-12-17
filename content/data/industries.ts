import {
  Anvil,
  Apple,
  Beer,
  BrickWall,
  CarFront,
  Construction,
  Cpu,
  Factory,
  Fish,
  FlaskConical,
  HardHat,
  Pickaxe,
  Pill,
  Plane,
  Printer,
  Recycle,
  Ship,
  ShoppingCart,
  Sofa,
  Sprout,
  Trees,
  Truck,
  Warehouse,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * "Industries we serve" (homepage + Services page, one compact sliding row with ← → arrows; owner 2026-12-17).
 * Every kind of business that buys standard or custom pallets, skids, crates or cribbing: we're not limited to these.
 * The first five keep their ids (#industry-…) so older links still land on them. No customer names (owner).
 */
export type Industry = { id: string; title: string; text: string; icon: LucideIcon };

export const INDUSTRIES: Industry[] = [
  { id: "industry-food", title: "Food processing", icon: Apple, text: "Clean new or Grade A pallets in consistent sizes that retailer warehouses accept." },
  { id: "industry-building", title: "Building materials", icon: BrickWall, text: "Heavy-duty pallets and skids for pavers, block, wire and glass." },
  { id: "industry-equipment", title: "Equipment & metal fabrication", icon: Factory, text: "Custom skids, cribbing and export crates with the ISPM 15 mark." },
  { id: "industry-3pl", title: "Warehouses & 3PL", icon: Warehouse, text: "Steady 48 × 40 supply, scheduled deliveries and pickup of your used pallets." },
  { id: "industry-agriculture", title: "Agriculture & produce", icon: Wheat, text: "Pallets for bins and totes, with stock ready for harvest season." },
  { id: "industry-steel", title: "Steel & metals", icon: Anvil, text: "Heavy-duty skids and cribbing for coils, beams, pipe and plate." },
  { id: "industry-concrete", title: "Concrete & precast", icon: Construction, text: "Strong pallets and cribbing for block, pipe and precast pieces." },
  { id: "industry-aerospace", title: "Aerospace & aviation", icon: Plane, text: "Custom crates and skids for aircraft, jet and helicopter parts." },
  { id: "industry-machinery", title: "Heavy machinery & parts", icon: Factory, text: "Skids and crates built to the size and weight of each machine or part." },
  { id: "industry-automotive", title: "Automotive & transport parts", icon: CarFront, text: "Pallets and crates for engines, components and assemblies." },
  { id: "industry-construction", title: "Construction & contractors", icon: HardHat, text: "Skids and cribbing for job-site materials and equipment." },
  { id: "industry-mining", title: "Mining, oil & gas", icon: Pickaxe, text: "Heavy-duty skids, crates and cribbing for equipment and supplies." },
  { id: "industry-lumber", title: "Lumber & wood products", icon: Trees, text: "Long skids and cribbing for lumber and panel loads." },
  { id: "industry-beverage", title: "Beverages & breweries", icon: Beer, text: "Pallets for cases, kegs and bottled goods." },
  { id: "industry-retail", title: "Grocery & retail distribution", icon: ShoppingCart, text: "Standard 48 × 40 pallets that distribution centres accept." },
  { id: "industry-seafood", title: "Seafood & cold storage", icon: Fish, text: "Pallets for frozen and chilled loads." },
  { id: "industry-nursery", title: "Nursery & greenhouse", icon: Sprout, text: "Pallets for pots, trays and growing supplies." },
  { id: "industry-chemicals", title: "Chemicals & plastics", icon: FlaskConical, text: "Pallets sized for drums, pails and totes." },
  { id: "industry-pharma", title: "Pharmaceutical & health", icon: Pill, text: "Clean, consistent new pallets for packaged products." },
  { id: "industry-electrical", title: "Electrical & electronics", icon: Cpu, text: "Crates and pallets for panels, cable reels and equipment." },
  { id: "industry-furniture", title: "Furniture & appliances", icon: Sofa, text: "Custom-sized pallets for large, bulky items." },
  { id: "industry-paper", title: "Paper, printing & packaging", icon: Printer, text: "Pallets for paper rolls, stock and finished packaging." },
  { id: "industry-trucking", title: "Trucking & freight", icon: Truck, text: "Standard pallets for loading, cross-docking and returns." },
  { id: "industry-export", title: "Import & export", icon: Ship, text: "Heat-treated pallets and crates with the ISPM 15 mark." },
  { id: "industry-recycling", title: "Recycling & waste", icon: Recycle, text: "Pallets for baled materials, plus pickup of used pallets." },
];
