# Michael’s Stuff — Owner how-to and AI handoff

Updated December 4, 2026. This public guide travels with the repository; it contains no account credentials.

## Open the site

- [Storefront](https://floydclaptonblues.github.io/Michael-s-Stuff/)
- [Owner inventory review](https://floydclaptonblues.github.io/Michael-s-Stuff/review.html)
- [Repository](https://github.com/floydclaptonblues/Michael-s-Stuff)

This is a catalog/design preview. It does not take payments, place orders, reserve inventory, calculate taxes, or purchase shipping labels. The owner page is public too; its noindex setting is not password protection. Your selections are private to your browser until you download and share them.

## Sort the collection and choose prices

1. Open the owner review page. All items appear on one page in alphabetical order. Search by title, platform, or item ID; filters do not erase decisions.
2. Tap an image or photo link to open its pop-up. The original collection photo is displayed inside. Shared photos may contain several items. Reference cover artwork may show a different edition.
3. Choose **Keep** (owner keeps), **Sell** (owner sells personally), or **SPG** (SavePoint Gaming). **Undo choice** returns an item to Unreviewed.
4. Type an optional **Your price (USD)** in dollars and cents. Leave blank if undecided. This does not change the current public store price.
5. Click **Download List Here**, then **Download my list** for readable Markdown, or **Print my list** to print/save PDF through your browser. Downloads include all items, including those hidden by filters and those still unreviewed.
6. Under **Backup or continue on another device**, use **Download backup (JSON)**. Keep this editable backup. On another device, use **Open saved backup** to restore it. Matching imported decisions and supplied prices replace current values; other items stay unchanged.
7. Attach the file to your own email/message to your site editor. Nothing sends automatically.

Download JSON before clearing browser data, changing browsers/devices, transferring the repository, or changing the domain. Saved progress belongs to the browser profile and site address, with no cloud sync. The storefront shopping stash is separate from owner decisions. Neither is an order.

## Inventory and photos

At handoff there are 524 listings: 516 games and 8 hardware/accessory entries across 29 platforms. 459 games have reference artwork; 57 use original collection photos. Broken reference artwork also falls back to original photos. Both storefront details and owner photo pop-ups display the original collection photo.

Inventory was transcribed from pictures, not physically verified. Confirm editions, duplicates, contents, condition, and availability. Cases imply complete-in-box for pricing only; manuals and functionality are not certified. Coins/history await supplied inventory.

The repository contains optimized WebP versions of original photos. Full-resolution camera originals remain in the builder’s supplied ZIP; obtain that archive privately from the builder. Internal research excluded from GitHub is optional additional handoff material, not a runtime dependency. Reference covers are hosted externally and may become unavailable.

## File map for the next maintainer

| Files | Purpose |
| --- | --- |
| `catalog.json` | Editable inventory, stable IDs, photo references, dated price sources |
| `photos.json`, `assets/photos/`, other `assets/` | Photo index, original-photo WebP copies, item crops, local fonts |
| `cover-art.json` | Reference-cover map by ID, with sources and matched titles |
| `cover-art-unmatched.json` | Snapshot of 57 unmatched games; refresh after new matches |
| `catalog.js`, `cover-art.js` | Generated browser data; rebuild after JSON edits |
| `index.html`, `app.js`, `style.css`, `core.mjs` | Storefront, filters, pricing, stash, photo pop-ups |
| `review.html`, `review.js`, `review.css`, `review-core.mjs` | Owner review, prices, photo pop-ups, exports/imports |
| `scripts/build.mjs`, `server.mjs`, `package.json`, `tests/` | Build, local preview, checks |
| `OWNER-DECISIONS.md` | Legacy static checklist, not anyone’s live saved decisions |

## Update inventory and apply owner decisions

Keep existing IDs stable: choices and stashes match IDs, not titles. Do not regenerate IDs when renaming, sorting, or changing images. Edit `catalog.json`, preserve photo links, then build/test. For new covers, verify title/platform/region/edition, add the ID mapping in `cover-art.json`, and rebuild. Omit unreliable matches to use the original photo.

Use the owner’s downloaded JSON to apply decisions. Join by ID and check unknown/missing IDs. Agree which Sell/SPG entries remain on the public page. Unreviewed does not mean remove. Preserve removed inventory in version history. The review page never applies these changes automatically.

Review schema version 2 stores `currency: "USD"`, item statuses, and nullable integer `ownerPriceCents`. Version 1 imports remain supported without replacing current custom prices. Use the importer/exporter in `review-core.mjs` rather than inventing a format. Browser storage keys are `michaels-stuff-owner-review-v1` for decisions and `michaels-stash-v1` for the storefront stash; the storage key suffix is not the export schema version.

All source money is integer cents. The build recalculates `priceCents` from `marketCents` using market × 1.05, rounded to cents. Null prices remain pending. **Do not simply edit `priceCents` to adopt an owner price: the build overwrites it.** Implement an explicit owner-price override consistently in build logic, price labels, details, totals, exports, and tests, while retaining market references separately. Refresh dated market sources before sales.

## Run, check, and publish

Use Node.js 20 or newer. No package installation is needed. From the repository folder:

```sh
npm test
npm run build
npm start
```

Open `http://127.0.0.1:4173` and `/review.html`. Use the server rather than opening HTML directly: browser modules need HTTP. Fonts are local: DotGothic16 headings and Chicago Classic body text.

Before publishing, check both pages, search/filter combinations, matched and unmatched game images, originals inside both pop-ups, choices/prices after filtering and reload, Markdown/JSON downloads, JSON restore, printing, and mobile layout. Use a separate browser profile for experiments to protect real owner selections.

Current Pages publishing is **main → / (root)** with `.nojekyll`. Commit source changes and regenerated `catalog.js`/`cover-art.js` to main. Pages serves root files, not `dist/`, and does not run the Node build for you. Verify deployment status and live pages afterward. Update asset query versions when browser code changes and refresh cached pages. Revert a bad commit to roll back, then verify deployment.

The build also produces `dist/` for other static hosts. README documents a Cloudflare Pages option and links the GitHub Pages terms. Keep Pages as the current demo; choose suitable hosting before enabling commerce.

## Transfer ownership

Providing this guide does not itself transfer any accounts. The owners need GitHub access, hosting access, and control of their domain registrar/DNS.

1. Download owner JSON backups and a repository backup. Record current Pages settings, custom domain if any, and DNS configuration. Do not commit credentials to this public repository.
2. Arrange access for the receiving GitHub account/organization. When ready, use repository **Settings → General → Danger Zone → Transfer ownership** and follow [GitHub’s transfer instructions](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository), including acceptance and eligibility.
3. Verify owner administrative access and [Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). A new repository owner/name can change the default Pages address; verify it rather than relying on redirects.
4. Update site/repository links in README, this guide, and the owner page’s guide link. Configure domain/DNS and HTTPS under owner-controlled accounts. Reconnect any third-party hosting integration under their account.
5. Import saved JSON at the final address. Verify photos and downloads. Transfer the full-resolution photo ZIP and any private research separately.
6. Connect the owners’ AI to their own repository access or provide a local checkout. AI account access, repository ownership, and DNS permissions are separate. Never put passwords, access tokens, Stripe secrets, or private customer records in public files or browser code.

## Future checkout and USPS

The current cart/stash is a downloadable wish list only. USPS domestic/international descriptions do not calculate rates. For commerce, obtain confirmed inventory/condition, contact and return policies, shipping origin, parcel weights/dimensions, destination policy, and payment-provider details. Implement authoritative server-side pricing/inventory, verified payment webhooks, and shipping/tax services on suitable hosting. Keep secrets server-side. The existing visual arrangement is not a functioning order system.

## Starter brief for the owners’ AI

Read README.md and OWNER-HANDOFF.md, inspect the latest remote repository and local changes, then carry out the owner’s authorized request. This is a vanilla static HTML/CSS/JavaScript site. Preserve stable IDs, original photos inside both photo pop-ups, original-photo fallback for unmatched covers, one-page alphabetical review, Keep/Sell/SPG, custom USD prices, Download List Here wording, and compatible JSON backup/import. Preserve DotGothic16 headings, Chicago Classic body text, and the retro starfield. Owner decisions live in browser storage/exports, not GitHub; obtain the downloaded JSON when applying them. Build/test changes, publish generated browser data alongside source, verify the deployment, and update this guide when behavior or hosting changes.
