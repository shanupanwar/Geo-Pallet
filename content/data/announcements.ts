/**
 * Announcements & Updates page (owner, 2026-11-30): only communities Geo Pallet is linked with, events it takes
 * part in, and company updates. Facts come from Geo Pallet's own Facebook/YouTube posts. Shown by `priority` (owner,
 * 2026-12-09: business news first: nailing line, MP visit, memberships, then community sponsorships), then newest first.
 * kind: "Community" | "Company update" | "Membership"
 */
export type Announcement = {
  id: string;
  date: string; // ISO date, used for sorting and <time>
  dateLabel: string; // what visitors see (use a month or season when the exact day is not known)
  kind: "Community" | "Company update" | "Membership";
  title: string;
  text: string[];
  points?: string[];
  video?: { id: string; title: string };
  /** A picture from the post (e.g. a campaign poster). Write the full /wp-content/uploads/… path so it gets optimized. */
  image?: { src: string; alt: string; width: number; height: number };
  link?: { href: string; label: string };
  /** order on the page: 1 comes first */
  priority: number;
};

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "shaukat-khanum-2026",
    priority: 4,
    date: "2026-10-28",
    dateLabel: "October 28, 2026",
    kind: "Community",
    title: "Platinum Sponsor of the Shaukat Khanum breast cancer awareness campaign",
    text: [
      "Geo Pallet Ltd. was honoured to support Shaukat Khanum Memorial Cancer Hospital and Research Centre as a Platinum Sponsor of its breast cancer awareness campaign.",
      "The campaign brings strength, care and hope to patients, survivors and their families. We are grateful to the hospital for giving us the opportunity to be part of something that truly makes a difference.",
    ],
    image: {
      src: "/wp-content/uploads/2026/10/geo-pallet-shaukat-khanum-breast-cancer-awareness-platinum-sponsor.jpg",
      alt: "Together for a Cause That Matters: Geo Pallet Ltd. thanks Shaukat Khanum Memorial Cancer Hospital and Research Centre for the opportunity to be a Platinum Sponsor",
      width: 1440,
      height: 1440,
    },
    link: { href: "https://www.facebook.com/photo/?fbid=1679099240894044", label: "See the post on Facebook" },
  },
  {
    id: "automated-nailing-line-2026",
    priority: 1,
    date: "2026-10-15",
    dateLabel: "Fall 2026",
    kind: "Company update",
    title: "New automated pallet nailing line in operation",
    text: [
      "We have added a new automated pallet nailing line, the Woodpecker, to support high-volume and commercial customers across British Columbia.",
    ],
    points: [
      "Consistent board placement and controlled nailing, for fewer handling issues in automated warehouses",
      "Builds pallets with up to 5 stringers and sizes up to 108″ × 70″",
      "Up to 1,200+ standard pallets per day on this line, and about 3,000 pallets per day across our operation",
    ],
    video: { id: "RznO46fOIYs", title: "Inside our new pallet nailing line" },
  },
  {
    id: "mp-visit-2025",
    priority: 2,
    date: "2025-06-01",
    dateLabel: "2025",
    kind: "Community",
    title: "Visit from Surrey Centre MP Randeep Sarai",
    text: ["Randeep Sarai, Member of Parliament for Surrey Centre, visited the Geo Pallet yard in Surrey to meet our team and see our work."],
    video: { id: "BG4iUXdbKho", title: "Randeep Sarai at Geo Pallet Surrey" },
  },
  {
    id: "memberships",
    priority: 3,
    date: "2025-01-01",
    dateLabel: "Ongoing",
    kind: "Membership",
    title: "Member of the CWPCA and NWPCA",
    text: [
      "Geo Pallet Ltd. is a member of the Canadian Wood Pallet & Container Association (CWPCA) and the National Wooden Pallet & Container Association (NWPCA), the industry associations for wood pallet and container makers in Canada and North America.",
    ],
    link: { href: "https://www.canadianpallets.com", label: "Visit the CWPCA" },
  },
];
