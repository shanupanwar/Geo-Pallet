import Image from "next/image";
import Link from "next/link";
import { Leaf, Mountain, TrendingUp } from "lucide-react";
import { Breadcrumbs, Eyebrow } from "@/components/shared/Blocks";
import Icon from "@/components/shared/Icon";
import LiteYouTube from "@/components/shared/LiteYouTube";
import { BUSINESS } from "@/lib/site";
import styles from "./LogoStory.module.css";

/**
 * "The Journey of the Geo Pallet Ltd. Logo" (/geo-pallet-logo/), owner's pick A, 2026-12-07: full-width story page instead
 * of the plain article (no empty right side). Logo + video, three chapters in alternating rows, then the three values.
 * Facts come from the owner's original post only (Maple Leaf, growth graph, Three Sisters peaks; Faith/Charity/Hope →
 * Trust/Kindness/Confidence).
 */
const CHAPTERS = [
  {
    icon: Leaf,
    name: "The Maple Leaf",
    kicker: "Where we come from",
    text: [
      "Geo Pallet started in British Columbia, and the Maple Leaf stands for those Canadian roots in forestry and manufacturing.",
      "It is also a promise: Canadian-made quality. Strong, reliable wooden pallets for customers at home and abroad.",
    ],
  },
  {
    icon: TrendingUp,
    name: "The Growth Graph",
    kicker: "Growing with Canada",
    text: [
      "As Geo Pallet grew, an upward graph joined the leaf.",
      "It shows our part in Canada's economy: the pallets we build keep goods moving for many industries, and we grow as they grow.",
    ],
  },
  {
    icon: Mountain,
    name: "The Three Peaks",
    kicker: "Values that stand tall",
    text: [
      "The peaks are inspired by the Three Sisters mountains in Alberta: Big Sister (Faith), Middle Sister (Charity) and Little Sister (Hope).",
      "They also remind us to respect the forests our wood comes from.",
    ],
  },
];

const VALUES = [
  { from: "Faith", name: "Trust", text: "In the strength of the Canadian pallet industry and in every pallet we ship." },
  { from: "Charity", name: "Kindness", text: "Giving back to the community we work in." },
  { from: "Hope", name: "Confidence", text: "In a greener, more responsible future for our industry." },
];

export default function LogoStory({ title, crumbs }: { title: string; crumbs: { name: string; path: string }[] }) {
  return (
    <article className={styles.page}>
      <div className="container">
        <Breadcrumbs items={crumbs} />
        {/* Top: title, intro and logo left, video right (compact, owner 2026-12-07: less empty space) */}
        <header className={styles.top}>
          <div>
            <Eyebrow>Our Logo</Eyebrow>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lead}>Every part of our logo stands for something: where we come from, how we grow, and the values we keep.</p>
            <Image src={BUSINESS.logo} alt="Geo Pallet Ltd. logo: maple leaf, growth graph and three peaks" width={814} height={307} className={styles.logo} priority />
          </div>
          <LiteYouTube id="dc6iyPsnslM" title="The story behind the Geo Pallet logo" className={styles.video} />
        </header>

        {/* The three parts side by side */}
        <section className={styles.chapters} aria-label="The three parts of the logo">
          {CHAPTERS.map(({ icon: I, name, kicker, text }, i) => (
            <div key={name} className={`${styles.chapter} reveal`}>
              <div className={styles.mark}>
                <span className={styles.no}>0{i + 1}</span>
                <I className={styles.icon} strokeWidth={1.25} aria-hidden="true" />
              </div>
              <p className={styles.kicker}>{kicker}</p>
              <h2 className={styles.h2}>{name}</h2>
              {text.map((t) => (
                <p key={t} className={styles.text}>
                  {t}
                </p>
              ))}
            </div>
          ))}
        </section>

        {/* Values: the Three Sisters' names and what they became for us */}
        <section className={styles.values} aria-labelledby="values-title">
          <h2 id="values-title" className={styles.valuesTitle}>
            What our logo stands for today
          </h2>
          <ul className={styles.valueList}>
            {VALUES.map((v) => (
              <li key={v.name} className="reveal">
                <span className={styles.from}>
                  {v.from} <Icon name="arrowRight" />
                </span>
                <strong>{v.name}</strong>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.close}>
            Like the Three Sisters, we aim to stand strong and reliable for our customers, year after year.{" "}
            <Link href="/about/" className={styles.link}>
              Read our story on the About page <Icon name="arrowRight" />
            </Link>
          </p>
        </section>
      </div>
    </article>
  );
}
