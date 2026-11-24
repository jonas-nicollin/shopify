# v0.13 migration — banners, navigation and menu video

Target: Dawn 15.2.0 with the v0.12 integrations. Back up the exact draft files and merchant JSON before installation. This library contains no merchant JSON or assets. Do not publish as part of installation.

## Installation order

1. Update `collection-banner`, `collection-path`, `collection-context`, `menu-promotions`, `main-collection-banner`, `main-collection-product-grid` and `product-breadcrumbs` together.
2. Merge the seven `integrations/dawn/v13-*.patch` reference diffs into the host. They target the previous reviewed integration, not pristine Dawn. Preserve unrelated host modifications. `facets` adds the optional `group_drawer_sort` argument; only Product grid opts in. Other native callers retain their existing behavior.
3. Migrate merchant template settings **after** installing the new schemas; Shopify discards unknown setting IDs when saving JSON against an old schema. Reopen the saved JSON and compare its effective settings.
4. Create/select a canonical collection menu in Theme settings > Catalogue navigation > Breadcrumbs menu. Retain `catalog_navigation_menu` as the setting ID. The obsolete `catalog_model_path` control is retired; stored values may remain unused.
5. Merge any old Secondary menu items into the Header's Main menu, preserving order and destinations, before removing the secondary block from header-group JSON. The original menu resources can remain unused. Header `menu` and promotion block type `menu_image` are unchanged. `menu_group_start` adds optional spacing before an exact root label, without a line or a second menu.

## Banner migration

The v0.12 `collection_banner` block becomes Product grid section settings, under **Collection banner** after Section padding and before Editorial media. Migrate before removing that block from `blocks` and `block_order`:

| v0.12 | v0.13 |
| --- | --- |
| Enabled banner block | `show_collection_banner: true` |
| Block `show_collection_image` | Same ID at section level |
| Block `show_collection_description` | Existing section ID `show_collection_description` |
| `overlay_opacity` | `image_overlay_opacity` |
| Desktop/mobile ratios | One `media_height` control, matching Editorial push; select an existing ratio or Small/Medium/Large/Full height |
| `text_position: overlay` | `content_position: bottom-center`; below-image layout is retired |
| Text over/below image | Text overlays an available image; text-only introduction when image is unavailable/disabled |
| Image override | Retired: assign the appropriate image on each collection |
| Overlay color scheme | `banner_color_scheme` supplies base colors; choose `text_color` Light or Dark and `enable_overlay` |

Inspect the actual old setting keys when migrating a customized host; never copy another shop's JSON. An unsupported old 21:9 ratio has no exact Editorial push equivalent: choose a height deliberately rather than silently treating it as a portrait. The former separate mobile ratio and image override are intentional retirements requested by the new presentation contract. Retain the old values in the private backup.

The standalone section retains its original `show_collection_image`, `show_collection_description` and `color_scheme` IDs. Its v0.12 presentation controls require the same mapping to Editorial push controls. It remains optional; do not enable it alongside the grid banner.

The banner owns one H1 using the actual collection title. Category context above the family links is a paragraph. Image/title/description are collection-owned, with no global image picker. Without an image, content uses the normal page margins. Responsive native image output preserves the image focal point. Prioritize image loading only for the main above-the-fold image. Text can increase the height instead of being clipped.

## Width and facets

The base patch establishes `--site-gutter` once: 4.266vw below 750px, 3.333vw from 750px. Standard page/header/utility containers use it; specialized narrow text measures remain unchanged. Bounded `page_width` and `page_full_width` settings are preserved.

`full_width` removes product-layout side padding. The collection navigation and horizontal/drawer filter toolbar retain site margins independently. Drawer sorting moves into the existing panel; it uses native options, form names and URL parameters. Vertical desktop filtering remains a sidebar layout: the results and banner occupy its results column. Automatic pagination appends product items only, while filtering replaces the owned section contents including the banner.

## Breadcrumbs and video

See [the navigation contract](collection-navigation.md) for membership, ambiguity and override behavior. No product type/Model field is consulted. Visible breadcrumbs and `BreadcrumbList` JSON-LD use the same selected path. Existing section-level `navigation_menu` IDs remain fallbacks when the global menu is empty.

Menu promotions accept a hosted Shopify `video` setting. The existing optional image acts as poster; otherwise use the video preview image. Videos load only while visible in the active menu panel, play muted/inline, and pause on closure, submenu changes, hidden tabs or leaving the viewport. Reduced-motion users start playback manually. Play/pause is a separate accessible button, outside the destination link. Disconnecting the element releases its observers/listeners. No third-party video player is added.

The editor advises short, compressed clips (5–10 seconds, 2–5 MB). Shopify's standard video setting has no custom duration/file-size validation attributes; these are recommendations, not enforced input limits. A custom app would be needed for a separate upload-validation workflow.

## Acceptance

Run `npm test`. On the actual unpublished draft check desktop/mobile widths, a collection image and text-only state, contrast, one H1, sorting plus filters, subsequent pages, gallery controls, the complete header menu and its gap. Check a unique breadcrumb path, an ambiguous sibling path and an explicit primary collection. Parse the emitted JSON-LD and compare it to the visible trail. Test a real hosted promotion video through opening, pausing, submenu transition and closing; restore temporary test media. Reopen saved code/config to confirm persistence. Browser emulation is not physical-device touch testing.
