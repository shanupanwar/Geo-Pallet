import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Blocks";
import JsonLd from "@/components/JsonLd";
import PostCard from "@/components/PostCard";
import Icon from "@/components/Icon";
import LiteYouTube from "@/components/LiteYouTube";
import VideoFacade from "@/components/VideoFacade";
import { formatDate, getAllPosts, getBlogPosts, getCategories, getPost } from "@/lib/posts";
import { REDIRECTS } from "@/lib/redirects";
import { articleLd, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl, BUSINESS, withBase } from "@/lib/site";
import styles from "./post.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...getAllPosts().map((p) => ({ slug: p.slug })), ...Object.keys(REDIRECTS).map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  if (REDIRECTS[slug]) {
    return { title: "Moved", alternates: { canonical: absoluteUrl(REDIRECTS[slug]) }, robots: { index: false, follow: true } };
  }
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.seoTitle,
    description: post.description,
    path: `/${post.slug}/`,
    image: post.hasImage ? post.image : undefined,
    imageAlt: post.imageAlt,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated,
  });
}

/** Forwarding page for an old address. */
function Moved({ to }: { to: string }) {
  const href = withBase(to);
  return (
    <section className="section">
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(href)} + location.hash)` }} />
      <div className="container narrow center">
        <p className="lead">
          This page has moved. <a href={href}>Continue to the new page</a>.
        </p>
      </div>
    </section>
  );
}

export default async function PostPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  if (REDIRECTS[slug]) return <Moved to={REDIRECTS[slug]} />;
  const post = getPost(slug);
  if (!post) notFound();
  const all = getBlogPosts().filter((p) => p.slug !== post.slug);
  const related = [...all.filter((p) => p.categorySlug === post.categorySlug), ...all.filter((p) => p.categorySlug !== post.categorySlug)].slice(0, 3);
  const inBlog = getCategories().some((c) => c.slug === post.categorySlug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs-geopallet/" },
    ...(inBlog ? [{ name: post.category, path: `/category/${post.categorySlug}/` }] : []),
    { name: post.title, path: `/${post.slug}/` },
  ];
  const contents = [...post.toc, ...(post.faq.length ? [{ id: "faq", text: "Frequently asked questions" }] : [])];

  return (
    <>
      <article className={styles.page}>
        <header className={`container ${styles.head}`}>
          <Breadcrumbs items={crumbs} />
          {inBlog ? (
            <Link href={`/category/${post.categorySlug}/`} className={styles.cat}>
              {post.category}
            </Link>
          ) : null}
          <h1 className={styles.title}>{post.title}</h1>
          <p className={styles.lead}>{post.description}</p>
          <p className={styles.meta}>
            <span>By {BUSINESS.name}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated.slice(0, 10) !== post.date.slice(0, 10) ? (
              <span>
                Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </span>
            ) : null}
            <span>{post.readingMinutes} min read</span>
          </p>
        </header>

        <div className={`container ${styles.body}`}>
          {post.hasImage ? (
            <Image src={post.image} alt={post.imageAlt} width={1200} height={675} priority sizes="(max-width: 860px) 100vw, 820px" className={styles.featured} />
          ) : null}

          {contents.length > 2 ? (
            <nav className={styles.toc} aria-labelledby="toc-title">
              <h2 id="toc-title" className={styles.boxTitle}>In this article</h2>
              <ol>
                {contents.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>{t.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          {post.takeaways.length ? (
            <aside className={styles.takeaways} aria-labelledby="takeaways-title">
              <h2 id="takeaways-title" className={styles.boxTitle}>Key takeaways</h2>
              <ul>
                {post.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </aside>
          ) : null}

          <div className={`prose ${styles.prose}`} dangerouslySetInnerHTML={{ __html: post.html }} />
          <VideoFacade />

          {post.video ? (
            <section className={styles.video} aria-labelledby="video-title">
              <h2 id="video-title" className={styles.sectionTitle}>Watch: {post.videoTitle || "from our YouTube channel"}</h2>
              <LiteYouTube id={post.video} title={post.videoTitle || post.title} />
            </section>
          ) : null}

          {post.faq.length ? (
            <section className={styles.faq} id="faq" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className={styles.sectionTitle}>Frequently asked questions</h2>
              {post.faq.map((f) => (
                <details key={f.q}>
                  <summary>
                    <h3>{f.q}</h3>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
          ) : null}

          <aside className={styles.help} aria-label="Talk to Geo Pallet">
            <p>
              Questions about your own pallets? Call <a href={`tel:${BUSINESS.phones[0].tel}`}>{BUSINESS.phones[0].label}</a> or{" "}
              <Link href="/#form">get a quote</Link>.
            </p>
          </aside>

          <div className={styles.follow}>
            <span>Follow Geo Pallet</span>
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
      </article>

      {related.length ? (
        <section className={`section ${styles.more}`} aria-labelledby="more-title">
          <div className="container">
            <h2 id="more-title" className={styles.moreTitle}>Related articles</h2>
            <div className={styles.related}>
              {related.map((p) => (
                <PostCard key={p.slug} post={p} compact headingLevel={3} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <JsonLd
        data={[
          articleLd({
            title: post.title,
            description: post.description,
            path: `/${post.slug}/`,
            image: post.image,
            published: post.date,
            modified: post.updated,
            category: post.category,
          }),
          breadcrumbLd(crumbs),
          ...(post.faq.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
