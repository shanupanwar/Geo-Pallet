/**
 * "From consulting to quality control" for each product on the Products page.
 * Six steps per product, written from what the site already says (no invented specs or promises).
 * Storage = Geo Pallet keeps stock in its Surrey and Langley yards and delivers when needed (owner, 2026-11-29).
 * Step 5 = Heat Treatment & Certification (owner's pick): the ISPM 15 mark (also called the "wheat stamp"); we build
 * from pre-heat-treated lumber from certified mills and apply the mark after assembly (as on the Services page).
 * Edit freely: each line shows under that product's 3D model.
 */

export const STEP_NAMES = ["Consulting", "Planning", "Manufacturing", "Storage", "Heat Treatment & Certification", "Quality control"] as const;

export type Steps = [string, string, string, string, string, string];

/** Keys are the product ids on the Products page (custom-pallets-british-columbia/page.tsx). */
export const PRODUCT_STEPS = {
  custom: [
    "We talk through your product, load weight, forklift or pallet-jack handling, and where the pallets will be stored or shipped.",
    "We agree the size, lumber, board spacing and strength, from small 1′ × 2′ pallets up to large 8′ × 30′ builds.",
    "Your pallets are built at our Surrey and Langley yards to the agreed specification.",
    "We can keep your pallets in stock at our yard and deliver them when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on any size we build.",
    "Every pallet is checked against the agreed size and build before it leaves the yard.",
  ],
  stringer: [
    "We look at how your pallets are handled and stored to choose between 2-way and 4-way entry.",
    "We set the size, lumber, stringer spacing and strength to match your products and shipping process.",
    "Deck boards are fastened across parallel stringers for a solid structure for regular handling.",
    "We keep stringer pallets in stock at our yard and deliver when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the side of the stringer.",
    "Each pallet is checked for solid stringers, secure deck boards and the right size.",
  ],
  twoway: [
    "We check how products move through your warehouse; two-way pallets suit loads that travel in one direction.",
    "We plan the size and decide on a single deck or reversible build with deck boards on both sides.",
    "Built with stringers that allow forklift entry from the front and back.",
    "We keep two-way pallets in stock at our yard and deliver when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the outside stringer where it is easy to see.",
    "Each pallet is checked for straight stringers, secure boards and clean forklift entry.",
  ],
  "4way": [
    "We look at your forklift setup and warehouse flow; four-way pallets suit busy spaces where speed matters.",
    "We plan the size, stringer notches and deck layout around your forklifts and loads.",
    "Stringers are notched so forklifts can enter from all four sides, then the decks are assembled.",
    "We keep four-way pallets in stock at our yard and deliver when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the outside stringer where it is easy to see.",
    "Each pallet is checked for clean notches, secure deck boards and smooth forklift access.",
  ],
  block: [
    "We talk through heavier loads, racking and industrial shipping, where block pallets work best.",
    "We plan the block layout and deck boards for strong weight distribution and four-way access.",
    "Solid blocks are fixed between the top and bottom deck boards.",
    "We keep block pallets in stock at our yard and deliver when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the side where it is easy to see.",
    "Each pallet is checked for firm blocks, secure decks and stability under load.",
  ],
  wing: [
    "We look at wide or uneven loads, common in automotive, metal, electronics and manufacturing.",
    "We choose single-wing or double-wing and how far the deck boards extend past the stringers.",
    "Deck boards are fastened so they extend beyond the stringers for a wider support surface.",
    "We keep wing pallets in stock at our yard and deliver when you need them.",
    "For export, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the outside stringer where it is easy to see.",
    "Each pallet is checked for even overhangs, secure boards and solid stringers.",
  ],
  skid: [
    "We talk through the machinery or equipment you move and how it is handled on site.",
    "We plan the stringers and top deck for stable ground support under heavy items.",
    "Built with parallel stringers and top deck boards, without bottom boards.",
    "We keep wooden skids in stock at our yard and deliver when you need them.",
    "For export skids, we build from pre-heat-treated lumber from certified mills and apply the ISPM 15 mark after assembly, on the outside stringer.",
    "Each skid is checked for strong stringers and a secure, level top deck.",
  ],
  crib: [
    "We talk through your lifting, rigging, machinery support or emergency-response work.",
    "We plan the timber sizes and quantities you need for safe, stable support.",
    "Cribbing is cut from solid timber for clean, secure support.",
    "We keep wood cribbing in stock at our yard and deliver when you need it.",
    "When cribbing travels with export cargo, it can be made from heat-treated timber and carry the ISPM 15 mark.",
    "Each piece is checked to be solid, clean and free of defects that affect safety.",
  ],
  Crates: [
    "We talk through what you are shipping: bulky, fragile or high-value items that need more than a pallet.",
    "We plan the crate or box around your product so it fits well and makes good use of container space.",
    "Crates and boxes are built from heat-treated, ISPM-15 compliant wood.",
    "We can keep crates at our yard and deliver them when you need them.",
    "Crates are built from pre-heat-treated, ISPM 15 compliant wood and carry the ISPM 15 mark for international shipping.",
    "Each crate is checked for strength, a good fit and protection from moisture and rough handling.",
  ],
  customcrate: [
    "We talk through the machine or equipment you are shipping, its weight, how it will be lifted and where it is going.",
    "We measure your product's length, width and height and plan the base, walls and bracing around it.",
    "The crate is built to those measurements, with a base and bracing sized for the load.",
    "We can keep your crates at our yard and deliver them when you need them.",
    "Custom crates are built from pre-heat-treated, ISPM 15 compliant wood and carry the ISPM 15 mark for international shipping.",
    "Each crate is checked against your product's measurements and for strength before it leaves the yard.",
  ],
  recycle: [
    "We talk through your needs to see if recycled pallets fit your budget and use.",
    "We plan quantities and the grade you need, and heat treatment if you export.",
    "Used pallets are inspected, broken parts are removed and replaced with strong lumber.",
    "We keep recycled pallets in stock at our yard, so they are often available faster.",
    "Recycled pallets for export can be heat-treated and carry the ISPM 15 mark on request.",
    "Every recycled pallet is inspected and repaired before it is reused.",
  ],
  grade1: [
    "We talk through industries where appearance and cleanliness matter, such as food, pharmaceuticals and retail.",
    "We plan quantities and confirm Grade A suits your use.",
    "Pallets are restored to near-new condition, with damaged parts replaced.",
    "We keep Grade A pallets in stock at our yard and deliver when you need them.",
    "Recycled pallets for export can be heat-treated and carry the ISPM 15 mark on request.",
    "Each pallet is checked for clean boards, few marks and strength before it is sold.",
  ],
  grade2: [
    "We talk through warehouse, logistics and manufacturing uses where performance matters more than looks.",
    "We plan quantities for a cost-effective supply.",
    "Pallets are repaired for strength and usability.",
    "We keep Grade B pallets in stock at our yard and deliver when you need them.",
    "Recycled pallets for export can be heat-treated and carry the ISPM 15 mark on request.",
    "Each pallet is checked for strength and safe use; some visible wear is normal.",
  ],
} satisfies Record<string, Steps>;
