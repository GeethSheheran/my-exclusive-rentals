# My Exclusive Rentals

Next.js site exported to `out/` for Apache/cPanel. PHP renders the blog listing,
articles and both sitemaps. The Next.js export runs without a Node.js process.

## Publishing from the dashboard

Publish a post in Firebase for this website and it appears on the next blog visit
or refresh. Open tabs also refresh when focused and every 60 seconds while
visible. Edits and unpublishing follow the same process. **No per-post rebuild,
file upload, deployment, or restart is needed.**

With the private PHP config enabled, each request to `/blog/` returns HTML with
the current published article cards and links. Each article URL returns the
full story in the shared Next.js template. The browser keeps the server's
cards visible until its first successful Firebase refresh.

## Build and deploy (one time for this fix, then for code/design changes)

```sh
npm ci
npm run lint
npm run build
npm run check:seo
npm run test:blog
```

Use `npm run build` so the prebuild step clears Next.js's saved fetch responses
before generating the fallback listing and sitemaps. Build with the Firebase
settings in `.env.local` (never upload the environment file).

```dotenv
FIREBASE_API_KEY=your-firebase-web-api-key
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_APP_ID=your-app-id
BLOG_SITE_ID=your-site-id
```

`NEXT_PUBLIC_` equivalents are also supported. Firebase web configuration is
included in the browser bundle; access is controlled by the existing Firestore
rules, which allow reads of published posts. Never use an admin/service-account
credential here. The query uses the existing index on `siteId`, `status`, and
`publishedAt`.

Upload the **complete new `out/` contents, including hidden `out/.htaccess`**, to
the same cPanel document root as before. Back up the current files first. The
`.htaccess` replacement is essential: an older rule either rejects new slugs or
serves stale exported article files. Preserve any host-managed PHP/Passenger or
other unrelated directives when merging the supplied Apache rules.

The new article rule takes precedence over old exported article directories.
Upload the assets, HTML, PHP handler and XML files before switching `.htaccess`.
Do not upload `.next/`, source files, `.env.local`, or `node_modules`. The site
needs no Node.js process in production. `npm start` previews the static export
and the browser publishing flow locally.

On cPanel, select PHP 8.1 or later with cURL, DOM and mbstring enabled. After
uploading the export, create `my-exclusive-rentals-blog.php` **one directory
above the document root** (for `public_html`, this is the account home directory).
Use the same project and site IDs as in the Next.js build:

```php
<?php
return [
    'projectId' => 'your-project-id',
    'siteId' => 'your-site-id',
];
```

Apache enables the PHP routes when this file exists. PHP uses the same public
Firestore read rules and needs outbound HTTPS access to
`firestore.googleapis.com`. Rename the private config to
`my-exclusive-rentals-blog.php.disabled` to restore browser-based publishing
and both exported sitemaps while investigating a server error.

After deployment, open a newly published slug directly and refresh it. Confirm
its content, title, and canonical load. Do not enable stale HTML caching on the
blog or the shared shell. Firebase calls fetch current server data.

## SEO behavior

- PHP serves the article, title, description, canonical, and structured data in
  the first response at the existing URL. A confirmed missing or unpublished
  slug returns HTTP 404. A Firestore error returns HTTP 503.
- PHP refreshes `/sitemap.xml` and `/blog/sitemap.xml` from Firestore on request.
  The main sitemap covers the full site. The blog sitemap contains the listing
  and canonical published article URLs. Both are advertised in `/robots.txt`.
- After enabling PHP, verify a newly published article with JavaScript disabled.
  Check the link on `/blog/`, the article body, and its URL in both sitemaps.
  Unpublishing should remove the link and both sitemap entries and return HTTP
  404 for the article. Use Search Console URL Inspection to check the live HTML.

## Verification

`npm run check:seo` uses Python 3 to check initial listing links, sitemap coverage,
robots.txt, the shared shell's indexing signals, and the exported Apache file.
`npm run test:blog` uses Playwright against the static export, intercepts
Firestore reads with test data, and checks publish/edit/unpublish, new-URL refresh,
metadata, draft/site filtering, and retry behavior. It makes no database writes.

Tests use installed Google Chrome on macOS if available. Else install Chromium
with `npx playwright install chromium`, or set `CHROME_EXECUTABLE` to your browser.
For manual testing, run `npm start` and open `http://127.0.0.1:4173/blog/`.
