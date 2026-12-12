import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";
import { BLOG_CATEGORIES, categoryName } from "./blog-categories";
import { BASE_PATH } from "./site";

/**
 * Blog articles live in content/posts/<slug>.md. The file name is the web address:
 * content/posts/2-way-pallets.md -> /2-way-pallets/
 * To publish a new article, add a file with the same front matter as the others and merge to main.
 *
 * Unpublished articles wait in content/drafts/ (owner, 2026-12-13: publish a few at a time, not all at once).
 * They are not built into the site. Links to a draft from a live article show as plain text until it is published.
 */
const DIR = path.join(process.cwd(), "content", "posts");
const DRAFTS = path.join(process.cwd(), "content", "drafts");
const draftSlugs = new Set(
  fs.existsSync(DRAFTS) ? fs.readdirSync(DRAFTS).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")) : [],
);
export const DEFAULT_POST_IMAGE = "/blog-default.svg";

export type Post = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  date: string;
  updated: string;
  category: string;
  categorySlug: string;
  categories: string[];
  image: string;
  imageAlt: string;
  hasImage: boolean;
  html: string;
  readingMinutes: number;
  excerpt: string;
  /** Questions and answers shown at the end of the article (and sent to Google as FAQPage). */
  faq: { q: string; a: string }[];
  /** Short bullet list shown near the top. */
  takeaways: string[];
  /** "Before you order" checklist shown after the article. */
  checklist: string[];
  /** Who the article is for, e.g. "Procurement managers". */
  audience?: string;
  /** YouTube video id from our channel, shown after the article. */
  video?: string;
  videoTitle?: string;
  /** H2 sections, for the "In this article" list. */
  toc: { id: string; text: string }[];
};

const slugify = (t: string) =>
  t
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

const YT = /^https?:\/\/(?:www\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})\S*$/;

function renderer(toc: { id: string; text: string }[]) {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading(token: Tokens.Heading) {
        const html = this.parser.parseInline(token.tokens);
        // The article title is the page's only H1, so a "#" inside an article becomes an H2.
        const level = Math.min(Math.max(token.depth, 2), 4);
        if (level === 2) {
          let id = slugify(html) || `section-${toc.length + 1}`;
          if (toc.some((t) => t.id === id)) id = `${id}-${toc.length + 1}`;
          toc.push({
            id,
            text: html
              .replace(/<[^>]+>/g, "")
              .replace(/&quot;/g, '"')
              .replace(/&#39;|&apos;/g, "'")
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">"),
          });
          return `<h2 id="${id}">${html}</h2>\n`;
        }
        return `<h${level}>${html}</h${level}>\n`;
      },
      paragraph(token: Tokens.Paragraph) {
        const raw = token.raw.trim();
        const yt = raw.match(YT);
        if (yt) {
          // Light video: a picture until clicked (keeps pages fast). Hydrated by components/shared/VideoFacade.
          return `<div class="yt" data-yt="${yt[1]}"><img src="https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg" alt="Video" loading="lazy" width="480" height="360"><button type="button" class="yt-play" aria-label="Play video"></button></div>\n`;
        }
        return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
      },
      link(token: Tokens.Link) {
        const text = this.parser.parseInline(token.tokens);
        // a link to an article still in content/drafts: plain text for now (comes back when the article is published)
        const slug = token.href.match(/^\/([^/#?]+)\/?(?:[#?].*)?$/)?.[1];
        if (slug && draftSlugs.has(slug)) return text;
        const href = token.href.startsWith("/") ? `${BASE_PATH}${token.href}` : token.href;
        const external = /^https?:/.test(href);
        return `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
      },
      image(token: Tokens.Image) {
        const src = token.href.startsWith("/") ? `${BASE_PATH}${token.href}` : token.href;
        return `<img src="${src}" alt="${token.text.replace(/"/g, "&quot;")}" loading="lazy" decoding="async">`;
      },
      table(token: Tokens.Table) {
        const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join("");
        const body = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`).join("");
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
      },
    },
  });
  return md;
}

/** A list from the front matter as plain text. A line like "Route: local" without quotes is read by YAML as
 * { Route: "local" }; turn it back into text so it never shows as "[object Object]". */
function listOfText(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) =>
    x && typeof x === "object" ? Object.entries(x as Record<string, unknown>).map(([k, val]) => `${k}: ${String(val)}`).join(", ") : String(x),
  );
}

let cache: Post[] | null = null;

export function getAllPosts(): Post[] {
  if (cache && process.env.NODE_ENV === "production") return cache; // in development, always re-read so edits show at once
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      const words = content.split(/\s+/).filter(Boolean).length;
      const plain = content.replace(/^#.*$/gm, "").replace(/[*_>#`[\]()|-]/g, " ").replace(/https?:\S+/g, "").replace(/\s+/g, " ").trim();
      const image = data.image ? String(data.image) : DEFAULT_POST_IMAGE;
      const toc: { id: string; text: string }[] = [];
      const html = renderer(toc).parse(content) as string;
      const catSlug = String(data.categorySlug || "uncategorized");
      return {
        slug,
        title: String(data.title),
        seoTitle: String(data.seoTitle || data.title),
        description: String(data.description || plain.slice(0, 155)),
        date: String(data.date),
        updated: String(data.updated || data.date),
        category: categoryName(catSlug),
        categorySlug: catSlug,
        categories: [catSlug],
        image,
        imageAlt: String(data.imageAlt || data.title),
        hasImage: Boolean(data.image),
        html,
        readingMinutes: Math.max(1, Math.round(words / 220)),
        excerpt: plain.split(" ").slice(0, 10).join(" ") + " ...",
        faq: ((data.faq as { q: string; a: string }[]) || []).map((f) => ({ q: String(f.q), a: String(f.a) })),
        takeaways: listOfText(data.takeaways),
        checklist: listOfText(data.checklist),
        audience: data.audience ? String(data.audience) : undefined,
        video: data.video ? String(data.video) : undefined,
        videoTitle: data.videoTitle ? String(data.videoTitle) : undefined,
        toc,
      } satisfies Post;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** Articles shown on the Blogs page: everything except "Uncategorized"-only posts (same rule as the WordPress site). */
export function getBlogPosts(): Post[] {
  return getAllPosts().filter((p) => p.categorySlug !== "uncategorized");
}

/** Categories that have at least one article, in the fixed order of BLOG_CATEGORIES. */
export function getCategories(): { slug: string; name: string; intro: string; count: number }[] {
  const posts = getBlogPosts();
  return BLOG_CATEGORIES.map((c) => ({ ...c, count: posts.filter((p) => p.categorySlug === c.slug).length })).filter((c) => c.count > 0);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });
}
