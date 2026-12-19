@AGENTS.md

# Geo Pallet website: project context

Read this first in every new chat. It sums up the decisions, preferences and status from earlier
chats so work can continue without asking the same questions again. Keep it up to date when
something important changes (new decision, finished task, new preference).

_Last updated: 2026-12-18._

- **Homepage update pop-up** (`components/home/AnnouncementCard.tsx`, owner 2026-12-12): homepage only, slides in after 4 s, stays until ✕ or "Read the update"; closing hides it for that visit only (sessionStorage), it shows again on every new visit.

## What this is

- Rebuild of **geopalletltd.com** (was WordPress) in **Next.js**, with **SEO as the top priority**.
- Business: Geo Pallet Ltd., wooden pallets in British Columbia (Surrey + Langley locations),
  delivery across the Lower Mainland and U.S. border areas (Washington).
- Repo: https://github.com/shanupanwar/Geo-Pallet (public).
- Test site (hidden from Google until go-live): **https://shanupanwar.github.io/Geo-Pallet/**
- The old WordPress theme was deleted from `main`; it is still in git history and the `Old-wordpress` branch.

## How to work with the owner (important)

- The owner is **not technical**. Explain in simple, plain words; no jargon.
- **Ask before deciding or taking any significant step** ("whatever you decide, ask me first";
  "ask query first without assumption"). For design changes, offer 2–3 options (with a simple
  sketch/preview) and let them pick, unless the request is already specific.
- **Push / publish only when the owner says so.** After finishing work: run checks, commit locally,
  then ask "Publish these changes to the test site?".
- Homepage video: **replaced by a 3D hero pallet (`components/home/HeroPallet`) at the owner's request
  (2026-11-30)**. The old video code and `public/video/` were removed (owner, 2026-12-12); they are in git history.
- They dislike: cluttered/chaotic layouts, capsule/pill-shaped buttons, duplicate buttons,
  grey boxes on the dark background, faded/colour-filtered photos, double lines between sections,
  sections that copy each other's look, plain browser dropdowns.
- They like: clean Apple/Google-style layouts, calm spacing, dark background with gold accents,
  thin gold dividers, photos in natural colours, one clear action per section.

## Branches and publishing

- `dummy-geo-pallet` = working branch (do all work here).
- `Dummy-Geo-Pallet` (capital letters) is an older branch the owner chose to keep; don't delete it.
- `main` = published. Merging a pull request into `main` deploys to GitHub Pages automatically.
- Publish steps used so far: push `dummy-geo-pallet` → open PR into `main` → wait for the CI check
  ("Lint, types, build and SEO check") to pass → merge → wait for the deploy workflow → check the live site.
- `gh` (GitHub CLI) is **not installed** on this Mac; previous chats used the GitHub REST API with `curl`.
- The owner's GitHub token is in the `gh_token` variable in `~/.zshrc`
  (load with `zsh -ic 'printf %s "$gh_token"'`). Use only via environment; **never print it or
  paste it anywhere.**
- GitHub repo variables used by the deploy: `SITE_URL`, `INDEXABLE` (set to `true` only at go-live),
  `FORM_ENDPOINT` (not set yet).
- Workflows: `.github/workflows/ci.yml` (PRs to main + pushes to dummy-geo-pallet),
  `.github/workflows/deploy.yml` (main → GitHub Pages, basePath `/Geo-Pallet`).

## Running and checking locally

- Node.js is **not installed system-wide** on this Mac. Earlier chats used a downloaded Node in a
  temporary scratch folder. If `node`/`npm` are missing, ask the owner before installing Node.
- `npm run dev` (port 3000; also builds images first), `npm run check` = lint + typecheck + build + SEO check.
- For the GitHub Pages path, build/check with `NEXT_PUBLIC_BASE_PATH=/Geo-Pallet`.
- Always run lint, typecheck, build and `scripts/seo-check.mjs` before committing.

## Tech notes

- Next.js 16 (App Router, Turbopack), static export (`output: "export"`, `trailingSlash`, `basePath`
  from `NEXT_PUBLIC_BASE_PATH`). Read `node_modules/next/dist/docs/` before using Next APIs.
- SEO: `pageMetadata()` helper (title, description, canonical, Open Graph/Twitter, robots); JSON-LD
  (LocalBusiness with Langley department, WebSite, BreadcrumbList, BlogPosting, FAQPage, Service,
  OfferCatalog, VideoObject); `app/sitemap.ts`, `app/robots.ts`; noindex unless `NEXT_PUBLIC_INDEXABLE=true`.
- `scripts/seo-check.mjs` fails the build on: missing title/description/canonical/OG, not exactly
  one H1, image without alt, broken internal links, invalid JSON-LD, duplicate titles/descriptions,
  pages missing from the sitemap (except pages with `<meta name="geo-sitemap" content="exclude">`).
- Images: `scripts/optimize-images.mjs` (sharp → WebP sizes into `public/_img`, gitignored) +
  `lib/image-manifest.json` + `lib/image-loader.ts` (custom next/image loader, adds basePath).
  Image files have descriptive SEO names (e.g. `2026/03/geo-pallet-delivery-truck.jpeg`).
- Blog posts are Markdown files in `content/posts/`.
- Fonts: Manrope (main, `--font-main`) + Poppins. Icons: lucide-react line icons (homepage cards,
  section labels via `components/shared/Eyebrow.tsx`) and Font Awesome SVGs in `components/shared/Icon.tsx`.
- Buttons (`app/globals.css`): gold rectangles (radius 8px, min-height 48px); outline variant; no capsules.
- **Space under the header (owner, 2026-12-07):** every page's top section starts the same distance below the header,
  set in ONE place: `--hero-top` in `app/globals.css` (40px on computers, 32px at ≤1024 px). Each page's first
  section uses `padding-top: var(--hero-top)` (Products: `.pageTop`; 404: inline style). Don't add per-page top padding.

## Homepage (approved) — `app/page.tsx`

Title "Wooden Pallets in BC | Custom & Heat-Treated | Geo Pallet";
H1 "High-Performance Wooden Pallets in British Columbia". Section order:

