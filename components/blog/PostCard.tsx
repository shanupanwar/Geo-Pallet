import Image from "next/image";
import Link from "next/link";
import { formatDate, type Post } from "@/lib/posts";
import styles from "./PostCard.module.css";

/** Article card used on the Blogs page, category pages and "Related articles". */
export default function PostCard({ post, compact = false, headingLevel = 2 }: { post: Post; compact?: boolean; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className={`${styles.card} reveal`}>
      <Link href={`/${post.slug}/`} className={styles.media} tabIndex={-1} aria-hidden="true">
        <Image
          src={post.image}
          alt={post.imageAlt}
          width={768}
          height={432}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 380px"
          className={post.hasImage ? undefined : styles.noImage}
        />
      </Link>
      <p className={styles.cat}>{post.category}</p>
      <H className={styles.title}>
        <Link href={`/${post.slug}/`}>{post.title}</Link>
      </H>
      {compact ? null : <p className={styles.desc}>{post.description}</p>}
      <p className={styles.meta}>
        <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
      </p>
    </article>
  );
}
