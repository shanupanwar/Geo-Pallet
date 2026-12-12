import Image from "next/image";
import { Eyebrow } from "@/components/shared/Blocks";
import JsonLd from "@/components/shared/JsonLd";
import LiteYouTube from "@/components/shared/LiteYouTube";
import { ANNOUNCEMENTS } from "@/content/data/announcements";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";
import Icon from "@/components/shared/Icon";
import { Breadcrumbs } from "@/components/shared/Blocks";
import styles from "./announcements.module.css";

export const metadata = pageMetadata({
  title: "Announcements & Updates | Geo Pallet Ltd.",
  description:
    "Community involvement, events and company updates from Geo Pallet Ltd., wooden pallet manufacturer in Surrey and Langley, BC.",
  path: "/announcements/",
});

/** Announcements & Updates (owner, 2026-11-30): communities, events and company updates only. Data: content/data/announcements.ts */
export default function AnnouncementsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Announcements & Updates", path: "/announcements/" },
  ];
  const items = [...ANNOUNCEMENTS].sort((a, b) => a.priority - b.priority || (a.date < b.date ? 1 : -1));
  return (
    <>
      <section className={styles.head}>
        <div className={`container ${styles.wrap}`}>
          <Breadcrumbs items={crumbs} />
          <Eyebrow>News</Eyebrow>
          <h1 className={styles.title}>Announcements &amp; Updates</h1>
          <p className={styles.intro}>The communities we support, the events we take part in, and news from our yards in Surrey and Langley.</p>
        </div>
      </section>

      <section className={styles.list} aria-label="Announcements">
        <div className={`container ${styles.wrap}`}>
          <ol className={styles.timeline}>
            {items.map((a) => (
              <li key={a.id} id={a.id} className={styles.item}>
                <div className={styles.when}>
                  <time dateTime={a.date}>{a.dateLabel}</time>
                  <span className={styles.kind}>{a.kind}</span>
                </div>
                <article className={styles.body}>
                  <h2 className={styles.itemTitle}>{a.title}</h2>
                  {a.text.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {a.points ? (
                    <ul className={styles.points}>
                      {a.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  ) : null}
                  {a.image ? (
                    <Image
                      src={a.image.src}
                      alt={a.image.alt}
                      width={a.image.width}
                      height={a.image.height}
                      sizes="(max-width: 700px) 90vw, 420px"
                      className={styles.poster}
                    />
                  ) : null}
                  {a.video ? <LiteYouTube id={a.video.id} title={a.video.title} className={styles.video} /> : null}
                  {a.link ? (
                    <a href={a.link.href} target="_blank" rel="noopener noreferrer" className={styles.more}>
                      {a.link.label} →
                    </a>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>

          <div className={styles.follow}>
            <span>Follow Geo Pallet for the latest news</span>
            <ul>
              {BUSINESS.social.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                    <Icon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