1. 3D hero pallet (was the hero video until 2026-11-30), like the rüpal.de #produkte animation, pallet only
   (no tree shadows, coloured lines or bubbles): `components/home/HeroPallet.tsx` + `HeroPalletScene.tsx`, pinned
   ~4 screens. **Owner's custom pallet** (`public/models/custom-pallet.glb`; block pallet rejected, 2026-11-30).
   Label lines on the right are always level and start at the same x (owner, 2026-12-01).
   Starts square to the screen (not tilted) with floor measurement lines "Length 2′ – 30′" / "Width 1′ – 8′"
   and intro "Custom pallets · Built to your size. From 1 × 2 ft up to 8 × 30 ft…" (size labels are plain text,
   no box, written "Length: 2 ft to 30 ft" / "Width: 1 ft to 8 ft" — owner found ′ marks confusing); on scroll it
   comes apart, slim real-size nails (head + shank + point, replacing the model's dot nails; owner: must not look
   bigger than the boards, so they don't grow when apart) lift out, heading
   "26 boards. 130 nails." + labels counted from the model (130 nails, 10 deck boards, 10 stringers,
   6 bottom boards; this model has no blocks). Label lines are fixed on screen (owner: must not follow
   the pallet). One full turn, reassembles, ends square again with the intro; then the headline text below
2. Trust numbers strip (`TrustStrip`; clients = **250+**, owner 2026-12-01 — was 1,000+)
3. About ("Our Story" button)
4. Products ("Explore Our Wooden Pallet Products", `ProductTiles`, shadow/spotlight only on hover; **each tile opens that product's
   own card on the Products page**, e.g. `/custom-pallets-british-columbia/#twoway` — owner 2026-12-18: the card has text, "Read the
   buyer's guide", Order Now and the six steps, so visitors choose guide or order. From 2026-12-09 to 12-18 they opened the guide pages)
5. Services — **three equal cards**, photo on top in natural colours, text below (`ServiceCards` in `components/home/HomeCards.tsx`)
6. Why choose us — three columns with thin dividers (`ReasonCards`)
7. Reviews "What Our Customers Say" — two columns: gold Google rating (Surrey 5.0, Langley 4.9, 50 reviews)
   + real Google reviews sliding upward, pause on hover (`Testimonials` in `components/shared/Blocks.tsx`;
   data in `content/data/testimonials.ts`, copied by hand from Google — free option, no Google API)
8. Quote section "Get a Free Pallet Quote" — 3 steps + short quote form (`QuoteSection`)
9. "Industry Association Memberships" — CWPCA + NWPCA logos, no boxes, one thin gold divider between them (`Members`, centered)

Header: logo, centered text menu with gold underline on current page and thin separators, phone
number (the trial "Client Login" button was removed completely, owner 2026-12-15: not using a client portal), one gold "Get a Quote →" link; see-through over the video, dark glass when scrolled.
Footer: three aligned columns (brand + social, contact info, newsletter); bottom bar with © and
"Announcements & Updates" (Site Map page removed 2026-11-30). `/announcements/` is a real page now (see Announcements section).

## About page — `app/about/page.tsx` (redesigned 2026-12-07 in the style of toggl.com/about-us, owner's pick A)

- Owner rejected the "company profile" version (too plain, too much text, wrong photos, wrong layout) and sent
  https://toggl.com/about-us as the example. Current page, dark + gold, short words, real photos only (**no owners' drawing**):
  1. Big headline "Wooden pallets, built in British Columbia since 2007." (H1, "since 2007." gold) + one line, beside a big photo
     (`2026/12/wooden-pallet-stacks-ready-geo-pallet-yard.jpeg`).
  2. Badge row: Google 5.0 Surrey / 4.9 Langley (stars, from `GOOGLE_PROFILES`), CWPCA + NWPCA logos "Member" (replaces the Members section).
  3. **"Our Story" = the original five chapters, text word for word** (owner, 2026-12-07: "keep the original text with
     design"): The Need, 2007, Growth, Today, Our Answer. Each is a row with a photo that fits its text, sides alternating
     (truck loaded = The Need, worker + nail gun = 2007, forklift loading = Growth, Langley building with sign = Today,
     custom stacks = Our Answer). Don't rewrite the story text without asking. Shown compactly as one **scroll story**
     (`components/about/StoryScroller.tsx`, owner 2026-12-07): the screen stays put while the chapters change on scroll.
     **Only two parts (owner, 2026-12-07; rejected a left chapter list): photo left, content right**
     (big outline gold number, heading, gold line, text with gold dots, 5 small dots to jump; phones show "01 / 05" on the
     photo instead). **No zoom/slide** (owner); chapters change with a soft 0.6 s cross-fade (owner asked for smoother, 2026-12-08), photos load early. No H2 line above the story
     (owner removed "Built in British Columbia Since 2007"); only the "Our Story" label. Each chapter's heading =
     its short name (01 Why We Started · 02 Founded in 2007 · 03 How We Grew · 04 Our Leadership Today · 05 What We Solve;
     original titles removed), then its gold line (e.g. "Built to Meet a Need in B.C.") and the original story text.
     ≤900 px = a sideways swipe row of chapter cards.
  4. One slim number row, no tiles/gold box (owner, 2026-12-07): 3,000 a day, 1,200+ a day on the nailing line, 8 × 30 ft largest custom, 250+ customers.
  5. Values as staggered tiles with gold icons: Trust, Kindness, Confidence (from the logo story) + Quality.
  Order (owner, 2026-12-07): story → numbers → **Logo video + 3 parts** → values → one CTA line + Get a Quote + phone. ("At a glance" table removed by owner: too basic.)
- Tiles and table are **outlined, not grey-filled** (owner dislikes grey boxes). No gold lines on this page.

## Products + Services pages (published 2026-11-30, PR #9)

Owner asked to rebuild them in the style of the reference site https://rüpal.de/en (scrolling story,
3D pallet, numbered services, product "chapters", comparison table, "good to know"), with **our own
information only** (no invented specs such as load capacities). About page work is paused.
- The old code-built pallet story (`PalletStory`/`PalletScene`) was removed (2026-11-30); the homepage
  uses `HeroPallet` with the owner's GLB. three.js loads only on pages that use it.
- Products page now has only (owner, 2026-11-30): Explore our Products (H1 "Custom Pallets in British
  Columbia", card row + steps) → At a glance table → Good to know → "You have the load" CTA. The 3D
  story moved to the homepage; the stringer/recycled text boxes were removed (#recycle no longer exists).
  Step animations made "fully animated" like the reference site: drawing sketched in with a pen line +
  notes, size lines drawn, pallet breaks into 24 pieces that scatter inside the frame and reassemble
  with nails, 5 pallets drop on a stack, zoom in while the HT stamp slams down, scanner sweep + checks +
  blue QC sheet "Approved". ~6 s per step.
- **Owner changes (2026-11-30):** header Products menu grouped into **Pallets / Cribbing / Crates** (also
  in the phone menu). Product row: still slides by itself, plus ← → arrows on the right and mouse/touch
  drag (a drag never opens a card). Opened product shows only "Order Now" (**no "Read more"**). 3D steps:
  pallet **straight / square to the screen** (no tilt), drawn smaller; size labels plain text in words
  ("48 in", "Length: 2 ft to 30 ft"), no box, set off their lines; **real slim nails** (`components/pallet-3d/nail.ts`,
  shared with the homepage; pallet nails always vertical); Storage = 3 copies settle exactly on the pallet
  (stack of 4 on the floor, 2 for crate/cribbing), then lift away; stamp ~10% of pallet length on the
  biggest **outside side board** (right side or front), camera swings round to it.
  Export script now straightens tilt on all axes, splits joined meshes into boards ("separate by loose
  parts") and takes a texture size argument (all models exported at 2048 for sharper wood):
  `Blender -b file.blend --python scripts/blender/export-pallet-glb.py -- out.glb 2048`. MODEL_VERSION "2026-11-30d".
  **Wood look:** `components/pallet-3d/wood.ts` (`dressWood`, used by both 3D scenes) replaces the model's one stretched
  picture with real pine grain per board — `public/textures/pallet-wood.jpg` (owner's Pexels pine photo
  `pexels-fwstudio-33348-172277.jpg`, made grain-only and light with sharp), grain along each board, own
  pine shade per board; recycled Grade A/B keep their own model texture. Size lines sit well off the pallet
  (front line +24 %, side line +20 %) so "40 in" never touches the wood.
  **Step 5 is "Heat Treatment & Certification"** (owner's pick from 4 options, 2026-11-30; was "Customization",
  then "ISPM 15 Marking" which the owner found not professional enough).
  Official name: ISPM 15 mark (informally "wheat stamp"; CFIA Heat Treated Wood program). Step-5 text follows
  the site's own process: pre-heat-treated lumber from certified mills, mark applied after assembly. The mark
  graphic reads HT · GEO PALLET · ISPM 15 (a real mark also has the IPPC symbol and CA + CFIA facility number —
  only add if the owner gives their number). Mark must be fully visible (raycast check) and the close-up is
  sized to the mark. Nails are never longer than the wood they go into (no points poking out, e.g. crates).
  Nail heads sit **on** the board face, true to size (~0.3 % of pallet length, galvanised grey, nearly flush;
  owner found bigger white heads unprofessional) so nails show after
  manufacturing too (storage stack copies include them; owner asked, 2026-11-30). Mark close-up looks from
  24° above on pallets (nail heads visible next to the mark), straight-on (12°) for crates/cribbing.
  Crate + cribbing show Length, Width **and Height** (`sizes.c`; upright line at the front-left corner).
  Models whose long side runs front-to-back are turned so it faces the viewer. Storage: **crates and cribbing
  are never stacked** (owner) — a second one is set down beside the first on the floor; pallets stack 4 high.
  If no side face fits the mark (cribbing), it goes on the widest top piece and the camera looks down.
- **Products page order (owner, 2026-11-30):** cards → **Our wood** → Members (CWPCA, NWPCA) → closing strip.
  **Our wood = two plain lists side by side** (owner's pick after rejecting tiles, a spec list, cards and a table):
  left "Wood types" (small real-grain square + name + one short line: SPF, Hem-Fir, Douglas fir, Hardwood),
  right "Lumber" (Mill Run, Standard graded, Kiln-dried by our mill suppliers, Heat-treated with the ISPM 15 mark).
  Owner removed: strength/duty bars, the "matched to your load…" line and the **Options** list (notches /
  logo stamp are not shown here). **Closing = contact strip, no photo** (owner's pick C): "You have the load.
  *We have the pallet.*" (second half gold) + one line, Get a Quote + phone on the right. **No lines between
  sections** (owner was upset about one): only the footer's own line.
  **How ordering works moved to the Services page** (owner), after Logistics/#delivery, id `#ordering`:
  lead time in stock 1–2 business days / custom 1–2 weeks; no minimum for yard pickup, delivery has a
  minimum; load capacity = built to your load, **no numbers**; we buy and pick up old pallets. Owner: no painted/colour-coded pallets, no
  bins/dunnage/pre-cut lumber; kiln-drying is done by their mill suppliers, not by Geo Pallet; no CFIA
  facility number yet (hold). Custom pallet size range everywhere = 1 × 2 ft up to 8 × 30 ft. Wording
  everywhere: "ISPM 15 mark" (not "HT stamp" / "ISPM-15").
  **At a glance was removed** (owner: it repeated the quick facts card in each opened product); its data
  (`GLANCE` in the page) now only feeds those cards. **Good to know was removed** too (it repeated the Contact
  FAQs); its best answers + "What wood do you build with?" live in `content/data/faq.ts`. **Our wood** (Products page
  only; owner's pick A "wood sample boards") = 4 boards of real grain (pallet-wood texture tinted per wood)
  with the name printed on the wood, a short use and a gold 4-bar duty scale (SPF light → hardwood heaviest),
  lift on hover; 2 per row on phones; then one "Lumber" line (Mill Run · Standard graded · Heat-treated).
- **Opened product box (owner's pick A, 2026-11-30), every product** (+ small "Read the buyer's guide →" text link under the text, owner approved later): title + close button in one row; below,
  text (+ custom note) left and a **quick facts card** right (Size, Forklift entry, Best for, Heat treated —
  from `GLANCE` via `facts`) with a full-width Order Now under the facts. Card stacks under text ≤900px.
- **ISPM 15 stamp** (`stampTexture` in ProcessScene): 1024×512, rounded frame, HT box + two rows
  (GEO PALLET / ISPM 15) split by lines; every word is measured and fitted with clear space (owner: text
  must never touch the lines).
- **Header Products menu (owner, 2026-11-29):** Pallets → list of all pallet types incl. Custom Pallet;
  **Cribbing** and **Crates** are direct links with no sub-list (`NAV` group without `items`). No Custom Crate
  anywhere (no card, menu item or steps). Every product ends with ONE plain note per kind — "Custom pallet"
  (same text on every pallet type incl. Grade A/B), "Custom cribbing", "Custom crate" (`custom` field →
  `ProductCarousel`). Owner: don't write "custom two-way pallet" etc. The Custom pallets card has no note.
- **Order Now on every product:** 2-way, 4-way, skid, wing, block, cribbing → detailed form
  (`/pallet-inquiry-forms/?selected=…`); Custom pallet, Crate, Grade A, Grade B have no detailed form → the
  homepage short quote form with the product already chosen (`/?pallet=Crate#form`, read in `QuoteForm`).
  After sending, the "Add exact specifications" offer only shows when a detailed form exists. The
  detailed-form product picker uses the styled `Dropdown`.
- Owner dropped the idea of showing only pallet cards first (2026-11-30): all cards stay in the row.
- **Six steps are now a real scroll-driven 3D sequence (2026-11-30)**, like the reference (which loads
  one `palette.glb`). Owner's Blender files: `~/Desktop/Geo Pallet Data/wetransfer_2-way-blend_2026-02-13_2238/`
  (.blend1 = backups). Blender 5.3.0 installed in `~/Applications/Blender.app` (owner asked).
  Export with `scripts/blender/export-pallet-glb.py` (removes ground planes/hidden objects/stray nails,
  straightens crooked pallets, splits joined boards, shrinks textures to the given size as JPEG) → `public/models/*.glb` (0.1–3.2 MB each):
  2 way → two-way-pallet, 4 way → four-way-pallet, skid → wooden-skid, wing pallet → wing-pallet,
  Regular Standard block pallet → block-pallet, Custom Pallet → custom-pallet, Crate → wooden-crate,
  Cribbing → wood-cribbing, Grade A/B Pallet → grade-a/grade-b-recycled-pallet. Bump `MODEL_VERSION`
  in `components/products/ProcessScroller.tsx` after re-exporting (browser cache).
  `components/products/ProcessScroller.tsx` (pinned ~6 screens, step list left, caption card) +
  `components/products/ProcessScene.tsx` (three.js): 01 white-outline exploded view, 02 floor size lines + labels,
  03 wood fades in, pieces close, nails ("Cylinder*" objects) drop, 04 copies stack behind,
  05 camera swoops down onto the front-most top board as the HT · GEO PALLET · ISPM-15 stamp burns in,
  06 blue sheet + outline under the pallet and a scan. **Only 6 steps — no Transport (owner).**
  Picture-based StepStage removed.
- (older notes) Products: PalletStory (H1 inside) → "Choose your pallet"
  (`components/ProductTabs.tsx`, numbered list + panel; all product text in the page; `#Crates`,
  `#custom`, `#recycle` links open that product). **Replaced (owner, 2026-11-30)** by
  `components/products/ProductCarousel.tsx`: the original 10 product poster cards (2025/12/*.jpg) slide right→left
  by themselves (pause on hover); nothing opens until a card is clicked; then the product text + the six
  steps open underneath as pictures made from the old cut-out PNGs (`components/StepStage.tsx`):
  01 Consulting = blueprint line drawing (edge-detected in the browser), 02 Planning = size lines,
  03 Manufacturing = picture assembles in strips + nails, 04 Storage = stack of 4, 05 Customization =
  HT · GEO PALLET · ISPM-15 stamp, 06 Quality control = blue checklist sheet "Approved". Plays by
  itself, pause on hover. Stringer + general recycled pallets have no card/steps (owner): shown as two
  text boxes below the row (ids #stringer, #recycle). Owner rejected my per-product 3D models — use
  their own pallet pictures. Step wording (`content/data/product-steps.ts`) approved by owner. → comparison table → Good to know (ISPM-15, recycled
  grades, sizes) → CTA "You have the load. We have the pallet." + Get a Quote.
- Services (`app/pallet-supplier-british-columbia/`): `ServiceRail` (removed 2026-12-12; pinned; 7 numbered
  photo cards slide sideways while scrolling on computers, swipe row on phones) → Logistics (#delivery,
  map) → Repair (#repair, 4 steps) → Heat treatment (#heat, "56 °C" figure) → Why choose us (5 columns,
  line icons) → gallery → testimonials → CTA. Internal links in client components must use next/link
  (plain <a> misses the /Geo-Pallet base path → SEO check fails).
- The recycled Grade A/B images have big printed text: don't use them in cards.
- `components/AnchorTiles` (old photo tiles) was removed — no page uses it now.

## Services + Products animations (2026-12-03, not published yet)

- Owner rejected the first try (one pallet through every service, incl. a truck): "animation only on packaging",
  done the way the reference (rüpal.de/en) does it; **no truck**; heat-treatment concept **on Products only**.
- **Services** (owner's picks, 2026-12-03, third round): top = numbered list of **4** services (01 Pallet supply #supply,
  02 Wood packaging #packaging, 03 Logistics #delivery, 04 Repair and recycled #repair; all jump within the page).
  H1 "Pallet Supplier and Wood Packaging in British Columbia" → **#supply "Pallet supply and ordering"** (6 points: stock
  1–2 business days, custom 1 × 2 ft–8 × 30 ft in 1–2 weeks, recycled Grade A/B, minimum order, load capacity, **Export
  pallets** = heat-treated lumber from certified mills + ISPM 15 mark after assembly; the old Heat section was removed —
  owner: don't make export a big deal; old #heat links now go to #supply) → `PackagingStory` (#packaging, pallet → skid →
  crate, 3D) → **#delivery = `LogisticsReel`** (owner asked for the reference site's "Around the clock" filmstrip: pinned,
  rounded photo in the middle (**no dashed frame**, owner), next photo wipes in from the right, small photos slide past both
  sides, under the photo: number + name + one line, "03 / 06" and a thin gold progress line; **real photos from the
  Google Business profiles** (owner: no Pexels/Unsplash stock), logos cropped off, saved in `uploads/2026/12/`: stock in
  yard → forklift loading trailer → packed tight → strapped on flatbed → Geo Pallet truck → freight pickup) then three
  facts (own trucks / regular deliveries / freight for large orders) → repair → CTA. **Removed by owner:** Why choose us,
  customer reviews, crates/skids/cribbing list, heat section, map. **Gallery is back** (owner: "that's our product, we need to showcase them") as `YardGallery` = **mosaic** (owner's pick A after rejecting
  drifting rows and the old fanned carousel): one big photo + 4 smaller; every 3.2 s one tile fades to a photo not on screen (owner wants it to shuffle by itself), "View all 13 photos →" link; any tile opens a photo
  viewer through all 13 photos (← → Esc). CoverFlow was deleted.
  Reel follows the scroll with a soft ease (`useSmoothed`). Google profile photos used so far: see `uploads/2026/12/`;
  many others there are social posts with text or stock/AI images — don't use those. **Repair** = two equal cards (owner's pick A after rejecting
  plain rows): "Pallet repair" (worker + nail gun photo, 4 numbered steps) and "Recycled pallets" (used-pallet stack photo,
  Grade A / Grade B / we buy old pallets with gold checks, link to #grade1 on Products).
- **Driver / customer requests go through the Contact form** (owner, 2026-12-04: "too many forms" on Services). Services →
  Logistics ends with a "Drivers and regular customers" row (`.driverRow`) with three links to
  `/contact-geo-pallet/#yard-appointment`, `#old-pallet-pickup`, `#regular-deliveries` (they pre-pick that topic).
  `BUSINESS.bookingUrl` in `lib/site.ts` (empty) = the owner's Google Calendar appointment page; a "Pick a slot" link
  under the contact form shows only once set. Don't invent yard rules.
- **Products:** the separate heat section (HeatStory) was **removed** (owner, 2026-12-03), and the owner also rejected a
  heat-camera look inside step 05 ("don't make export a big deal"). Step 05 is as before (close-up of the ISPM 15 mark),
  but the mark is **bigger (≈⅓ of the screen), darker, appears as soon as the camera arrives and stays longer**: step 05
  gets 1.8× the scroll of other steps (`WEIGHTS` in `ProcessScroller.tsx`; section 680vh, 590vh on phones).
  **Owner: Geo Pallet never heats wood in its yard** — certified mills heat-treat the lumber; we only apply the mark.
- Shared: `components/pallet-3d/palletModel.ts` (load/normalise pallet + stage), `useScrollProgress.ts`, `SceneStory.module.css`,
  `stamp.ts` (ISPM 15 mark texture, also used by ProcessScene).

## Contact page — `app/contact-geo-pallet/`

- **Layout (owner's pick A, 2026-12-07, to remove the empty black space under "Get in Touch"):** left column = phone,
  email, hours, Surrey yard + Langley yard (address + Get directions) and the "Check your delivery location" check; right = form
  with short boxes in pairs (Pick up or drop off? | Which yard? (Surrey / Langley), Pickup address | How many pallets?,
  Full name | Phone). Form opens on "General question" so it never looks empty. Lower "Our Yards" = heading + map only.
- **Form = "How can we help?", one column** (owner, 2026-12-07, after a 2 × 2 box version felt long and confusing):
  `content/forms/contact.json` starts with a **dropdown** "What is it about?" with only **General question / Yard appointment /
  Old pallet pickup** (owner: no Regular deliveries; ordering pallets = homepage quote form, linked under the form as
  "Want to order pallets? Use our quote form"). General question → Message (required). Yard appointment (drivers, pick up or
  drop off) → Picking up or dropping off? and Which yard? as **tap boxes side by side** (radio + `choice-grid`, owner: no
  dropdown every time), Preferred day and time. Old pallet pickup (people who want old pallets
  gone or want to sell them) → small note that pops in ("We pick up used standard 48 × 40 in wooden pallets: 2-way, 4-way and recycled."
  — owner 2026-12-13: no "we can't take" list), cssClass
  `form-note` = small italic muted text with a gold "i", no frame (owner, 2026-12-07: must look like a message, not form content); owner's rule, not found online), Pickup address (owner removed "What would you like?": picking up and
  buying old pallets are the same thing),
  About how many pallets?, up to 5 optional photos (`fileupload` `maxFiles` + `accept`; Apps Script allows 5 files / 30 MB).
  Then name, phone, email (+ "Anything else? (optional)" for the two non-general topics). No company field.
  `components/contact/ContactForms.tsx` picks the topic from the link (#yard-appointment, #old-pallet-pickup). One form name
  "Contact page" (no Apps Script change). Only files of visible fields are sent.
  "Our Yards" ends with the "Check your delivery location" check (`components/contact/AreaCheck.tsx`, no suggestion list/arrow): towns,
  provinces/states, Canadian postal codes (Lower Mainland FSAs = yes), U.S. ZIPs (border towns = call to confirm); anything
  outside = "Sorry, we don't deliver there"; spelling mistakes of any known place ("Langly", "Kelowana", "Seatle", "Albrta",
  "Calgery") → "Did you mean …?" + that place's answer. Lists: Lower Mainland (yes), Washington border towns (call), edge BC
  towns Hope/Agassiz/Harrison/Squamish (call to check), other BC towns, other Washington cities, big Canadian cities,
  provinces/states (no).
- **No "24/7" anywhere** (owner, 2026-12-04): not open weekends or Fridays after 3 pm. Contact says "Call us during office hours".
- Current design (owner, 2026-11-30, after rejecting several: split list + form, compact row + small maps,
  split + big Google map, small Google map with gold "Surrey" button box): top = details left (phone 24/7, email,
  hours, Surrey · Langley → #yards; gold lucide icons) + short form right ("Send us a message",
  `content/forms/contact.json`). Then **"Our Yards" row**: `components/contact/YardsMap.tsx` = **our own dark-and-gold SVG
  map** (owner's pick: no Google embed) drawn from real lat/lng (Fraser River, Hwy 1, coast, U.S. border, towns,
  gold pins that link to Google directions), list on the right with each yard + "Get directions →". Then FAQ
  (one centred column). Don't invent promises (e.g. reply times).
- **FAQ rewritten for buyers** (procurement/logistics/warehouse managers, 2026-11-30): delivery speed (stock 1–2
  business days, urgent same/next day; custom 1–2 weeks), minimum order, delivery area + cost (depends on distance
  and quantity; larger orders can get free delivery — owner gave no number), repeat weekly/monthly deliveries (yes),
  pay on account for regular business customers (yes), custom size/load/racking, used grades, ISPM 15, old pallet
  pickup + buy-back, what we need for a quote. Dropped: new/used/custom, wood, export documents, "freight".

## Blog (rebuilt 2026-11-30, redesigned again same day)

- Owner rejected the first redesign as "not professional, not organised, too boring". Current design:
  **blog home = list + sidebar (owner's pick D, after B "calm list")**: one row per article (category · date ·
  read time, title, description, "Read article →", photo right, thin lines between); right sticky sidebar with
  article search (filters the list, `components/blog/BlogList.tsx`), Topics with counts (replaces the old tabs), "Start
  here" (3 picked guides: true cost, RFQ, ISPM 15 — not "Most read", no visitor stats exist) and follow icons
  (`components/blog/BlogIndex.tsx`). On phones: search above the list, sidebar boxes after it. **Article page** (`app/[slug]/page.tsx`): header (owner removed the gold reading progress bar, 2026-11-30) with
  category, big H1, description and a facts row (Written for / Published / Reading time / By), wide 21:9 photo,
  then article + sticky right "In this article" rail that highlights the current section (`components/blog/ArticleRail.tsx`;
  on phones a fold-out list), numbered H2 sections (01, 02…), key takeaways panel, tables, pull quotes, Checklist card
  with gold checks, video, FAQ cards, **About Geo Pallet Ltd. box** (logo, one line about the company, Get a Quote + phone, Follow us icons; owner removed "Written by the Geo Pallet team" as unprofessional; header fact reads "Published by Geo Pallet Ltd."), related articles. No form.
- **Blog list sidebar** (owner, 2026-12-07): scrolls with the page until its last box (Follow icons) is fully on screen,
  then stays put while the articles continue; both stop before the footer. `BlogList` sets `--side-top` =
  min(header + 24, window height − sidebar height − 24); static on ≤1024 px.
- **Logo story** `/geo-pallet-logo/` (uncategorized post, linked from About) has its own full-width layout `components/blog/LogoStory.tsx`
  (owner's pick A, 2026-12-07; the plain bullet article was "too boring" with an empty right side; then made compact, "too
  much blank space"): top = title, intro and logo left + video right; three chapters side by side with thin gold dividers
  (01 Maple Leaf, 02 Growth Graph, 03 Three Peaks); then three gold-framed value boxes (Faith → Trust, Charity → Kindness,
  Hope → Confidence) and one closing line with the About link. Page ~1,800 px tall on a computer. `[slug]/page.tsx` switches to it for that slug; the Markdown text is no longer shown.
- **7 categories** (`lib/blog-categories.ts`): Wooden Pallets & Solutions, Pallet Operations & Management,
  Procurement & Cost, Logistics & Transportation, Export & Compliance, Technology & Automation, Heavy Machinery &
  Crating; old `corporate-strategy-safety` forwards to export-compliance.
- YAML gotcha: list lines with ": " (e.g. `- Route: local`) must be quoted, or they become objects. `listOfText()` in
  `lib/posts.ts` now turns such objects back into text, and the SEO check fails on "[object Object]" (fixed 2026-12-01).
- Post front matter: `categorySlug`, `image`, `imageAlt`, `audience`, `takeaways`, `checklist`, `faq` (→ FAQPage
  JSON-LD), `video` + `videoTitle`. `##` = numbered H2 sections.
- **All 22 blog articles rewritten (2026-11-30)** in a clear, practical style (owner's pick), product posts as buyer
  guides (when to choose / when not / comparison table / checklist). Body text 300–950 words; owner asked for
  900–1,200 — product guides are shorter, offer to expand. Manager FAQs 1–5 from owner's "Blog 1-5 Faqs.docx".
- **Published 2026-11-30 (PR #11).** **8 more articles (owner picked all):** hardwood vs softwood pallets, pallet size and freight cost,
  export-ready pallets / ISPM 15 mistakes, pallet SKU creep, damaged pallets safety, free replacements vs downtime,
  automation upgrade rejects, long skids lifting (~450–700 words body each). 30 blog articles total.
- **20 more articles (2026-11-30)** covering the rest of the owner's pain-point file (grouped; dropped ones already
  covered or too narrow): packaging planned late, national contract vs local plant, spec out of date, delivered cost,
  pallet counts drift, recycled core shortage, repair vs replace, load capacity (floor/forklift/rack), quality reports
  (NCR) patterns, importing into Canada, checking HT suppliers, skid vs crate format, safe uncrating, reusable loops,
  storage, receiving inspection checklist, securing loads, sustainability, **EU PPWR 2026** and **lumber duties 2026**
  (both with sources; facts hedged). 50 blog articles total. Published 2026-11-30 (PR #12).
- Product poster images (2026/05/*.jpeg) have big printed text; blog uses text-free crops `*-photo.jpeg`
  (made with sips). Grade A uses `2026/03/Repair.jpg-e1775853615414.jpeg`. Real photos would be better.
- Topic source: owner's `~/Desktop/Geo Pallet Data/Website/Blogs/knowledgable topics For blogs .docx` (153 manager
  pain points in tiers; validated against trade sources: Swisslog AS/RS, MMH/NWPCA core shortage, TCO articles) and
  "Blog category and topic.docx". Written so far from it: AS/RS tolerances, pallet RFQ, recycled grades, repeated
  damage root cause, pickup/recovery, crating machinery. Don't invent stats or Geo Pallet promises.
- YouTube ids: RznO46fOIYs nailing line, vVBUBcZe_5U truck types, oMabaKUuK70 intro, kUUCIp_iPHY lumber,
  rchyMVTqw74 cribbing, Bqd7FH8GuN8 recycle, EU3BEGeYlQE saves money, IPknzpBy6_A crate, UCZpayr3SNk custom,
  mbZnMVIk6xQ block, jMoToT7-rQs wing, d0fhmSXncbc skids, ulknJV8HPG4 4-way, 8p0NnPaCi0c 2-way, dc6iyPsnslM logo.

## Delivery areas (owner, 2026-12-09)

- Owner rejected separate city pages and then moved the towns off Services: delivery towns now sit on the **Contact
  page** under the "Our Yards" map ("We deliver to Surrey · Langley · Abbotsford · …" + "U.S. border towns in Washington:
  call us to confirm"), next to the delivery check. FAQ (`content/data/faq.ts`): delivery questions merged into three
  (owner, 2026-12-09: no repeats): where + cost (towns + Washington), how fast + regular deliveries, minimum + pickup
  (closest yard). 9 questions in total. `BUSINESS.areaServed` also lists Abbotsford, Delta and Burnaby for Google.
- Services → Logistics part (own trucks / regular deliveries / freight + drivers row): owner finds it boring and wants a
  more attractive, professional design — options not shown yet (2026-12-09).
- Case studies: owner does **not** want customers shown or named. Agreed: **unnamed job examples** only, and only from
  real jobs the owner describes (not written yet).
- Delivery wording matches the real area everywhere (owner, 2026-12-09): no "across BC"; quote form delivery choices =
  Lower Mainland, B.C. / Elsewhere in B.C. (we'll confirm) / Washington border towns, USA. Contact Google description
  mentions yards, Lower Mainland delivery and 1–2 day stock.
- **Planned new pages (owner picked all three, 2026-12-09; show design options first):** heat-treated / export pallets
  page, one Industries page (food, building materials, equipment/metal, warehouses/3PL, agriculture; unnamed job
  examples could go here), heavy-duty / custom pallets page (1 × 2 ft to 8 × 30 ft; load chart only with real numbers
  from the owner). Still missing: CFIA heat-treatment registration number.

## Site-wide facts + report fixes (owner's picks, 2026-12-09)

- **One place for company numbers:** `COMPANY` in `lib/site.ts` (founded 2007, 3,000/day, Woodpecker 1,200+/day, 250+
  clients, 1 × 2 ft – 8 × 30 ft, delivery area, `cfiaNumber`, `author`). Years are counted (`yearsInBusiness`,
  `components/shared/YearsSince.tsx`), never typed. Google ratings stay in `GOOGLE_PROFILES`.
- Homepage numbers row: Since 2007 (N years in BC) · 3,000 pallets a day, both yards · 250+ business clients · 5.0 ★ Google
  rating (links to Surrey reviews). Under it one quiet line: 1,200+ a day on the Woodpecker line (→ announcement) ·
  custom 1 × 2 ft to 8 × 30 ft. (150k+/20+/99% removed: not real.)
- Products: the repeated "Custom pallet" note is gone from every pallet; ONE "Need a custom size?" box under the
  product row. Facts card has "Lead time". ~~3 steps for stock pallets~~ (removed 2026-12-15: all products show all 6 steps).
- Announcements sorted by `priority`: Woodpecker, MP visit, memberships, then community sponsorships.
- **Homepage quote form stays minimal** (owner, 2026-12-09: long forms make people skip them). Load weight (optional text)
  and "Will pallets go into racking?" (Yes/No/Not sure) are in the **detailed** forms (2-way, 4-way, block, skid, wing),
  right after Heat Treated; their upload reads "Upload a drawing or photo (optional)" (PDF or photo, 20 MB). Size was
  already there.
- **Quote thanks on the same page + reference numbers (owner, 2026-12-12; replaces the 2026-12-09 thank-you page):**
  the short quote form thanks the visitor in place (no `/thank-you/` page any more; that address forwards to `/` via
  `lib/redirects.ts`), shows "Your reference number: Q-1042" (from the Apps Script reply), the "Add exact
  specifications" button (same tab) + checklist PDF. The reference rides in `lib/prefill.ts` (`ref`) to the detailed
  form (`linkRef` on `SchemaForm`), which sends it as `ref`. **Google Sheet (owner's pick "one row, updated"):** the
  customer stays one row in "Quote request" with a "Detailed specs" link; the pallet-tab row has the reference + specs
  and "(see Quote request)" for contact details (only when the email matches). `Code.gs` changed → **owner must paste
  + redeploy** (New version). GA4 `generate_lead` / GTM `quote_submitted` fire on send, only if installed (none yet).
- **JSON-LD:** `organizationLd()` on every page (@id `/#business`, foundingDate, social links); `yardsLd()` = Surrey +
  Langley LocalBusiness with `parentOrganization`, on homepage + Contact (areaServed incl. Lower Mainland + Washington).
  No review stars markup.
- Homepage wording (owner, 2026-12-09): small line "Wooden pallet manufacturer in Surrey and Langley, BC", tagline
  "New and custom pallets, built in Surrey and Langley since {foundedYear}", "Pallet Services in British Columbia".
  Load table / per-product load numbers: skipped until the owner has real numbers.
- **Industries we serve** (owner's pick A, 2026-12-09): Services page `#industries` after Wood packaging = five outlined
  cards always in ONE row (gold icon in a thin circle, small number, name, one line; sizes shrink with the screen;
  phones = sideways swipe row). **Still: no hover effects, nothing clickable** (owner). Owner rejected plain columns and a numbered split list (empty left side). No buttons/links, each with its own id (`#industry-food`,
  `-building`, `-equipment`, `-3pl`, `-agriculture`); homepage row of 5 names between Services and Why choose us that
  jump there. Data `content/data/industries.ts`, `components/services/Industries.tsx`.
  **Update (owner, 2026-12-09):** the homepage shows the SAME five cards (`IndustryCards`) as Services; the name row is gone.
- About → logo section: the three parts sit close together beside the video (thin lines between); "Watch on YouTube"
  link removed (owner).
- **CFIA / ISPM 15 mark (owner, 2026-12-09, read from their own stamp photo `2026/03/heat-treated-pallets-ht-stamp-printing.jpeg`):**
  `CA-01102 HT` + agency box `CMSA 385` (`COMPANY.cfiaNumber`, `COMPANY.htAgency`); `CfiaLine` now shows. Not a membership number.
  The 3D mark on the Products page (`components/pallet-3d/stamp.ts`) now copies the real stamp: wheat-ear symbol | CA-01102 over HT |
  maple leaf, CMSA, 385 (was HT · GEO PALLET · ISPM 15).
- **Waiting for the owner:** (CFIA done) `COMPANY.cfiaNumber` (CFIA line on Services #supply, Products "Our wood", export blog
  articles; hidden while empty) and `COMPANY.author` name + bio (articles say "Published by Geo Pallet Ltd." until
  set). 
- Not done (owner didn't pick): customer stories on the homepage, team photos, blog scheduling.
- **X (Twitter) removed everywhere** (owner, 2026-12-12: not used any more): `BUSINESS.social` = Facebook, LinkedIn,
  Instagram, TikTok, YouTube. (The `twitter:` share-preview tags in `pageMetadata` stay: they only shape link previews.)
- **Google G icon** added as the last social icon (owner's pick B, 2026-12-12): opens the Surrey Google profile; shows
  everywhere the social icons show (footer, blog, articles, announcements).

## Careers — `app/careers/` (owner, 2026-12-07)

- Footer bottom bar: "Announcements & Updates | Careers". Production/yard jobs only: Pallet builder / nailer, Forklift
  operator, Pallet repair and sorting, Yard helper / general labour (owner's picks). **No set openings** (owner): "apply any
  time, we contact you when a position opens". Left: jobs + both yards + note; right: form `content/forms/careers.json`
  ("Job application": name, phone, email, which job (no "Any of these"), which yard Surrey/Langley (no "Either"), Can you
  work legally in Canada? Yes/No, forklift certificate Yes/No only for Forklift operator, experience optional, **resume
  required**). Resume must be a text-based PDF/DOC/DOCX that hiring software (ATS) can read: `lib/resume.ts` (`checkResume`,
  form field `"validate": "resume"`) rejects photos, scans with no text, empty or other files when chosen. It can't verify the
  experience itself (that's for the interview). No line under "Apply now"; page top padding 32px (no gap under the header). **Owner removed** "When can you start?" (decided after the interview, not on the website) and the "How hiring
  works" steps. Left ends with the line "Please apply with this form only. Our
  phone number and email are for sales and orders, not for jobs." — **no phone number on the Careers page** (owner).
  `Code.gs` has "Job application" in ALLOWED_FORMS + its own confirmation email → **owner must paste + redeploy**.
  Don't add pay, benefits or requirements unless the owner gives them.

## Announcements & Updates — `app/announcements/` (live in sitemap since 2026-11-30)

- Owner: only communities Geo Pallet is linked with, events it takes part in, and company updates. Data in
  `content/data/announcements.ts` (timeline: date, kind Community / Company update / Membership, text, video/link).
- Items (from Geo Pallet's own Facebook/YouTube): Platinum Sponsor, Shaukat Khanum Memorial Cancer Hospital breast
  cancer awareness campaign (FB post Oct 28, 2026; shows the campaign poster downloaded from that post with the owner's OK:
  `2026/10/geo-pallet-shaukat-khanum-breast-cancer-awareness-platinum-sponsor.jpg`; no YouTube/Instagram version found); new automated nailing line "Woodpecker" (owner's post: up to 5
  stringers, 108″ × 70″, 1,200+/day line, ~3,000/day total; date shown as "Fall 2026" — confirm); MP Randeep Sarai
  visit (YouTube, ~2025 — confirm); CWPCA + NWPCA memberships.
- LinkedIn link in `BUSINESS.social` (linkedin.com/company/geo-pallet-ltd.) showed "company unavailable" — ask owner.
- **Site Map page removed (owner, 2026-11-30)**: footer link gone; old address forwards to the homepage via
  `lib/redirects.ts`. `sitemap.xml` (for Google, `app/sitemap.ts`) is kept.

## Website check (2026-11-30) — open items (fixes published PR #14)

- Fixed: detailed quote page (`/pallet-inquiry-forms/`) now dark + gold (forms use `variant="dark"`, fold-outs,
  diagram images straight on black — owner rejected white tiles — using light-outline copies `*-dark.png` made by
  `scripts/make-dark-diagrams.mjs` (rerun after adding new form diagrams), file button); quote + contact-form forms got "Under 50" quantity, "Not sure"
  pallet type and optional "How often do you need pallets?"; outdated homepage VideoObject data removed.
- Open (owner): `/contact-form/` old WordPress landing page (unlinked; claim now "250+ businesses", owner-confirmed) —
  suggested forwarding to Contact, owner unsure; homepage texting number is still the TEST +91 number
  (`BUSINESS.textNumber`); LinkedIn link broken; forms still to the test Gmail + no Turnstile; homepage share
  picture is the old video still (`/video/geo-pallet-hero-poster.jpg`, set in `app/page.tsx`); product panels now link to their buyer guides (small text link "Read the buyer's guide →", `GUIDES` map in the Products page; owner approved). Articles already have the quote button in the About box.

## Bug hunt + form UX (2026-12-01)

- All 76 real pages tested at phone (375) and tablet (820) width in the browser: no sideways overflow, broken
  images or broken text. Text scan clean except the TEST texting number on the homepage (+91, still waiting).
- Fixed: "[object Object]" checklist lines; homepage/contact-form reviews intro typo ("On the whole ,").
- Detailed quote form remembers where the visitor came from (`saveReturn`/`readReturn`/`returnLabel` in
  `lib/prefill.ts`; set by the short form's "Add exact specifications" and by Products "Order Now"; else the previous
  page on the site; else Home). Shows "← Back to Home/Products" at the top; Cancel goes there; after sending, the
  thank-you scrolls into view with "Back to …" + "Request another pallet type". If the form file fails to load it
  shows "Try again / call" instead of "Loading…" forever.
- Friendlier required messages ("Please enter your full name.", "Please choose an option.").
- Arriving on Products with #id (homepage tiles, menu): `ProductCarousel` opens the product, jumps instantly (no
  smooth slide) and holds it ~90 px under the header each frame until the page height settles or the visitor scrolls;
  scroll anchoring off meanwhile (it used to slide into the 3D steps first; fixed 2026-12-02).
- Fade-in (`components/layout/Reveal.tsx`) now also watches elements added later (MutationObserver) + 1.5 s safety net:
  homepage products stayed invisible after Back from a product (fixed 2026-12-01).
- Phones: the homepage Call / Get a Quote bar hides while the quote form or footer is on screen (`HideBarNearForm`).

## Links and scrolling (owner, 2026-12-08)

- Links to a section of the SAME page (Services list, Get a Quote on the homepage, Products menu on Products) jump
  straight there with a short fade-in, never a smooth scroll through the sections in between, and work on a second
  click too. Back/Forward restore the spot in one step. All in `components/layout/HeaderScroll.tsx` (one capture click handler).
- Header turns "scrolled" after 48 px and back only under 8 px (it used to flicker when a page stopped near 24 px).
- **Phone/iPad menu (owner, 2026-12-08):** Products shows the same three categories as the computer menu: Pallets (tap to
  open its list of pallet types), Cribbing, Crates (plus "All products" on top). `components/layout/MobileMenu.tsx`.
- **3D steps on phones (owner, 2026-12-08: froze 1–2 s while scrolling):** `ProcessScene` prepares everything once after
  loading (`warmUp`: nails, stack copies, ISPM 15 mark, shadows) and draws lighter on phones/tablets (sharpness 1.5×,
  1024 shadow map, plain PCF shadows).
- **Yard gallery (owner, 2026-12-08):** photo order mixed so look-alike stacks aren't side by side; the grid starts at a
  random photo on every visit; "View all" opens on the first photo not already in the grid.
- Services → Contact links use `?topic=yard-appointment` / `?topic=old-pallet-pickup`: Contact opens at the top with
  that topic chosen (no section jump). `ContactForms` still accepts the old #topic links.

## Image names (2026-12-01, published PR #16 with the bug hunt fixes)

- Unclear image names copied to clear SEO names (old files kept so old links still work) and every reference updated:
  product cards `2025/12/*-geo-pallet.jpg` (were 2-IE-Way, Blockh, Cribing-1…; now go through the optimizer —
  written as literal paths so `optimize-images.mjs` finds them; ~3 MB saved on Products), logo
  `2024/04/geo-pallet-logo.png`, `cwpca-member-logo.png`, `nwpca-member-logo.webp`, repair photos
  `recycled-pallet-repair-sorting.jpeg` / `pallet-repair-nail-gun-closeup.jpeg`, owners `geo-pallet-owners-illustration.jpg`,
  3D drawings `*-3d.png`, form drawings with typos fixed. Image paths must be written in full
  ("/wp-content/uploads/…"), not `${U}/…`, or the optimizer skips them.

## Homepage product tiles (2026-12-01)

- "Explore Our Wooden Pallet Products" tiles (`content/data/products.ts`): 4-Way, Block and Crate were 300 px (blurry),
  2-Way 534 px. Replaced with the full-size originals of the same 3D drawings from `2025/02/` (4-Way 2560, Block 1920,
  Crate 2000, 2-Way 2560); Custom tile now uses `2026/02/custom-pallet-frame-3d.png` (2560). Tiles load 640 px WebP.

## Forms

- `components/forms/SchemaForm.tsx` renders forms from JSON in `content/forms/*.json` (show/hide rules,
  fold-out sections, hints). Dark variant (homepage/contact) and light variant (pallet inquiry forms).
- `components/forms/Dropdown.tsx`: custom accessible dropdown used for every select field and the CA/US
  phone code (styled list, check mark on chosen option, keyboard support).
- Short quote form (`content/forms/quote.json`): full name, email, phone (CA/US code), company,
  pallet type, heat-treated (Yes/No), quantity, delivery location. On success it offers the
  detailed inquiry form (`/pallet-inquiry-forms/`), pre-filled through sessionStorage (`lib/prefill.ts`).
- Spam protection (`lib/spam.ts`): honeypot, phone validation (fake/555 numbers rejected; area codes
  outside BC/Washington are flagged), throwaway emails rejected, email typo hint, junk names, no links,
  max 3 sends per hour per browser.
- Sending: `submitForm()` in `lib/forms.ts` POSTs JSON (as text/plain, files base64 inside) to
  `NEXT_PUBLIC_FORM_ENDPOINT` (GitHub variable `FORM_ENDPOINT`).
- **Chosen sending service: Google Apps Script** in the owner's Google account
  (`google-apps-script/Code.gs`, owner guide `docs/FORMS-SETUP.md`): re-checks the request, emails
  NOTIFY_EMAIL (Reply-To = customer, "[Check]" subject for flagged), saves uploads to a private Drive
  folder, logs a row per form tab in the Google Sheet, sends the customer a confirmation (not for
  flagged). Secrets (NOTIFY_EMAIL, TURNSTILE_SECRET) live only in Script properties, never in the repo.
  Owner is testing with a test Gmail first. Turnstile (human check) is optional until go-live.
- Until the endpoint is set, forms show "This form isn't connected yet. Please call…".
- Plan for the sending service is in `README.md` (server re-check, Turnstile, MX check, 6-digit
  confirmation code for flagged submissions, "[Check] " subject prefix, send to office@geopalletltd.com).
  The owner wants **free** options only ("I don't want to spend a penny").

## Next steps (status)

0. **Next session (owner, planned Wednesday after 2026-11-30):** Services page + About page — how to design and
   maintain their content; logistics and packaging topics belong under **Services**. Show options first.
   Also add (owner, 2026-11-30): **custom crates** content, and the **new automated nailing machine ("Woodpecker")**:
   how it helps clients (consistent pallets for automation, faster dispatch, high volume), the company and the team
   (saves time, steadier quality). Facts from owner's post: up to 5 stringers, sizes up to 108″ × 70″, 1,200+/day
   on the line, ~3,000/day total (confirm before showing). YouTube RznO46fOIYs. Ask where it fits (Services vs About).
   Blog: all topics from both owner files are now written (59 articles after the last 9 smaller ones, 2026-11-30).

1. **Forms**: connected and live (2026-11-27). GitHub variable `FORM_ENDPOINT` = the owner's Apps Script
   web app (test Gmail for now). Tested live: quote form → email and Sheet row arrived (owner confirmed
   2026-11-28; rows go to one tab per form, e.g. "Quote request", not Sheet1).
   Still to do: test inquiry form with upload, contact forms, newsletter; switch NOTIFY_EMAIL to
   office@geopalletltd.com; add Cloudflare Turnstile before go-live.
   Local dev uses `.env.local` (gitignored) with `NEXT_PUBLIC_FORM_ENDPOINT`.
2. **UI/UX for the other pages** (About, Products + pallet pages, Services, Blog, Contact, Inquiry
   forms, 404) to match the homepage — show designs for approval first.
3. **Test everything** (links, phones, speed/SEO).
4. Go-live later: point geopalletltd.com to the site, set `SITE_URL` and `INDEXABLE=true`.

## Code layout (owner, 2026-12-12)

- `components/` is grouped by page: `layout/`, `shared/`, `forms/`, `home/`, `products/`, `services/`, `about/`,
  `contact/`, `blog/`, `pallet-3d/`. **`docs/CODE-MAP.md` lists every page and its files: keep it current** when adding
  or moving files. Import components with `@/components/<folder>/<Name>`.
- Unused old WordPress images, the old homepage video and unused components were removed (owner, 2026-12-12).
- Only website files belong in this repo. Social posts, reports/proposals and the client portal live in their own
  folders outside it (`~/Geo Pallet Social Media Content`, `~/Geo Pallet Reports and Proposals`, `~/Geo Pallet Portal`).

## Changes 2026-12-13 (owner)

- **Blog: only the 17 articles from the old WordPress site are live.** The 43 new ones wait in `content/drafts/`
  (not built, no web address; `content/drafts/README.md` says how to publish: move to `content/posts/`, set the date).
  Publish a few a week, not all at once (owner: avoid looking like spam). Links to a draft show as plain text until
  it is published (`lib/posts.ts`). Blog "Start here" skips drafts.
- Industries cards: no numbers, icons only. Quote thank-you: the toolkit PDF box has no "Download" word (whole box
  downloads); "Add exact specifications" is always offered (custom/crate/recycled/not sure → form page with the style
  picker). The quote thank-you shows at once and sends in the background (`instant` on `SchemaForm`; if sending fails
  the form comes back filled in with the error); the Google script is woken when the visitor starts the form (`warmUpForms`).
- Products "Our wood": the ISPM 15 mark (CA-01102 HT · CMSA 385) is inside the Lumber list's "Heat-treated" line; the
  separate line under the list was removed. Kiln-dried stays (done by the mill suppliers).
- Free PDF = 3-page "Pallet Buyer's Toolkit" (`docs/guides/pallet-buyers-checklist.html` → `node scripts/build-guide-pdf.mjs`);
  same file name; review twice a year.
- No cookies are set (no analytics; YouTube only via youtube-nocookie after a click), so no cookie banner is needed
  until analytics/ads are added. No privacy policy page yet (suggested).

## Forms fixes 2026-12-13 (owner)

- Long forms: closed helper drawings no longer cover the fields below (they blocked "Choose file" and Submit).
- Quantity in every long form is a dropdown like the short form ("How many pallets/cribbing?"), filled in from the
  short form; cribbing "How often" too. Number boxes have no browser arrows. "Additional information (optional)".
- Quote reference made by the website at once (`newQuoteRef`, e.g. Q-1213-482); joined by reference AND email.
- Google Sheet: long form after a quote = extra columns in the SAME "Quote request" row (no link, no repeats);
  long form sent directly (Products "Order Now") or a second one = tab "Long spec form". Old pallet tabs unused.
  `Code.gs` changed → owner pastes + redeploys (New version).
- Send limit 5 per hour (website and script). PDF box shows only a gold download icon on the right (no word, no button).

## Contact page test 2026-12-13 (owner)

- All three topics, uploads, delivery check and footer newsletter tested. Fixed: a fast double-click sent a form twice
  (all forms); a likely email typo (gmial.com) stops the first send once; photos-only box rejects PDFs; thank-you box is a
  thin gold outline (no grey); yard appointment shows office hours; newsletter button "Subscribe" + "Thanks, you're subscribed."
- Where sends go: Contact page → email to NOTIFY_EMAIL + Sheet tab "Contact page" (+ photos in Drive folder "Geo Pallet –
  Website uploads"); newsletter → tab "Newsletter sign-up".
- **Job applications** (owner, 2026-12-13): email with the job in the subject and the resume attached (max 10 MB) +
  row in the "Geo Pallet – Job applications" Sheet; resume in Drive folder "Resumes". Contact emails show the topic in the subject.

## Four Sheets + upload folders (owner, 2026-12-13)

- Quotes Sheet (script's own): "Quote request" (long form merged into the same row) + "Long spec form" (direct long forms).
- "Geo Pallet – How can we help (Contact page)" Sheet: one tab per topic. "Geo Pallet – Newsletter subscribers" Sheet:
  tab "Subscribers". "Geo Pallet – Job applications" Sheet: tab "Applications" (+ email with resume attached). All
  auto-made by `otherBook_` (ids in Script properties).
- Uploads: sub-folders "Quote drawings and photos", "Old pallet photos", "Resumes" in "Geo Pallet – Website uploads".
- Owner pastes Code.gs, redeploys (New version), runs `setup` once (emails links to all four Sheets).

## Yard appointment day + time (owner, 2026-12-13)

- "Preferred day and time" split in two: **Which day?** = a box they type in (owner rejected 5 day boxes as too limited)
  and **What time suits you?** = tap boxes Early morning 7–9 / Morning 9–11 / Midday 11–1 / Afternoon 1–4, note "We'll call
  or email to confirm your exact time. Fridays we close at 3 pm."
- Request-and-confirm only: no automatic blocking of booked times (owner: loading time varies). Possible later step:
  add each request to Google Calendar as "pending" (needs a script change).

## Never commit

`geopalletltd.WordPress.2026-11-21.xml` (export), `content-fixes/` (contains personal emails),
`geo-pallet-theme.zip`, `source-assets/`, `.env*`, any token or password.

## Clean-up + Google/AI search (2026-12-13)

- Removed unused code: old page blocks (`PageHero`, `ServiceCard`, `FeatureBox`, `Stat`), ~450 lines of unused styles,
  22 unused icons. All npm packages and public files are in use.
- Every image has a description (alt), incl. blog thumbnails, video previews and the logistics reel's side photos.
- `MEMBERSHIPS` (CWPCA, NWPCA) and `BUSINESS.specialties` in `lib/site.ts`; Google data (`organizationLd`) now has service
  area, memberships, specialities, contact point and both yards. **`/llms.txt`** = plain-text company summary for AI search
  (`app/llms.txt/route.ts`, built from the site's own facts; only real facts go there).
- Services + Contact Google descriptions mention "British Columbia, Canada" / "wooden pallet company". Homepage title and
  description left as approved (2026-11-26).
- Tested all 32 pages at computer (1440), tablet (820) and phone (375): no sideways scroll, broken images or errors.
  Outside links all open (LinkedIn fixed: ca.linkedin.com/company/geopalletltd).

## Homepage + forms changes (owner, 2026-12-15)

- Daily production = **4,000+** everywhere (`COMPANY.dailyCapacity` 4000, shown with "+"; Woodpecker announcement too).
- Quote section has **4 steps**: Tell us what you need → Get your price → **Production** → We deliver (2 × 2 on tablets).
- "How often" choices in every form: One-time order / Weekly / Monthly / **Annually** / Not sure yet (no "Every 2 weeks").
- Quote form delivery choices (owner found long wording too long, then "Rest of BC" too plain): "Lower Mainland, BC" /
  "Other regions of British Columbia" / "Washington border towns, USA", with one note under the box: "Outside the Lower
  Mainland? We'll confirm delivery with you."
- Quote form ends with **two separate optional upload boxes side by side** (owner): "Engineered drawings" (up to 2) and
  "Photos" (up to 3), each PDF, PNG or JPEG only, 10 MB a file (`acceptLabel` checks the type). File names arrive as
  "Drawing – …" / "Photo – …" (`filePrefix`) so the office can tell them apart. No Code.gs change needed.
- **Back button returns to the exact spot** on every page (`HeaderScroll.tsx` remembers each page's scroll position in
  sessionStorage and restores it after Back/Forward, also when the browser reloads the page). Tested home, About, Products,
  Services → Contact (was ~8,000 px off), blog, articles.
- **Homepage product tile pictures (owner, 2026-12-15):** Wood Cribbing, Crate and Wing were re-rendered sharper (EEVEE + AgX
  like the 2-way/4-way files, 3200 px, framed like the old tile at 2560 px; `scripts/blender/render-tile.py`) **keeping each
  model's own wood mapping** — owner rejected re-mapped/tinted wood ("looks cloned, not natural"). Crate = `Crate.blend` as is;
  Wing = `public/models/wing-pallet.glb` in the skid file's lights/camera, its texture swapped for the full-size
  `final-texture.png`, nails shrunk to the skid's size and dark brown (were twice as big and black); Cribbing = `Cribbing.blend`
  with `final-texture.png` (the 2-way/block/custom wood) on its own mapping, no stamp/logo. Skid re-rendered sharp from
  `skid.blend`. 2-way, 4-way, block, custom untouched. Blender files: `~/iCloud Drive (Archive)/Desktop/Geo Pallet Data/wetransfer_2-way-blend_2026-02-13_2238/`.
- Next: homepage hero showing ALL products, moving (owner's boss wants it). Owner picked "A: turntable" (one 3D product
  at a time, turning, bars underneath) but **did not like it once built** (2026-12-15): not used, old hero kept. Revisit later.

## Fixes (owner, 2026-12-15, after testing)

- **Every product shows all six steps again** (Consulting, Planning, Manufacturing, Storage, Heat Treatment & Certification,
  Quality control). The 3-step version for 2-way, 4-way, block and Grade A/B (2026-12-09) was removed completely.
- Long forms: "How many pallets/cribbing?" is a **blank number box** (no dropdown, not filled in from the short form).
- Long-form drawings open only while their box is being filled in (owner: not permanently, too long). Drawing spots with
  no picture (18 in the block pallet form) are hidden instead of showing a broken image. They could get real drawings later.
- About → logo video: "Copy video link" button under the video (`LiteYouTube copyLink`) copies https://youtu.be/dc6iyPsnslM.
- ISPM 15 mark: the curved line from the wheat-ear stem was removed (`stamp.ts`).
- Our wood squares (owner, 2026-12-16): SPF, Hem-Fir and Hardwood show real wood photos the owner ticked in their wood catalog (`public/textures/wood-spf.jpg`, `wood-hem-fir.jpg`, `wood-hardwood.jpg`); Douglas fir (not ticked) keeps the tinted grain.
- (older) Our wood colours follow the trade descriptions: SPF creamy to pale yellow, Hem-Fir light straw, Douglas fir rosy tan,
  hardwood medium brown.
- Homepage quote section: "Prefer WhatsApp? Send us a photo of your pallet" opens WhatsApp (wa.me) with
  `BUSINESS.textNumber` (+1 604 584 4368, the office phone, owner 2026-12-19) — was "Prefer texting?" (owner, 2026-12-15).
- Long forms have the same two upload boxes as the short form ("Engineered drawings", "Photos"; ids `drawings`/`photos`).
  Files chosen in the short form are carried into the long form opened with "Add exact specifications" (`carryFiles` /
  `carriedFiles` in `lib/prefill.ts`, kept in memory, lost on a page reload); going straight to the long form = empty boxes.
- **No numbering on the homepage** (owner, 2026-12-15): "Why Businesses Choose Geo Pallet" has no 01/02/03 and the quote
  steps have no 1–4 badges. Don't add counting numbers to homepage sections.
- **Get a Quote links (blogs, header, About, Services…) go to the homepage short form `/#form`** and now land right on it
  (`JUMP_HASHES` in `HeaderScroll.tsx`); owner rejected a separate quote page (2026-12-15).
- **Google Drive: one folder per customer** (`Code.gs`, owner 2026-12-15): Website uploads / <Quote drawings and photos |
  Old pallet photos | Resumes> / "<Company> – <Name> (<email>)" / quotes split into "Engineered drawings" and "Photos".
  Owner must paste Code.gs + redeploy (New version).

## Homepage wording, industries, delivery check (owner, 2026-12-17)

- Homepage intro: "we pay close attention to the details" (was "obsess over"). Why choose us sub ends "across the Lower
  Mainland, British Columbia and beyond" (owner's exact words; was Vancouver, Surrey and Langley).
- **Industries We Serve = 10 MAIN industries** (owner, 2026-12-18: similar ones grouped, sub-industries named in the line under each title; no breweries/alcohol, no seafood/meat): Food & agriculture, Retail & distribution, Warehousing & logistics, Building materials & construction, Steel & metal fabrication, Heavy machinery & equipment, Aerospace & automotive, Manufacturing, Mining, oil & gas, Recycling & waste. (Was 25, in `content/data/industries.ts`.), on homepage AND Services. Owner: not lengthy, so ONE
  compact row that slides sideways with ← → arrows under it (same arrows as the Products row) + a line "10 industries · swipe
  or use the arrows"; 5 per row on computers, 4/3 on smaller screens, 1.6 on phones. Still no hover effects, no links. **Slides right to left by itself like the Products row** (owner,
  2026-12-18): one round ~55 s, stops while the mouse is over it, list shown twice so it loops; arrows still move one card.
- Contact "Check your delivery location": Hope, Agassiz, Harrison and small Fraser Valley towns now say **yes**; postal codes
  are read anywhere in the text, even half-typed ("V3S 1", "Surrey, BC V3S 1A1"); V0M, V0X (Hope) and V4S (Mission) = yes;
  Squamish V8B = call to check; unknown places = "try your postal code or call us" (not "Sorry"). Hope added to
  the Contact town list and the delivery FAQ. Postal codes are **strict** (owner, 2026-12-18): letter, number, letter;
  the letter O is NOT read as zero ("VOX" = not found). V0X and V0M = yes. V0N (Sunshine Coast, Pemberton, Bowen) = no.
- **Long forms: small gold "i" next to confusing fields** (owner, 2026-12-17): top/bottom boards, board type, fixed/variable,
  board/lead/middle sizes, lengths, wings, stringers, notches (4-way), block type/blocks/block stringers, cribbing sizes, heat
  treated, load weight, racking, pallet size. Text = `"info"` on the field in `content/forms/*.json`; shown by
  `components/forms/InfoTip.tsx` (hover on computers, tap on phones, opens under the label). Plain words, no promises.

## Changes 2026-12-18 (owner)

- Homepage About: heading "Your Local Wooden Pallet Company in Surrey and Langley, BC"; text "With yards in Surrey and Langley…
  across the Lower Mainland, BC and beyond". Why choose us also ends "across the Lower Mainland, BC and beyond".
- **Lead time (owner's boss): new customers = 5 business days for all pallet types.** Regular customers keep stock 1–2 business
  days / custom 1–2 weeks. Shown in the Products facts cards, Services #supply, Contact + Services descriptions, llms.txt,
  the delivery FAQ ("How quickly can you deliver…", rewritten for managers) and the custom-pallets article.
- Long-form "i" explanations cut to one short line each (owner: just enough to prevent confusion).

## Homepage hero = family line-up (owner's pick A, 2026-12-18, TEST, not published yet)

- Owner's boss wanted the hero to show ALL products without looking like a product page. After looking at award winners
  (Forge Automotive, Awwwards Site of the Day: whole range under one headline), owner picked "A: family line-up".
- First try (products grouped like a yard display) was REJECTED (owner: "not organized, chaos, bazaar"). Current
  `components/home/HeroLineup.tsx` = **Apple-style line-up**: all 8 products in equal slots, same size, standing on one
  continuous thin gold floor line, name in small capitals under each, evenly spaced; the row glides slowly and steadily
  sideways in a loop (pauses on hover, still row for reduced motion). Nothing clickable. Pictures = trimmed copies of the
  tile renders: `public/wp-content/uploads/2026/12/geo-pallet-lineup-*.png`. Pre line + H1 above, tagline/lead/CTA below.
- **Then (owner, 2026-12-18, TEST, computer only checked):** the line-up was too close to the Explore products row, so the hero is
  now `components/home/HeroShowcase.tsx` + `HeroShowcaseScene.tsx`: all 8 real 3D models in one row, three on screen (start:
  2-way left, 4-way middle, block right). The middle one shows itself **by itself, no scrolling**: nails pull out, it comes
  apart, one full turn, goes back together, nails drive in, name under it; then the
  row moves one place left. Pieces/nails via `components/pallet-3d/explode.ts`. (The still line-up `HeroLineup` was removed 2026-12-18: the still picture below replaces it.)
- **Update (owner, 2026-12-18):** FIVE products on screen (outer ones smaller), standing on a lit floor with soft shadows
  under each (owner: must not look like floating); tall crate/cribbing scaled down so the row looks even.
  All products stand square to the screen on one straight floor line, same direction (owner: side ones looked tilted and
  floating); the camera uses a long lens (13°) so the side products don't bend.
  Owner, 2026-12-18 (later): no gap under the H1 (shorter stage, pieces lift less), **only the product name** under the middle
  one (no piece/nail counts), a little faster: ~7.4 s per product + 1.1 s move.
  Row starts with 2-way on the far left, then 4-way, block in the middle (owner: never start with cribbing on the left).
  **The 3D custom pallet story (`HeroPallet`, "Built to your size") was removed from the homepage and deleted** (owner).
  Hero wording without repeats (owner: location and year said too often): pre line keeps "Surrey and Langley, BC";
  tagline "New, custom and recycled pallets, built to your load"; lead without location; the year stays only in the numbers row.
- Hidden AI marks (owner asked, 2026-12-18): the website has none. Only the public GitHub repo has CLAUDE.md, AGENTS.md and
  "Co-Authored-By: Claude" in commit notes. Owner hasn't chosen yet: remove files from GitHub / rewrite history / private
  repo (Cloudflare Pages is free with a private repo).

## Changes 2026-12-18 (owner, later)

- No instruction lines under animations (owner: "you don't have to give instruction in every animation"): the Industries
  hint line was removed; only the arrows remain under the row.
- **Products → Our wood = Apple-style wood picker** (owner asked to copy Apple's best section, 2026-12-18; replaced the
  4 sample cards from the same day): like Apple's "pick your colour": left an outlined tile with one big board of the chosen
  wood (with its edge + shadow) and four round wood dots under it (gold ring on the chosen one); right "1 / 4" and one bold
  sentence ("SPF. Spruce-pine-fir. Light and strong…") + the four names. Changes by itself every ~4 s until the visitor
  clicks a dot; pauses under the mouse. `components/products/WoodPicker.tsx`. Boards = `public/textures/board-*.jpg`, made
  by `scripts/make-wood-boards.mjs` from the owner's small catalog photos (turned and book-matched so they stay sharp;
  Douglas fir from the grain photo, rosy tan). Then "Four kinds of lumber. From low-cost Mill Run to heat-treated wood
  for export." + the lumber strip with gold dividers and icons. Bigger wood photos from the owner would still help.
- Hero products bigger (owner): camera closer, stage 42vh. Tall products open wider; **cribbing** gets its own bigger opening
  (`explodeModel(..., { minLift, out })`) so its layers clearly separate (owner: it hardly looked like it opened).
- **Lumber grades on Products → Our wood** (owner, 2026-12-18): heading "Lumber grades." only (owner rejected the "Honest about
  the wood" intro), then ONE compact strip (`components/products/GradePicker.tsx`; owner rejected a tall compare chart: "minimum information, minimum space"): four grade tabs with a gold underline, then the chosen grade's gold tag and five small figures in one row (Knots, Bark, Splits, Decay/fungus, Stain) with thin gold bars; 2 × 2 on phones. Grades: **#2 & Better, #3 / Utility, Economy, Expendable** — the grades on
  the "Lumber" page (December) of Geo Pallet's own 2027 calendar (`~/Downloads/Geo Calender.pdf`, written "Expandable" there).
  Each shows Knots, Bark (wane), Splits, Decay and fungus, Stain as % limits from the NLGA rules (paras 122d Utility, 122e
  Economy, 124c No. 2) for a 2 × 4; small source line under. Expendable is not an NLGA grade: "No set limit" until the owner
  gives Geo Pallet's own rule. Data = `GRADES` + `GRADE_DEFECTS` in the Products page.
- **Why 5 days for new customers** (owner): after the quote is final, an operations engineer visits the client's facility to
  see how they handle, store and ship pallets. In the delivery FAQ and Services "Stock pallets". **Live tracking** (owner):
  "We track every order live, from production to delivery… keep emergency orders to a minimum" in the delivery FAQ.
- Careers: "Yard helper / general labour" replaced by **Material preparation** (sorts and checks lumber, cuts to length,
  stacks cut pieces for the builders); job list ends with **Other** + a "Which job are you looking for?" box.

- Hero: crate, cribbing and custom pallet open FULLY, up/down AND sideways, at FULL size (owner, 2026-12-18: never hold pieces down and never make a product smaller to open it). The stage is 1.5× taller (`ROOM` in HeroShowcaseScene, canvas height in HeroShowcase.module.css) with a wider view so products keep their size, and the products stand low (`LOOK_Y`) with the room above them. **Crate** (owner, 2026-12-18: edge lid and floor boards stayed stuck to the side boards): `explodeModel(..., { faces: true })` moves every board away along its own side too and splits each face into layers, so boards lying on other boards (diagonal braces, the two strips over the lid) come away furthest; floor stays low; nails travel with their board.
- **Services → Logistics = ONE block under the photo reel** (owner, 2026-12-18: separate rows for trucks, facts and drivers looked like "a bunch of sections"): left = "The right truck / for every load." + three gold-check facts (own trucks across the Lower Mainland and Washington border towns, weekly or monthly deliveries, freight partners for large orders) + "Drivers and old pallets" links; right = the four trucks 2 × 2 with gold line drawings and a thin gold cross: Straight truck, Flatbed, Dry van, Tractor-trailer. Source: Geo Pallet's own YouTube video vVBUBcZe_5U (= `~/Downloads/Trucks02.mp4`). `components/services/TruckTypes.tsx`; the old LOGISTICS list and driver row were removed from the page.
- Products → Our wood picker is back to the **original** (owner, 2026-12-18: no lumber effects or animation on the board; don't link the lumber kinds to the board picture). Right side: headline, gold label "Wood" + the four names, gold label "Lumber" + four plain outlined tiles (Mill Run, Standard graded, Kiln-dried, Heat-treated with the ISPM 15 mark), not clickable. No "1 / 4" counter. No photos for the lumber info (owner rejected photo panels, a gold icon scale, squeezed lists and a two-step picker). `LUMBER` in the Products page → `WoodPicker lumber`.

## Whole-site check (2026-12-18)

- All 32 pages tested at 320–1920 px and while resizing the window live: no sideways scroll, broken images or H1 problems.
  Phones (≤700 px): the hero stage is shorter (`.canvas` media rule) and the camera fits the middle product to the width
  (`HeroShowcaseScene`, aspect < 1.3), so there is no empty black band above small products.
- Forms tested with the sending blocked (nothing reached the Sheet): quote → long form (reference, contact details and
  files carried over), Contact (all 3 topics, photos), Careers (photo resume refused, PDF accepted), newsletter.
  Upload label "Product photos (optional)" in the short + long forms (`filePrefix` stays "Photo": Code.gs sorts by it).
  Careers send-limit message no longer gives the sales phone.
- SEO trims: blog index title, logo story seoTitle, Grade B + skids descriptions shortened. Contact H1 is now "Contact Our Surrey and
  Langley Pallet Yards" (owner, 2026-12-18; was "Get in Touch").
- Real end-to-end test (owner OK, 2026-12-18): one of each form sent from the site to the test Gmail/Sheet with made-up
  @geopallet-test.ca addresses (quote Q-1218-463 + its 4-way long form, Contact x3 topics, Careers, newsletter): all "ok".

## Homepage speed: "Picture first" (owner's pick, 2026-12-18)

- PageSpeed (desktop 44, phone "page stopped responding") was almost all the 3D hero. Fix:
  1. A **still picture** of the products shows at once, in a box of fixed height (no page jump): the 3D scene's own first
     frame, `uploads/2026/12/geo-pallet-products-row-wide.png` (3200 × 1260) and `-phone.png` (800 × 800, phones under 572 px).
     The CSS sizes it the same way the 3D camera frames the scene, so the 3D fades in exactly on top. **Retake both pictures
     after any change to the hero camera, floor, START order or product sizes** (they would no longer line up).
  2. The 3D starts only after the page has loaded and the browser is idle, and **not at all** when: reduced motion, data saver,
     ≤ 2 GB memory, or no real graphics chip (software WebGL: SwiftShader/llvmpipe; Google's test is like this). Then the 3D
     code and models are never downloaded.
  3. If the 3D draws too slowly in its first second (most frames over 50 ms) it stops and the picture stays.
  4. Model files: the unused wood pictures inside them were removed (`scripts/strip-glb-textures.mjs`, run after every Blender
     export; skips the recycled Grade A/B models). 8 models ≈ 2.4 MB → ≈ 0.2 MB to download. `MODEL_VERSION` / `V` = "2026-12-18a".
- SEO 66 on the test site = "blocked from indexing" on purpose until go-live. Cache time (10 min) is fixed by GitHub Pages;
  Cloudflare Pages (free) could set longer at go-live.

## Contact + Careers changes (owner, 2026-12-19)

- Contact → Our Yards = **two Google maps side by side** (one per yard, plain Google embed, no API key, load when scrolled
  near; stacked on phones), only "Surrey yard" / "Langley yard" under each: `components/contact/YardMaps.tsx`. Replaces our
  own drawn SVG map (`YardsMap`, deleted). Google maps set Google cookies once shown.
- Removed (owner): the "We deliver to …" towns line + Washington note under the map, and the **"Check your delivery location"
  postal-code check** (`AreaCheck`, deleted; in git history).
- Old pallet pickup note: "We pick up standard size 40 × 48 in pallets: block pallets or stringer pallets." Same wording in
  the FAQ answer and llms.txt.
- Careers: removed "Can you work legally in Canada?" and the line "Please apply with this form only… not for jobs."

## Quote thank-you + Woodpecker line (owner, 2026-12-19)

- **Pallet Buyer's Toolkit PDF removed completely**: no download box in the short-form thank-you; the PDF, its HTML source
  (`docs/guides/`) and `scripts/build-guide-pdf.mjs` were deleted (git history). Thank-you = message + reference number +
  "Add exact specifications" (unchanged).
- Homepage line under the numbers: "Our automated Woodpecker nailing line · Custom builds from 1 × 2 ft to 8 × 30 ft"
  (owner removed "1,200+ a day"). **No per-day figure for the Woodpecker line anywhere** (owner, 2026-12-19): removed from
  About (numbers row now 3: 4,000+, 8 × 30 ft, 250+; stacked on phones), the announcement, llms.txt and `COMPANY`.

## Careers in the header (owner, 2026-12-19)

- Header menu: Home · About · Products · Services · Blogs · **Careers** · Contact (also in the phone menu, from `NAV` in
  `lib/site.ts`). The footer bottom bar now has only "Announcements & Updates". Checked fitting at 1025, 1280 and 1920 px.

## Woodpecker line wording + IPPC symbol (owner, 2026-12-19)

- Homepage line under the numbers: "We use an automated Woodpecker nailing line · Custom builds from 1 × 2 ft to 8 × 30 ft"
  (owner: simple words only, no claims like "helps our nailers build more"). Still no per-day number.
- ISPM 15 mark on Products step 05 (`components/pallet-3d/stamp.ts`): left box now drawn like the official IPPC symbol
  (owner's reference picture): straight stem, the ear on its left as a ladder of grains sloping down into the stem, a short
  tail at the foot, and the letters I P P C down the right side. Middle (CA-01102 HT) and right (maple leaf, CMSA 385) unchanged.

## Fulfilment capacity, lead times, office/sales emails (owner, 2026-12-19)

- Homepage numbers row: "4,000+ · Daily fulfilment capacity" (was "Pallets a day, both yards"). llms.txt says "fulfilment capacity" too.
- **Lead time everywhere = "New customers: 5 business days" and "Regular customers: 1–2 business days" (capital R; on Products shown as two gold-dot points, one per line)** (no more "1–2 weeks custom",
  also for crates and cribbing): Products facts cards, Services, delivery FAQ, llms.txt, draft article.
- **Form emails (go-live plan):** the script runs in the office@geopalletltd.com Google account (owner chose @geopalletltd.com, not
  @geopallet.ltd.com). Script property `SALES_EMAIL` = sales@geopalletltd.com gets ONLY the sales forms (short quote + detailed
  pallet forms); `NOTIFY_EMAIL` = office@geopalletltd.com gets Contact, Careers, newsletter. Sheets: Sales (Quote request + Long
  spec form), How can we help (tab per topic), Careers (tab per job), Newsletter. Steps in `docs/FORMS-SETUP.md` ("Moving to the
  office account"). Still on the test Gmail until the owner sets it up and gives the new /exec address for `FORM_ENDPOINT`.

## Sales forms setup (owner, 2026-12-19)

- Sales forms = homepage short quote form + detailed (long) pallet forms. Data stored in the **office@geopalletltd.com** Google
  account; each send emailed to **sales@geopalletltd.com** (`SALES_EMAIL`). Short form = one row in "Quote request"; continuing to the
  long form fills the SAME row; a long form sent directly goes to tab **"Long detailed submission"** (was "Long spec form").
- Uploads: one Drive folder per customer **named after the company** (company "Clara" → folder "Clara"; no company → person's
  name), with "Engineered drawings" and "Photos" inside. Owner must paste Code.gs + redeploy in the office account.

## ISPM 15 mark = two boxes (owner, 2026-12-19, from their "HT Stamp.pdf")

- `components/pallet-3d/stamp.ts`: box 1 = IPPC symbol | CA-01102 over HT (one dividing line), a small gap, then box 2 =
  maple leaf, CMSA, 385. Shown on every product in Products step 05.
- (later, owner) Leaf box a little wider, leaf much bigger and right above CMSA. The mark stays on its usual spot on every
  product; when boards above cover part of it (wing pallet, skid), only the close-up camera angle goes lower (24° → down to 0°)
  until the whole mark is visible (`ProcessScene`, tested from the camera's real position). Don't move the mark to another side.
- Wood (`components/pallet-3d/wood.ts`): each board sits inside ONE copy of the wood picture, so no straight join line shows
  across a board or block (owner saw one on the block pallet).
- Recycled Grade A / B (owner, 2026-12-19: blurry, smeared wood where the mark sits): `dressRecycled` in `wood.ts` keeps the
  models' own weathered grey wood photo but lays it along each board (same mapping as new pallets). Grade B's stock picture
  (had a watermark) is replaced by the same weathered photo.

## Header Products menu closes on click (owner, 2026-12-19)

- Clicking any product in the header drop-down closes it at once (`components/layout/MenuCloser.tsx` + `.closed` in
  Header.module.css); it opens again on the next hover after the mouse has left the menu.
