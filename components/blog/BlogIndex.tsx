import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/Blocks";
import BlogList, { type Row } from "@/components/blog/BlogList";
import Icon from "@/components/shared/Icon";
import { formatDate, getBlogPosts, getCategories, type Post } from "@/lib/posts";
import { BUSINESS } from "@/lib/site";
import styles from "./BlogIndex.module.css";

/** Three guides shown under "Start here" (picked as good first reads for managers). */
// the first three that are published are shown (articles in content/drafts are skipped)
const START_HERE = ["true-pallet-cost", "how-to-write-a-pallet-rfq", "do-canada-to-u-s-wood-pallets-need-ispm-15-stamps", "does-a-3000-lb-machine-need-a-3000-lb-pallet"];

/** Blog home and category pages (owner's pick D, 2026-11-30): article list with a sidebar (search, topics, start here, follow). */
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
  const rows: Row[] = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    categorySlug: p.categorySlug,
    date: p.date,
    dateLabel: formatDate(p.date),
    minutes: p.readingMinutes,
    image: p.image,
    imageAlt: p.imageAlt,
    hasImage: p.hasImage,
  }));
  const all = getBlogPosts();
  const start = START_HERE.map((s) => all.find((p) => p.slug === s)).filter((p): p is Post => !!p).slice(0, 3);
  const cats = getCategories();

  const aside = (
    <>
      <nav className={styles.box} aria-labelledby="topics-title">
        <h2 id="topics-title" className={styles.boxTitle}>Topics</h2>
        <ul className={styles.topics}>
          <li>
            <Link href="/blogs-geopallet/" aria-current={current ? undefined : "page"}>
              <span>All articles</span>
              <span>{all.length}</span>
            </Link>
          </li>
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}/`} aria-current={current === c.slug ? "page" : undefined}>
                <span>{c.name}</span>
                <span>{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.box}>
        <h2 className={styles.boxTitle}>Start here</h2>
        <ol className={styles.start}>
          {start.map((p, i) => (
            <li key={p.slug}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <Link href={`/${p.slug}/`}>{p.title}</Link>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.box}>
        <h2 className={styles.boxTitle}>Follow Geo Pallet</h2>
        <p className={styles.followText}>New articles and videos on our channels.</p>
        <ul className={styles.social}>
          {BUSINESS.social.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                <Icon name={s.icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return (
    <>
      <section className={styles.head}>
        <div className={`container ${styles.wrap}`}>
          <Breadcrumbs items={crumbs} />
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.intro}>{intro}</p>
        </div>
      </section>
      <section className={styles.list} aria-label="Articles">
        <div className={`container ${styles.wrap}`}>
          <BlogList rows={rows} aside={aside} />
        </div>
      </section>
    </>
  );
}
