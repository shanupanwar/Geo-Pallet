# Code map: which files build which page

A guide for whoever takes the site live or works on it later. It lists every page of the website, the files
that build it, and where its words, pictures and settings live. Business owners can skip the file names:
the "What you see" column says what each part is.

The site is **Next.js 16** (App Router), exported as plain static files to GitHub Pages. Folder basics:

| Folder | What is in it |
|---|---|
| `app/` | One folder per page. The folder name is the web address (`app/about/` → `/about/`). Each has `page.tsx` (the page) and usually a `*.module.css` (its styles). |
| `components/` | Building blocks, grouped by the page they belong to (see below). |
| `content/` | Words and data: blog articles (`posts/`), forms (`forms/`), lists such as FAQs and reviews (`data/`). |
| `lib/` | Site-wide settings and helpers (business details, SEO, forms, spam checks). |
| `public/` | Pictures, 3D models, PDFs. Old WordPress picture addresses are kept under `public/wp-content/`. |
| `scripts/` | Tools run at build time (image shrinking, SEO check) or by hand (Blender export, model shrinking). |
| `google-apps-script/` | The form receiver that runs in Geo Pallet's Google account (emails, Google Sheet, uploads). |
| `docs/` | Setup guides (forms, Google reviews) and this map. |

## Change something common

