# Blog drafts (not on the website)

These 43 articles are written and ready, but **not published** (owner, 2026-12-13): publishing all of them on one day can
look like spam to Google. They are not built into the site and have no web address yet.

## Publish one (or a few) articles
1. Move the file from `content/drafts/` to `content/posts/` (keep the file name: it becomes the web address,
   e.g. `pallet-storage-best-practices.md` → `/pallet-storage-best-practices/`).
2. In the file's top part, set `date:` and `updated:` to the publishing day, e.g. `date: '2027-01-12T09:00:00'`.
3. Run the checks (`npm run check`), then publish as usual (pull request into `main`).

Links from live articles to a draft show as plain text until the draft is published; after publishing they become
links again by themselves. A steady pace such as 1–2 articles a week is a good rhythm.
