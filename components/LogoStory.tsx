import Image from "next/image";
import Link from "next/link";
import { Leaf, Mountain, TrendingUp } from "lucide-react";
import { Breadcrumbs, Eyebrow } from "./Blocks";
import Icon from "./Icon";
import LiteYouTube from "./LiteYouTube";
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
    pairs: [
      ["Faith", "Trust"],
      ["Charity", "Kindness"],
      ["Hope", "Confidence"],
    ],
  },
];

const VALUES = [
  { name: "Trust", text: "In the strength of the Canadian pallet industry and in every pallet we ship." },
  { name: "Kindness", text: "Giving back to the community we work in." },
  { name: "Confidence", text: "In a greener, more responsible future for our industry." },
];

export default function LogoStory({ title, crumbs }: { title: string; crumbs: { name: string; path: string }[] }) {
  return (
    <article className={styles.page}>
      <header className={`container ${styles.head}`}>
        <Breadcrumbs items={crumbs} />
        <Eyebrow>Our Logo</Eyebrow>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>Every part of our logo stands for something: where we come from, how we grow, and the values we keep.</p>
        <Image src={BUSINESS.logo} alt="Geo Pallet Ltd. logo: maple leaf, growth graph and three peaks" width={814} height={307} className={styles.logo} priority />
      </header>

      <div className={`container ${styles.videoWrap}`}>
        <LiteYouTube id="dc6iyPsnslM" title="The story behind the Geo Pallet logo" className={styles.video} />
      </div>

      <section className={`container ${styles.chapters}`} aria-label="The three parts of the logo">
        {CHAPTERS.map(({ icon: I, name, kicker, text, pairs }, i) => (
          <div key={name} className={`${styles.chapter} ${i % 2 ? styles.flip : ""} reveal`}>
            <div className={styles.mark}>
              <span className={styles.no}>0{i + 1}</span>
              <I className={styles.icon} strokeWidth={1.25} aria-hidden="true" />
              <p className={styles.kicker}>{kicker}</p>
              <h2 className={styles.h2}>{name}</h2>
            </div>
            <div className={styles.text}>
              {text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {pairs ? (
                <ul className={styles.pairs}>
                  {pairs.map(([from, to]) => (
                    <li key={from}>
                      <span>{from}</span>
                      <Icon name="arrowRight" />
                      <strong>{to}</strong>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.values} aria-labelledby="values-title">
        <div className="container">
          <h2 id="values-title" className={styles.valuesTitle}>
            What our logo stands for today
          </h2>
          <ul className={styles.valueList}>
            {VALUES.map((v) => (
              <li key={v.name} className="reveal">
                <strong>{v.name}</strong>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.close}>Like the Three Sisters, we aim to stand strong and reliable for our customers, year after year.</p>
          <Link href="/about/" className={styles.link}>
            Read our story on the About page <Icon name="arrowRight" />
          </Link>
        </div>
      </section>
    </article>
  );
}
