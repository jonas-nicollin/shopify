# v0.12 migration — collection banner and category context

Target: Dawn 15.2.0 with v0.11 integrations. Back up the exact affected draft files and template JSON before installing. Do not publish as part of this migration.

1. Install `snippets/collection-banner.liquid` with its existing `media-aspect-ratio.liquid` dependency. Update `snippets/collection-context.liquid` and `sections/main-collection-product-grid.liquid` together.
2. In the collection template, add **Product grid > Collection banner**. This optional block is limited to one instance. Existing templates without it keep their previous behavior and settings.
3. Disable any separate collection banner/H1 section when using the block. The category label above navigation becomes a paragraph; the banner owns the collection H1. Keep exactly one intended page title across enabled sections.
4. The block uses the current collection's title, description and image. The optional image override applies to every collection sharing the template unless connected to a collection-specific dynamic source. No image, or Show collection image disabled, produces a text introduction. Empty descriptions add no placeholder text.
5. Configure desktop/mobile ratios independently, text over or below the image, gradient opacity and theme color schemes. Check contrast on the actual selected image; the overlay scheme supplies both text and gradient colors. Native responsive image output preserves the image focal point. The hero is loaded eagerly at high priority; avoid adding multiple above-the-fold heroes.
6. If independent placement is needed instead, install `sections/main-collection-banner.liquid`, which shares the renderer. Its existing `show_collection_description`, `show_collection_image` and `color_scheme` IDs are preserved, including the native image-disabled default. Do not also add the grid banner block. Set the grid heading to Category title or None to avoid another H1.

## Layout and host dependencies

With the block, document order is category label → family links → filters → collection banner → products. With vertical desktop filters, the banner remains within the results column beside those filters. The banner is inside ProductGridContainer, so the existing section-rendering controller owns filter/sort updates. Automatic pagination appends only product items and does not duplicate the banner.

Collection links still navigate to collection URLs. They are not facets that filter an unrelated collection in place. No detached navigation section, new request controller or breadcrumb algorithm is introduced.

The renderer uses Dawn's color-scheme and typography variables, `page-width`, `rte`, Shopify image objects and compiled snippet styles. No new client script or dependency is needed. All new UI uses configured theme colors. Merchant template JSON, images and collection copy stay in Shopify, outside this library.

## Validation

Run `npm test`. On the authorized draft, verify one H1, the parent category label and active family, image/no-image states, a campaign outside a product type, filters, sorting, subsequent pages and gallery controls at desktop/mobile widths. Reopen saved files and theme settings to verify persistence. Check the direct page-2 canonical remains self-referential. Browser viewport emulation and simulated controls do not replace a physical-phone touch test.

This migration does not modify collection rules, product data, existing gallery settings, menu promotion media, breadcrumbs, metadata or indexing policies.
