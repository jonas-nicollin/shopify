# v0.14.9 migration

Validated in the separate unpublished Dawn 16.2.0 review draft. Dawn 15.2.0 remains the original library baseline; review host integration patches against the actual header before applying them.

## Editorial story

Install `sections/editorial-story.liquid`, then add Editorial story to the intended page template. The section owns a page H1, introduction, chapter blocks and three-image gallery blocks. Disable another page-title owner to keep one H1. Set merchant copy, image placeholders, images, captions and optional gallery links in the theme editor; none belongs in this public repository.

Chapter navigation uses native fragment links and remains usable without JavaScript. Desktop shows a sticky vertical rail with labels on hover or keyboard focus; smaller screens show a sticky horizontal chapter list. JavaScript tracks the active chapter and adjusts anchor offsets for the host header. Gallery blocks scroll horizontally below 750px. Theme-editor block selection scrolls to the selected chapter.

Host dependencies: Dawn typography and heading classes, `.page-width`, `.rte`, `.list-unstyled`, color schemes and color variables, grid gap variables, and `.section-header` / `--header-height` for the sticky offset. Image rendering uses native responsive images and Shopify image focal points. All section styles and behavior are contained in the section.

The section does not change a shared Shopify page record, its handle, metadata or template assignment. Integrate it into an existing draft-only page template where preserving the published page is required.

## Existing components

- Replace `sections/recently-viewed-products.liquid`. Existing `heading` and `heading_size` IDs and saved values are preserved. The heading now uses Dawn Related products' inline rich text and five size choices, with matching alignment and bottom spacing. The empty visitor state remains fully hidden; the explanatory placeholder is theme-editor only. History and shared-card loading are unchanged.
- Replace `snippets/product-layout.liquid`. Adjacent product accordions have no extra inter-row margin, and closed summaries have equal top and bottom padding. Inventory icons use a 10px SVG box and hide the outer halo. Stock wording, inventory quantities and availability behavior are unchanged.
- Review `integrations/dawn/header-search-spacing.patch`. It is the complete patch from the pre-v0.14.8 integrated header, not an additional patch to apply blindly twice. For an existing v0.14.8 installation, merge only the changed layout rules. Mobile controls retain 44px targets, use smaller visible icons and two fixed side groups, and cap the centered logo responsively. Account, cart, menu and search remain native.

## Validation and data retirement

Eleven existing behavioral test files pass. The complete private review theme's Theme Check baseline is unchanged; no findings target the changed components. Actual draft checks cover 320/390px headers without overflow, 390/1440px chapter navigation, accordion spacing, first-visit history hiding and four recently viewed shared cards excluding the current product. Related products and Recently viewed headings have matching computed size, alignment and margins. Browser width emulation is distinct from a physical-device check.

Before retiring legacy product classification data after publication, inventory its automated-collection, filter, app and rollback-theme consumers. Back up the data, migrate those consumers, compare collection membership and normalize obsolete template suffixes before deleting definitions. Preserve navigation fields still in use. Keep store-specific worklists and merchant snapshots private. Existing URLs need no redirects when only presentation changes.
