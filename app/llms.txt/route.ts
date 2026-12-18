import { FAQ } from "@/content/data/faq";
import { GOOGLE_PROFILES } from "@/content/data/testimonials";
import { getAllPosts } from "@/lib/posts";
import { BUSINESS, COMPANY, MEMBERSHIPS, absoluteUrl, fmt, yearsInBusiness } from "@/lib/site";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text summary of Geo Pallet for AI search tools (ChatGPT, Perplexity, Claude, Google AI and
 * others), following the llmstxt.org format. Built from the same company facts as the pages (lib/site.ts,
 * content/data), so it never says anything the website doesn't. Only real, owner-confirmed facts belong here.
 */
export function GET() {
  const P = absoluteUrl("/custom-pallets-british-columbia/");
  const [surrey, langley] = BUSINESS.locations;
  const rating = Object.entries(GOOGLE_PROFILES).map(([yard, g]) => `${yard} ${g.rating.toFixed(1)} (${g.count} reviews)`).join(", ");
  const posts = getAllPosts();

  const text = `# ${BUSINESS.name}

> ${BUSINESS.name} is a wooden pallet manufacturer and pallet supplier in British Columbia, Canada, with two yards in Surrey and Langley, BC. Since ${COMPANY.foundedYear} (${yearsInBusiness()} years) it has built new, custom, ISPM 15 heat-treated and recycled wooden pallets, skids, crates and wood cribbing, and offers pallet repair, used pallet pickup and delivery across the Lower Mainland and U.S. border towns in Washington.

## Key facts

- Type of business: wooden pallet manufacturer, pallet supplier and pallet recycler (B2B)
- Location: British Columbia, Canada. Yards in Surrey (${surrey.street}, ${surrey.city}, ${surrey.region} ${surrey.postalCode}) and Langley (${langley.street}, ${langley.city}, ${langley.region} ${langley.postalCode})
- Founded: ${COMPANY.foundedYear}
- Production: ${fmt(COMPANY.dailyCapacity)}+ pallets a day across both yards; the automated "${COMPANY.automatedLineName}" nailing line builds ${fmt(COMPANY.automatedLineCapacity)}+ a day
- Customers: ${COMPANY.businessCustomers}+ business clients
- Custom sizes: from ${COMPANY.smallestCustomSize} up to ${COMPANY.largestCustomSize}
- Lead time: new customers 5 business days for all pallet types; regular customers: in-stock pallets 1–2 business days, custom pallets about 1–2 weeks
- Delivery area: ${COMPANY.deliveryArea} (${BUSINESS.areaServed.filter((a) => a !== "British Columbia").join(", ")} and more)
- Heat treatment: ISPM 15 mark ${COMPANY.cfiaNumber} HT (${COMPANY.htAgency}); lumber is heat-treated by certified mills and the mark is applied after assembly
- Memberships: ${MEMBERSHIPS.map((m) => `${m.name} (${m.short})`).join(", ")}
- Google rating: ${rating}
- Hours: ${BUSINESS.hoursText}
- Phone: ${BUSINESS.phones.map((p) => p.label).join(" or ")}
- Email: ${BUSINESS.email}

## Products

- [Custom wooden pallets](${P}#custom): any size from ${COMPANY.smallestCustomSize} up to ${COMPANY.largestCustomSize}, built to the customer's load
- [2-way stringer pallets](${P}#twoway): forklift entry from the front and back
- [4-way stringer pallets](${P}#4way): notched stringers for forklift entry from all four sides
- [Block pallets](${P}#block): blocks between the decks, true 4-way entry
- [Wing pallets](${P}#wing): deck boards extend past the stringers for wide loads
- [Wooden skids](${P}#skid): no bottom deck, for heavy machinery and equipment
- [Wood cribbing](${P}#crib): for lifting, rigging and machinery support
- [Wooden crates and boxes](${P}#Crates): for bulky, fragile or high-value shipments, ISPM 15 for export
- [Recycled pallets, Grade A and Grade B](${P}#grade1): inspected, repaired and sorted used pallets
- ISPM 15 heat-treated export pallets: any product above can be built from heat-treated lumber and marked

## Services

- [Pallet supply and ordering](${absoluteUrl("/pallet-supplier-british-columbia/#supply")})
- [Wood packaging](${absoluteUrl("/pallet-supplier-british-columbia/#packaging")})
- [Pallet delivery and logistics](${absoluteUrl("/pallet-supplier-british-columbia/#delivery")})
- [Pallet repair and recycled pallets](${absoluteUrl("/pallet-supplier-british-columbia/#repair")})
- Used pallet pickup and buy-back of standard size 40 × 48 in pallets (block or stringer pallets)

## Pages

- [Home](${absoluteUrl("/")})
- [About Geo Pallet](${absoluteUrl("/about/")})
- [Products](${P})
- [Services](${absoluteUrl("/pallet-supplier-british-columbia/")})
- [Contact and yard locations](${absoluteUrl("/contact-geo-pallet/")})
- [Request a pallet quote](${absoluteUrl("/#form")})
- [Announcements](${absoluteUrl("/announcements/")})

## Frequently asked questions

${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## Guides

${posts.map((p) => `- [${p.title}](${absoluteUrl(`/${p.slug}/`)}): ${p.description}`).join("\n")}
`;

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
