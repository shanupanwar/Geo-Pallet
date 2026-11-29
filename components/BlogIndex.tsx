import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Blocks";
import Icon from "@/components/Icon";
import PostCard from "@/components/PostCard";
import { formatDate, getCategories, type Post } from "@/lib/posts";
import { BUSINESS } from "@/lib/site";
import styles from "./BlogIndex.module.css";

/** Blog home and category pages: heading, category tabs, one featured article, then the rest in a grid. */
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
  const [first, ...rest] = posts;
  return (
    <>
      <section className={styles.head}>
        <div className="container">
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
        <div className="container">
          {first ? (
            <article className={styles.featured}>
              <Link href={`/${first.slug}/`} className={styles.featuredMedia} tabIndex={-1} aria-hidden="true">
                <Image src={first.image} alt="" width={1200} height={675} sizes="(max-width: 900px) 100vw, 640px" priority className={first.hasImage ? undefined : styles.noImage} />
              </Link>
              <div>
                <p className={styles.kicker}>
                  <span>Latest</span> {first.category}
                </p>
                <h2 className={styles.featuredTitle}>
                  <Link href={`/${first.slug}/`}>{first.title}</Link>
                </h2>
                <p className={styles.desc}>{first.description}</p>
                <p className={styles.meta}>
                  <time dateTime={first.date}>{formatDate(first.date)}</time> · {first.readingMinutes} min read
                </p>
                <Link href={`/${first.slug}/`} className={styles.read}>
                  Read article →
                </Link>
              </div>
            </article>
          ) : null}
          {rest.length ? (
            <div className={styles.grid}>
              {rest.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          ) : null}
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
