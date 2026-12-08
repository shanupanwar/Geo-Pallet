/**
 * City pages ("Wooden pallets in <city>, BC"), owner asked 2026-12-09 after an SEO report: Abbotsford, Delta, Richmond.
 * Only facts the owner already approved for the site (stock 1–2 business days, custom 1–2 weeks, yard pickup with no
 * minimum, delivery minimum, delivery price by distance and quantity, old pallet pickup / buy-back of 48 × 40, ISPM 15).
 * The local lines describe the kind of businesses in each city, never claimed customers. Don't add delivery times,
 * prices or customer names unless the owner gives them.
 */
export type Area = {
  slug: string;
  city: string;
  /** Google title (≤ 60 characters) and description (120–160). */
  title: string;
  description: string;
  intro: string;
  /** Which yard is nearest, and a plain line on how it sits relative to the city. */
  yard: "surrey" | "langley";
  yardLine: string;
  photo: { src: string; alt: string; w: number; h: number };
  /** Who in this city usually needs pallets (kinds of business, not customers). */
  localTitle: string;
  local: { name: string; text: string }[];
  faq: { q: string; a: string }[];
};

export const AREAS: Area[] = [
  {
    slug: "wooden-pallets-abbotsford-bc",
    city: "Abbotsford",
    title: "Wooden Pallets in Abbotsford, BC | Geo Pallet",
    description:
      "New, custom, heat-treated and recycled wooden pallets delivered to Abbotsford, BC from our Langley yard. Crates, skids, cribbing and pallet pickup too.",
    intro:
      "New, custom, heat-treated and recycled pallets for farms, food processors, manufacturers and warehouses in Abbotsford, delivered from our Langley yard next door.",
    yard: "langley",
    yardLine: "Our Langley yard is just west of Abbotsford, close to Highway 1, so it is our nearest yard to you.",
    photo: {
      src: "/wp-content/uploads/2026/12/geo-pallet-truck-loaded-with-pallets.jpeg",
      alt: "Geo Pallet truck loaded with new wooden pallets for delivery",
      w: 1122,
      h: 1116,
    },
    localTitle: "Pallets for Abbotsford businesses",
    local: [
      {
        name: "Farms and food processing",
        text: "Clean, sturdy pallets for produce, berries, feed and packed food, in standard or custom sizes for your cooler and packing line.",
      },
      {
        name: "Manufacturing",
        text: "Custom pallets, skids and crates built around your product, from 1 × 2 ft up to 8 × 30 ft.",
      },
      {
        name: "Shipping to the U.S.",
        text: "Close to the Sumas border crossing. We can supply heat-treated pallets with the ISPM 15 mark when your shipment needs them.",
      },
      {
        name: "Warehouses and distribution",
        text: "Recycled Grade A and Grade B pallets for everyday warehouse use, and regular weekly or monthly deliveries.",
      },
    ],
    faq: [
      {
        q: "Do you deliver pallets to Abbotsford?",
        a: "Yes. Abbotsford is in our delivery area and we deliver from our Langley yard. The delivery price depends on distance and quantity, larger orders can qualify for free delivery, and the cost is always shown in your quote.",
      },
      {
        q: "How quickly can I get pallets in Abbotsford?",
        a: "Pallets we have in stock usually go out in 1–2 business days, and urgent orders can often go out the same or next day. Custom pallets take about 1–2 weeks, depending on size and quantity.",
      },
      {
        q: "Can I pick up pallets myself?",
        a: "Yes. You can pick up from our Langley yard at 8910 256 Street, with no minimum order. Delivered orders have a minimum quantity, which we confirm in your quote.",
      },
      {
        q: "Do pallets shipped to the U.S. need to be heat-treated?",
        a: "Shipping from Canada to the continental U.S., pallets made from Canadian or U.S. wood can be exempt if your documents show it. For overseas shipping, wood packaging must be heat-treated and carry the ISPM 15 mark. Not sure? Order heat-treated.",
      },
      {
        q: "Will you pick up our old pallets in Abbotsford?",
        a: "Yes. We pick up old pallets from your site and buy back standard 48 × 40 pallets, which clears space in your warehouse.",
      },
    ],
  },
];

export const areaBySlug = (slug: string) => AREAS.find((a) => a.slug === slug);
