# v0.14 migration — simpler collection controls

Target: Dawn 15.2.0 with the reviewed v0.13 integration. Preserve an exact copy of every affected host file and merchant configuration before applying changes. Do not publish the theme.

## Installation

Update `sections/main-collection-product-grid.liquid` and `snippets/collection-context.liquid`. Apply the seven `integrations/dawn/v14-*.patch` reference diffs to the matching v0.13 host files, preserving unrelated modifications. The new Featured collection integration is a small patch to Dawn's native section; it continues to use the shared `card-product` snippet.

## Settings and behavior

- `collection_title_mode` is intentionally retired. Without a banner, Product grid automatically renders exactly one H1 from the current collection title. A nested collection retains its category label and family links, followed by a compact H1 and its available description. Roots and unmatched collections receive the H1 at the top. With a banner, the banner remains the sole H1 owner. Do not enable a second standalone banner alongside this grid.
- `editorial_video_autoplay` is intentionally retired. Editorial videos always opt into visible-only autoplay, remaining muted/inline and pausing offscreen, on hidden tabs, or for reduced motion. Accessible manual play/pause remains available. Existing stored values are ignored.
- Native Featured collection's `show_description` control is intentionally retired. Its own `description` setting remains. Before upgrading another host, copy collection description text into the section's own description if that merchant wants to preserve the same text. Do not automatically write shared collection descriptions into every section.
- Keep `full_width` unchanged. Product media in native Featured collection now reach both edges in grid and carousel modes, including mobile; the heading retains the site gutter. Other native section callers are untouched.
- Keep `spacing_grid_horizontal` and `spacing_grid_vertical` unchanged, with a maximum of 80px and a step of 4px. Existing values and Dawn's mobile scaling remain unchanged. These settings affect all native grid consumers, not just product cards.
- Keep Header `menu_group_start` unchanged. It accepts comma-separated exact root menu labels, trimming surrounding spaces. A single existing label still works. Blank segments do nothing; the first item never receives a preceding gap. Commas inside a menu label are not supported as literal text. This is a theme presentation feature, not a Shopify menu item type.
- The two Menu promotion help paragraphs are removed; video/image/path setting IDs and behavior are unchanged.
- Native facet drawers use the existing localized `products.facets.filter_button` label instead of `filter_and_sort`. Sorting controls remain in the same panel. Search's native drawer receives the same label simplification.

No merchant JSON migration is needed. Removed control values may remain stored but unused. Collection banners remain optional and are disabled by default; disabling them does not remove the collection H1 or navigation. Merchant settings, assets and private audit evidence must not be committed to this public library.

## Acceptance

Run `npm test`, then inspect the actual unpublished draft on desktop and mobile widths. Verify nested/root/campaign H1 ownership, active navigation, filtering plus sorting, appended pagination and gallery controls. Check native Featured collection in grid and carousel modes at both widths; test multiple root menu labels and restore test settings. Reopen saved code to verify persistence. Browser emulation is not a physical-device test.
