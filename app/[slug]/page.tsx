import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/Blocks";
import JsonLd from "@/components/shared/JsonLd";
import PostCard from "@/components/blog/PostCard";
import Icon from "@/components/shared/Icon";
import { Check } from "lucide-react";
import { ArticleContents } from "@/components/blog/ArticleRail";
import LiteYouTube from "@/components/shared/LiteYouTube";
import LogoStory from "@/components/blog/LogoStory";
import VideoFacade from "@/components/shared/VideoFacade";
import { formatDate, getAllPosts, getBlogPosts, getCategories, getPost } from "@/lib/posts";
import { REDIRECTS } from "@/lib/redirects";
import CfiaLine from "@/components/shared/CfiaLine";
import { articleLd, breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, COMPANY, absoluteUrl, withBase } from "@/lib/site";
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
  const contents = [
    ...post.toc,
    ...(post.checklist.length ? [{ id: "checklist", text: "Checklist" }] : []),
    ...(post.faq.length ? [{ id: "faq", text: "Frequently asked questions" }] : []),
  ];

  const ld = [
    articleLd({
      title: post.title,
      description: post.description,
      path: `/${post.slug}/`,
      image: post.image,
      published: post.date,
      modified: post.updated,
    }),
    breadcrumbLd(crumbs),
  ];
  // The logo story has its own full-width layout (owner's pick A, 2026-12-07)
  if (post.slug === "geo-pallet-logo") {
    return (
      <>
        <LogoStory title={post.title} crumbs={crumbs} />
        <JsonLd data={ld} />
      </>
    );
  }

  return (
    <>
      <article className={styles.page}>
        <header className={`container ${styles.wrap} ${styles.head}`}>
          <Breadcrumbs items={crumbs} />
          {inBlog ? (
            <Link href={`/category/${post.categorySlug}/`} className={styles.cat}>
              {post.category}
            </Link>
          ) : null}
          <h1 className={styles.title}>{post.title}</h1>
          <p className={styles.lead}>{post.description}</p>
          <dl className={styles.facts}>
            {post.audience ? (
              <div>
                <dt>Written for</dt>
                <dd>{post.audience}</dd>
              </div>
            ) : null}
            <div>
              <dt>Published</dt>
              <dd>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </dd>
            </div>
            <div>
              <dt>Reading time</dt>
              <dd>{post.readingMinutes} min</dd>
            </div>
            {/* a named author once the owner gives one (COMPANY.author in lib/site.ts); until then the company */}
            <div>
              <dt>{COMPANY.author.name ? "Written by" : "Published by"}</dt>
              <dd>{COMPANY.author.name || "Geo Pallet Ltd."}</dd>
            </div>
          </dl>
          {/* export articles: the CFIA registration line (shows nothing until the number is set) */}
          {post.categorySlug === "export-compliance" ? <CfiaLine /> : null}
        </header>

        {post.hasImage ? (
          <div className={`container ${styles.wrap}`}>
            <Image src={post.image} alt={post.imageAlt} width={1400} height={600} priority sizes="(max-width: 1140px) 100vw, 1100px" className={styles.featured} />
          </div>
        ) : null}

        <div className={`container ${styles.wrap} ${styles.layout}`}>
          <div className={styles.main} id="article-body">
            {contents.length > 2 ? (
              <details className={styles.tocMobile}>
                <summary>In this article</summary>
                <ArticleContents items={contents} />
              </details>
            ) : null}

            {post.takeaways.length ? (
              <aside className={styles.takeaways} aria-labelledby="takeaways-title">
                <h2 id="takeaways-title" className={styles.kicker}>Key takeaways</h2>
                <ol>
                  {post.takeaways.map((t, i) => (
                    <li key={t}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </aside>
            ) : null}

            <div className={`prose ${styles.prose}`} dangerouslySetInnerHTML={{ __html: post.html }} />
            <VideoFacade />

            {post.checklist.length ? (
              <section className={styles.checklist} id="checklist" aria-labelledby="checklist-title">
                <h2 id="checklist-title" className={styles.sectionTitle}>Checklist</h2>
                <ul>
                  {post.checklist.map((c) => (
                    <li key={c}>
                      <Check strokeWidth={2.2} aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {post.video ? (
              <section className={styles.video} aria-labelledby="video-title">
                <h2 id="video-title" className={styles.sectionTitle}>
                  Watch: {post.videoTitle || "from our YouTube channel"}
                </h2>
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

            <aside className={styles.about} aria-labelledby="about-title">
              <div className={styles.aboutMain}>
                <Image src={BUSINESS.logo} alt="Geo Pallet Ltd. logo" width={120} height={60} className={styles.aboutLogo} />
                <div>
                  <h2 id="about-title" className={styles.aboutTitle}>About Geo Pallet Ltd.</h2>
                  <p className={styles.aboutText}>
                    Wooden pallet manufacturer in Surrey and Langley, BC. New, recycled and custom pallets, skids and crates, heat-treated pallets with the
                    ISPM 15 mark, and delivery across the Lower Mainland.
                  </p>
                  <p className={styles.aboutActions}>
                    <Link href="/#form" className="btn">
                      Get a Quote
                    </Link>
                    <a href={`tel:${BUSINESS.phones[0].tel}`} className={styles.aboutPhone}>
                      {BUSINESS.phones[0].label}
                    </a>
                  </p>
                </div>
              </div>
              <div className={styles.aboutFollow}>
                <span>Follow us</span>
                <ul className={styles.social} aria-label="Geo Pallet on social media">
                  {BUSINESS.social.map((s) => (
                    <li key={s.name}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                        <Icon name={s.icon} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {contents.length > 2 ? (
            <aside className={styles.rail} aria-label="In this article">
              <p className={styles.kicker}>In this article</p>
              <ArticleContents items={contents} />
            </aside>
          ) : null}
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
