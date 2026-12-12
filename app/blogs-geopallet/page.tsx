import BlogIndex from "@/components/blog/BlogIndex";
import JsonLd from "@/components/shared/JsonLd";
import { getBlogPosts } from "@/lib/posts";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Pallet Insights for Managers: Guides & Articles | Geo Pallet",
  description:
    "Practical pallet articles for operations, procurement, logistics and warehouse managers: true pallet cost, supply, automation, ISPM 15 export and heavy machinery.",
  path: "/blogs-geopallet/",
});

export default function BlogsPage() {
  const posts = getBlogPosts();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs-geopallet/" },
  ];
  return (
    <>
      <BlogIndex
        title="Pallet Insights & Guides"
        intro="Practical articles for operations, procurement, logistics and warehouse managers, from the team that builds your pallets."
        posts={posts}
        crumbs={crumbs}
      />
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Pallet Insights & Guides",
            url: absoluteUrl("/blogs-geopallet/"),
            blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: absoluteUrl(`/${p.slug}/`), datePublished: p.date })),
          },
        ]}
      />
    </>
  );
}