| To change… | Edit |
|---|---|
| Phone, email, addresses, hours, social links, company numbers (founded, pallets a day, clients) | `lib/site.ts` (`BUSINESS`, `COMPANY`) |
| What we make, in buyers' words (read by Google and AI search) | `lib/site.ts` (`BUSINESS.specialties`, `BUSINESS.description`) |
| Industry memberships (CWPCA, NWPCA) | `lib/site.ts` (`MEMBERSHIPS`): About page, memberships section and Google data all use it |
| Google star ratings and review counts | `content/data/testimonials.ts` (`GOOGLE_PROFILES`) |
| Header menu | `lib/site.ts` (`NAV`), drawn by `components/layout/Header.tsx` and `MobileMenu.tsx` |
| A form's questions | `content/forms/<form>.json` (drawn by `components/forms/SchemaForm.tsx`) |
| FAQs | `content/data/faq.ts` |
| Google reviews on the homepage | `content/data/testimonials.ts` (copied by hand, see `docs/GOOGLE-REVIEWS-SETUP.md`) |
| Homepage corner announcement | `content/data/announcement.ts` |
| Announcements page items | `content/data/announcements.ts` |
| Homepage product tiles | `content/data/products.ts` |
| Products page (cards, text, quick facts, buyer's guide links) | `app/custom-pallets-british-columbia/page.tsx` (`PRODUCTS`, `GLANCE`, `GUIDES`) |
| Industries cards | `content/data/industries.ts` |
| Blog articles | `content/posts/<web-address>.md` (categories in `lib/blog-categories.ts`) |
| Old WordPress addresses that forward to new pages | `lib/redirects.ts` |
| Page title / Google description | the `pageMetadata({...})` block at the top of that page's `page.tsx` |

## Every page

### On every page — `app/layout.tsx`
| What you see | Files |
|---|---|
| Header (logo, menu, phone, Get a Quote) | `components/layout/Header.tsx`, `NavLink.tsx`, `MobileMenu.tsx` (phone/iPad menu), `HeaderScroll.tsx` (header style on scroll, same-page jumps), `MenuCloser.tsx` (closes the Products menu after a click) |
| Footer (contact, social icons, newsletter, Announcements / Careers) | `components/layout/Footer.tsx`, `NewsletterForm.tsx` |
| Fade-in of sections | `components/layout/Reveal.tsx` |
| Company details for Google | `components/shared/JsonLd.tsx` + `lib/seo.ts` |

### Home — `/` — `app/page.tsx`, `app/home.module.css`
| What you see | Files |
|---|---|
| Homepage hero (3D products) | `components/home/HeroShowcase.tsx` + `HeroShowcaseScene.tsx` (five 3D products, the middle one comes apart and turns by itself), still picture first (`public/wp-content/uploads/2026/12/geo-pallet-products-row-wide.png` / `-phone.png`, the scene's own first frame), `components/pallet-3d/explode.ts`; models `public/models/*.glb`; shared 3D helpers in `components/pallet-3d/` |
| Corner announcement card | `components/home/AnnouncementCard.tsx`, text in `content/data/announcement.ts` |
| Numbers strip, About, Services and Why-us cards | `components/home/HomeCards.tsx`, `components/shared/YearsSince.tsx` |
| Product tiles | `components/home/ProductTiles.tsx`, data `content/data/products.ts` |
| Industries cards | `components/services/Industries.tsx` (same cards as Services) |
| Reviews, quote section, memberships | `components/shared/Blocks.tsx` (`Testimonials`, `QuoteSection`, `Members`) |
| Short quote form | `components/forms/QuoteForm.tsx` → `SchemaForm.tsx`, questions in `content/forms/quote.json` |
| Phone call/quote bar that hides near the form | `components/home/HideBarNearForm.tsx` |

### About — `/about/` — `app/about/`
| What you see | Files |
|---|---|
| Our Story (five chapters that change on scroll) | `components/about/StoryScroller.tsx` (story text is in `app/about/page.tsx`) |
| Logo video | `components/shared/LiteYouTube.tsx` |

### Products — `/custom-pallets-british-columbia/` — `app/custom-pallets-british-columbia/`
| What you see | Files |
|---|---|
| Sliding product cards, opened product (facts, Order Now) | `components/products/ProductCarousel.tsx`, product text in `app/custom-pallets-british-columbia/page.tsx`, `components/products/WoodPicker.tsx`, `components/products/GradePicker.tsx` (Our wood picker; boards from `scripts/make-wood-boards.mjs`) |
| 3D "how we make it" steps | `components/products/ProcessScroller.tsx` + `ProcessScene.tsx`; step text `content/data/product-steps.ts`; models `public/models/*.glb`; ISPM 15 mark `components/pallet-3d/stamp.ts` |
| CFIA / ISPM 15 line | `components/shared/CfiaLine.tsx` |

### Services — `/pallet-supplier-british-columbia/` — `app/pallet-supplier-british-columbia/`
| What you see | Files |
|---|---|
| Wood packaging 3D (pallet → skid → crate) | `components/services/PackagingStory.tsx` + `PackagingScene.tsx`, `SceneStory.module.css` |
| Industries cards | `components/services/Industries.tsx`, data `content/data/industries.ts` |
| Logistics photo reel | `components/services/LogisticsReel.tsx`, `components/services/TruckTypes.tsx` |
| Yard photo gallery | `components/services/YardGallery.tsx` |

### Contact — `/contact-geo-pallet/` — `app/contact-geo-pallet/`
| What you see | Files |
|---|---|
| "How can we help?" form: General question / Yard appointment (which day? + time window) / Old pallet pickup (up to 5 photos) | `components/contact/ContactForms.tsx`, questions `content/forms/contact.json` |
| Google map of each yard | `components/contact/YardMaps.tsx` |
| FAQs | `content/data/faq.ts` |

### Detailed quote forms — `/pallet-inquiry-forms/?selected=…` — `app/pallet-inquiry-forms/`
| What you see | Files |
|---|---|
| Pallet type picker + detailed form | `components/forms/InquiryForms.tsx`, `SchemaForm.tsx`, `Dropdown.tsx` |
| Form questions and drawings | `content/forms/2-way-pallet.json`, `4-way-pallet.json`, `block-pallet.json`, `skid-pallet.json`, `wing-pallet.json`, `cribbing.json`; drawings in `public/wp-content/uploads/` (dark copies `*-dark.png` made by `scripts/make-dark-diagrams.mjs`) |
| Details carried over from the short quote + reference number | `lib/prefill.ts` |

### Blog — `/blogs-geopallet/`, `/category/<topic>/`, articles `/<article>/`
| What you see | Files |
|---|---|
| Blog list, search, topics sidebar | `app/blogs-geopallet/page.tsx`, `app/category/[slug]/page.tsx`, `components/blog/BlogIndex.tsx`, `BlogList.tsx` |
| Article page (contents rail, related articles, About box) | `app/[slug]/page.tsx`, `post.module.css`, `components/blog/ArticleRail.tsx`, `PostCard.tsx`, video `components/shared/VideoFacade.tsx` |
| Logo story page `/geo-pallet-logo/` | `components/blog/LogoStory.tsx` |
| Article text | `content/posts/*.md`, read by `lib/posts.ts` |

### Other pages
| Page | Files |
|---|---|
| Announcements `/announcements/` | `app/announcements/`, data `content/data/announcements.ts` |
| Careers `/careers/` | `app/careers/`, form `content/forms/careers.json`, resume check `lib/resume.ts` |
| Old contact landing page `/contact-form/` | `app/contact-form/`, form `content/forms/contact-form.json` (not in the menu) |
| Page not found | `app/not-found.tsx` |
| Old WordPress addresses (forward to new pages) | `lib/redirects.ts`, drawn by `app/[slug]/page.tsx` |
| `sitemap.xml`, `robots.txt` | `app/sitemap.ts` (fixed pages listed in `lib/pages.ts`), `app/robots.ts` |
| `llms.txt` (company summary for AI search tools) | `app/llms.txt/route.ts`, built from `lib/site.ts`, `content/data/faq.ts` and the published articles |

## Shared building blocks
| File | Used for |
|---|---|
| `components/shared/Blocks.tsx` | Sections used on several pages: breadcrumbs, reviews (`Testimonials`), quote section (`QuoteSection`), memberships (`Members`) |
| `components/shared/Icon.tsx` | Social and small icons (Font Awesome shapes) |
| `components/shared/Eyebrow.tsx` | Small gold section labels with a line icon |
| `components/shared/JsonLd.tsx` | Google business/article details (structured data) |
| `components/shared/LiteYouTube.tsx`, `VideoFacade.tsx` | YouTube videos that load only when played |
| `components/shared/useScrollProgress.ts` | Scroll position for the scroll stories |
| `components/forms/SchemaForm.tsx` | Draws any form from its JSON file, checks answers, sends it |
| `components/forms/Dropdown.tsx` | The styled dropdown used in every form |
| `components/forms/InfoTip.tsx` | Small gold "i" with a short explanation next to a form field (`info` in the form JSON) |
| `components/pallet-3d/` | 3D helpers shared by the homepage, Products and Services scenes: real nails, wood grain, ISPM 15 mark, model loading |

## Forms: how a request travels
1. `components/forms/SchemaForm.tsx` checks the answers in the browser (`lib/spam.ts`) and sends them with `lib/forms.ts`
   to the address in the GitHub variable `FORM_ENDPOINT`.
2. `google-apps-script/Code.gs` (in Geo Pallet's Google account) checks again, emails the office, saves uploads to
   Google Drive, adds a row to the right Google Sheet and emails the customer a confirmation.
3. A quote request gets a reference number made by the website (e.g. Q-1213-482). A detailed form sent after it
   carries that number, so the Sheet keeps the customer as one row. Setup: `docs/FORMS-SETUP.md`.

### Where each form ends up

| Form (page) | Google Sheet → tab | Uploads (Drive folder "Geo Pallet – Website uploads") | Email |
|---|---|---|---|
| Short quote form (homepage, Products "Order Now" for custom/crate/recycled) | Quotes Sheet → "Quote request" | – | office + customer confirmation |
| Detailed form after a quote (`/pallet-inquiry-forms/`) | Quotes Sheet → same "Quote request" row, extra columns | "Quote drawings and photos" | office + customer |
| Detailed form sent directly | Quotes Sheet → "Long detailed submission" | "Quote drawings and photos" | office + customer |
| How can we help? (Contact page) | "Geo Pallet – How can we help (Contact page)" → one tab per topic | "Old pallet photos" | office (topic in the subject) + customer |
| Newsletter (footer) | "Geo Pallet – Newsletter subscribers" → "Subscribers" | – | – |
| Job application (`/careers/`) | "Geo Pallet – Job applications" → "Applications" | "Resumes" | office with the resume attached (job in the subject) |

## Google and AI search (SEO)

| What | Where |
|---|---|
| Title, description, canonical address, share preview of each page | `pageMetadata({...})` at the top of each `page.tsx` (helper in `lib/seo.ts`) |
| Company details for Google and AI tools: name, what we make (`knowsAbout`), service area, memberships, both yards, contact | `lib/seo.ts` (`organizationLd`, `yardsLd`), facts from `lib/site.ts` |
| Products list, services, FAQs, articles, breadcrumbs for Google | Products page (`OfferCatalog`), Services page (`serviceLd`), Contact page + articles (`FAQPage`), `articleLd`, `breadcrumbLd` |
| Plain-text summary for ChatGPT, Perplexity, Claude, Google AI | `/llms.txt` (`app/llms.txt/route.ts`) |
| Hidden from Google until go-live | `INDEXABLE` in `lib/site.ts` (GitHub variable `INDEXABLE=true` at go-live opens `robots.txt` and every page) |
| Automatic checks before publishing: one H1, descriptions, image descriptions (alt), broken links, sitemap | `scripts/seo-check.mjs` |

## Build, check and publish
| Step | Where |
|---|---|
| Shrink pictures to WebP (runs before every build) | `scripts/optimize-images.mjs` → `public/_img/` + `lib/image-manifest.json`, used by `lib/image-loader.ts` |
| Make 3D model files small (removes the unused wood pictures inside them; run by hand after every Blender export) | `node scripts/strip-glb-textures.mjs` (skips the recycled Grade A/B models, which use their own pictures) |
| Checks on every pull request: lint, types, build, SEO | `.github/workflows/ci.yml`, SEO rules in `scripts/seo-check.mjs` |
| Publish to GitHub Pages after merging into `main` | `.github/workflows/deploy.yml` |
| Go-live switches | GitHub repository variables `SITE_URL`, `INDEXABLE` (`true` only at go-live), `FORM_ENDPOINT` |

Run everything locally with `npm run check` (lint + types + build + SEO check). See `README.md` for branches and publishing.
