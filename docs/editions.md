# Tecirc editions

The three roots are `/dev/test01/`, `/dev/test02/` and `/dev/test03/` under the configured base URL. Pages are public, with noindex metadata. They are excluded from the public sitemap. Editor routes use the existing editors, including their real draft and publishing destinations.

## Content and routes

Jekyll in GitHub Pages safe mode renders each route from a short front matter file. Articles, galleries and localized pages remain in their original locations. The controls reuse the existing theme source with per-edition storage keys and analytics initialization removed.

Existing content edits appear at build time. When adding or renaming content, run `node scripts/edition-routes.mjs` from the repository root and commit the new route files. For a removal or rename, also remove the obsolete stubs from all three roots. Keep the original URL case. The singular `note/` redirects to `notes/`.

## Verification

Build with GitHub Pages Jekyll into `_site/tecirc` using the normal base URL. Run `node scripts/audit-editions.mjs` to compare rendered articles, captions, navigation and indexing directives. Check this after changing the Home, About and Privacy markup, which supplies the copy for the edition layout.

For browser checks install Chrome and `npm install --no-save playwright-core` in a temporary checkout. Serve `_site` with `python3 -m http.server 8050 --directory _site` and run `node scripts/check-designs.mjs` from a second terminal. The browser checks block requests outside the local server and do not exercise publication.
