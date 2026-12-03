# v0.14.7 migration

Status: tested in a separately imported, unpublished Dawn 16.2.0 review draft. No publication is part of this release.

- Drawer filters use the floating bottom trigger with or without collection navigation. Vertical sidebar filtering is unchanged.
- Navigation carets align with their outer edges. When stuck, bottom navigation padding moves above the links so the underline meets the product area without changing the navigation's total height.
- The native Description block has Read more and Additional text groups, without redundant help copy. Preview lines and button-label editor controls are removed at the merchant's request; defaults are three lines, Read more and Read less. Existing Custom liquid callers can still override snippet arguments.
- Description and additional copy share the same clamp and fade, including short introductions. Full copy remains server-rendered.
- Add the optional product-media viewer and its small host patch; see `product-media-viewer.md`.
- Add Full width under Product information > Media, with a compatible container selector for Dawn 16.2 and responsive media sizes matching the custom layout. Apply `product-full-width.patch` after the existing product-layout integration.
- Hide the Shopify Forms embed only while a filter drawer or full-screen gallery is open, so app teasers cannot block their controls.
- Preserve Dawn 16.2 collection analytics with `16-2-collection-events.patch`; do not apply that host-specific patch to 15.2.

Preserve all other setting IDs and merchant values. Remove only `preview_lines`, `read_more_label` and `read_less_label` from native Description-block JSON when present. Keep the former values in the private pre-migration backup. No product descriptions, metafield values, collection membership, menu records, URL handles or template assignments change in this preparation.

Validation: all nine behavioral test files pass. Theme Check introduces no new errors relative to the imported draft (the existing translation, settings-key and archive-image findings remain). Actual desktop/mobile viewport checks cover full-width on/off, four-slide media counting, thumbnail zoom, swipe, drawer filtering (95 → 43), remove-all (43 → 95), floating trigger without navigation, navigation caret/padding, and automatic loading from 48 to 95 products. The six changed Shopify files were read back and matched the prepared versions. Live theme code, catalogue records, menus and merchant template assignments were not changed.

For a future single product template, a single-value metaobject reference can replace the existing text classification and own its common rich text. This avoids collection-membership priorities. Migrate existing choices once, retain a default for missing values, and check automated collection rules, badges, translations and live consumers before replacing a field type. This architecture is proposed, not installed in v0.14.7.
