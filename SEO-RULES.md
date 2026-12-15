# SEO rules for cyberxpert.ae

Added 2026-12-03 after Search Console flagged "Duplicate, Google chose different canonical than user".
Cause: `/` and `/en` served the same English page, so Google saw two copies.

## Rules for every change
1. One URL per page. Homepage: `/` (English) and `/ar` (Arabic) only. `/en` redirects 301 to `/`.
2. Every indexable page has its own self canonical: `<link rel="canonical" href="https://www.cyberxpert.ae/<path>">`.
3. Never add a rewrite that serves the same file at two paths. Use a 301 redirect instead.
4. Every new page goes in `sitemap.xml` with the exact canonical URL (www, https, no trailing slash, no query).
5. Client demo pages (e.g. `/gharayaf/website/`, `/yasmeen/`) either canonical to the client's own domain or are redirected, never left as a second copy.
6. Ads and UTM links may add `?utm_...`, the canonical always stays the clean URL.

## Check before each push
- [ ] No two paths serve the same HTML (check `vercel.json` rewrites)
- [ ] New page has a self canonical
- [ ] `sitemap.xml` updated
- [ ] After deploy: URL Inspection in Search Console on the changed page
- [ ] After deploy: open the page, press «أوافق» on the consent bar, reload, and check the console has NO "Content Security Policy" errors and a `g/collect` request is sent (added 2026-12-15 after GA4 was found blocked by CSP).
