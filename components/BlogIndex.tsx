import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Blocks";
import Icon from "@/components/Icon";
import { formatDate, getCategories, type Post } from "@/lib/posts";
import { BUSINESS } from "@/lib/site";
import styles from "./BlogIndex.module.css";

/** Blog home and category pages (owner's pick B, calm list): heading, category tabs, then one row per article. */
export default function BlogIndex({
  title,
  intro,
  posts,
  current,
  crumbs,
}: {
  title: string;
  intro: string;
  posts: Post[];
  current?: string;
  crumbs: { name: string; path: string }[];
}) {
  return (
    <>
      <section className={styles.head}>
        <div className={`container ${styles.wrap}`}>
          <Breadcrumbs items={crumbs} />
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.intro}>{intro}</p>
          <nav aria-label="Article categories" className={styles.tabs}>
            <Link href="/blogs-geopallet/" aria-current={current ? undefined : "page"}>
              All
            </Link>
            {getCategories().map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}/`} aria-current={current === c.slug ? "page" : undefined}>
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className={styles.list} aria-label="Articles">
        <div className={`container ${styles.wrap}`}>
          <ol className={styles.rows}>
            {posts.map((p) => (
              <li key={p.slug}>
                <article className={styles.row}>
                  <div className={styles.rowText}>
                    <p className={styles.rowMeta}>
                      <Link href={`/category/${p.categorySlug}/`} className={styles.rowCat}>
                        {p.category}
                      </Link>
                      <time dateTime={p.date}>{formatDate(p.date)}</time>
                      <span>{p.readingMinutes} min read</span>
                    </p>
                    <h2 className={styles.rowTitle}>
                      <Link href={`/${p.slug}/`}>{p.title}</Link>
                    </h2>
                    <p className={styles.rowDesc}>{p.description}</p>
                    <Link href={`/${p.slug}/`} className={styles.read} aria-hidden="true" tabIndex={-1}>
                      Read article →
                    </Link>
                  </div>
                  <Link href={`/${p.slug}/`} className={styles.rowMedia} tabIndex={-1} aria-hidden="true">
                    <Image src={p.image} alt="" width={480} height={300} sizes="(max-width: 640px) 90vw, 300px" className={p.hasImage ? undefined : styles.noImage} />
                  </Link>
                </article>
              </li>
            ))}
          </ol>
          <div className={styles.follow}>
            <span>Follow Geo Pallet for new articles and videos</span>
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
    </>
  );
}
