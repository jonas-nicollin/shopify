# v0.14.8 migration

Validated on a separate, unpublished Dawn 16.2.0 draft. The original integration baseline remains Dawn 15.2.0; review host patches separately before using them there.

## Edition and a common product template

`product-description` reads the single metaobject reference `product.metafields.custom.edition`. The referenced object supplies `additional_text` (rich text). It replaces template Additional text automatically, without a second toggle. Without an Edition reference, existing template copy and its collection restriction remain the fallback. Gift cards never receive shared copy. The existing combined Read more/fade behavior is retained.

Create an `edition` metaobject definition with `name` (required single-line text) and `additional_text` (rich text), storefront access and translations. Entries use stable handles `permanent-collection` and `one-of-a-kind`. Create a separate single-value `custom.edition` reference. Migrate the existing classification values to these references; do not change the original field type in place. Preserve the source values and any automated collection rules while the published theme still consumes them. The shared unique-item badge prefers Edition and retains the legacy `custom.sub_collection` fallback for unmigrated products.

The incremental `product-edition-ratios.patch` adds an optional Show for collections setting to Text and Collapsible row blocks. Empty means unrestricted. Use it for category-specific Materials/Care content in a common template, preserving other blocks, IDs and configuration.

Back up every old product template before consolidation. Prepare the common `product.json`, then remove obsolete alternate templates only from the authorized draft. Shopify falls back to that default for product template suffixes missing in that theme. Do not change shared product `templateSuffix` values while the published theme still needs its old templates. Before publication, review all old suffixes, unclassified products, special-product copy and legacy smart-collection consumers. After publication, normalize assignments and retire the old classification only as a deliberate catalogue migration. No URL changes or redirects are needed for this template-only transition.

## Main-gallery ratios

Apply `product-edition-ratios.patch` after the v0.14.7 full-width integration and install the current `product-layout` snippet. Media adds `media_ratio` and `mobile_media_ratio`, independently: Adapt to image, 1:1, 3:2, 2:3, 4:3, 3:4, 5:4, 4:5, 16:9 and 9:16. Fixed ratios crop images with cover and preserve Shopify focal points. They apply to every main-gallery layout, not only Stacked. Video/model presentation and the separate lightbox remain unchanged.

The schema defaults are square; preserve explicit merchant values during migration. The existing `constrain_to_viewport` and `media_fit` IDs remain. Their editor controls appear when the desktop ratio is Adapt to image. Constrain to screen height limits native media height relative to the viewport; a fixed ratio takes precedence. Mobile Adapt keeps individual image proportions, while the slider track can retain the tallest slide's height.

## Recently viewed and header

Install `sections/recently-viewed-products.liquid`. The addable section uses the shared `card-product` and global card-gallery options. It records up to 20 product handles locally for 30 days, excludes the current product and renders at most eight cards, newest first. Cards are fetched from the same storefront through the Section Rendering API only near the section. Locale roots and preview theme parameters are preserved. Failed/unpublished products are skipped; blocked storage leaves an empty section hidden. Theme-editor visits do not create browsing history. There is no cross-device history or external recommendation service.

Apply `header-search-spacing.patch` to the integrated Dawn 16.2 header. One search control serves both breakpoints. Mobile uses menu/search at left and account/cart at right, with a centered responsive logo; desktop retains the right-hand tools. Account, search and menu behavior remain native. The Product grid hides the Forms embed while its drawer is open or its floating opener is visible, preventing the teaser from covering filter controls.

## Validation

- Eleven behavioral test files pass, including Edition substitution, gift-card exclusions, collection fallback, recent-history validation, request order/failure recovery, locale/preview URLs, deferred loading, blocked storage and duplicate-ID isolation.
- Actual unpublished draft: main media at square default; 3:4 desktop thumbnail layout at 720×960; independent 4:5 mobile at 390×487.5; Adapt restores square, landscape and portrait proportions. Thumbnail selection and separate lightbox opening, image selection and closing checked on desktop/mobile viewports.
- Header checked at 320, 390 and 1440px, one search, account retained and no horizontal overflow. Recently viewed cards appeared in browsing order and excluded the current product.
- Edition-specific descriptions and the common-template fallback were checked for permanent, unique and gift-card products. Gift-card amount/recipient controls remain present; jewelry Materials/Care rows are absent there.
- Collection regression: 95 → 43 → 95 products, automatic pagination 48 → 95, and floating Filter opening with the Forms teaser hidden.
- Installed files were read back and compared with prepared files. Existing Theme Check baseline findings remain; no new errors in the changed modules. These are browser viewport and automated checks, not a new physical-device sign-off.

Keep merchant copy, counts, template JSON, screenshots, migration maps and exact backups in private verification storage. The published theme remains unchanged. No publication is included in this release.
