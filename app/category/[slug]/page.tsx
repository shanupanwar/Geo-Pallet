import { notFound } from "next/navigation";
import BlogIndex from "@/components/blog/BlogIndex";
import JsonLd from "@/components/shared/JsonLd";
import { CATEGORY_MOVED } from "@/lib/blog-categories";
import { getBlogPosts, getCategories } from "@/lib/posts";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl, withBase } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...getCategories().map((c) => ({ slug: c.slug })), ...Object.keys(CATEGORY_MOVED).map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  if (CATEGORY_MOVED[slug]) {
    const to = `/category/${CATEGORY_MOVED[slug]}/`;
    return { title: "Moved", alternates: { canonical: absoluteUrl(to) }, robots: { index: false, follow: true } };
  }
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) return {};
  return pageMetadata({
    title: `${cat.name} Articles | Geo Pallet`,
    description: `${cat.intro} Practical pallet articles from Geo Pallet Ltd. for managers across British Columbia.`,
    path: `/category/${cat.slug}/`,
  });
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  if (CATEGORY_MOVED[slug]) {
    const href = withBase(`/category/${CATEGORY_MOVED[slug]}/`);
    return (
      <section className="section">
        <meta httpEquiv="refresh" content={`0;url=${href}`} />
        <div className="container narrow center">
          <p className="lead">
            This page has moved. <a href={href}>Continue to the new page</a>.
          </p>
        </div>
      </section>
    );
  }
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) notFound();
  const posts = getBlogPosts().filter((p) => p.categorySlug === slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs-geopallet/" },
    { name: cat.name, path: `/category/${slug}/` },
  ];
  return (
    <>
      <BlogIndex title={cat.name} intro={cat.intro} posts={posts} current={slug} crumbs={crumbs} />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
