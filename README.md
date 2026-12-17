# Shopify editorial components

Reusable product grids, image galleries and collection navigation for **Dawn 15.2.0**. This repository is a component library, not a complete Shopify theme. The current version is **0.14.19**. Dawn **16.2.0** has been checked separately in an unpublished review draft; its native host wrappers remain separate integration patches.

## Install into a draft

Install these files together, preserving existing host customizations:

- `sections/main-collection-product-grid.liquid`
- `snippets/card-product.liquid`
- `snippets/product-card-gallery.liquid`
- `snippets/media-aspect-ratio.liquid`
- `snippets/product-badge-one-of-a-kind.liquid`
- `snippets/collection-context.liquid`
- `snippets/collection-path.liquid`
- `snippets/collection-banner.liquid`
- `snippets/facet-active-values.liquid`

Review the small host patches described in [installation](docs/installation.md) and [the v0.7 migration](docs/migration-v7.md). In particular, the gallery needs its layout asset-registration hook so recommendations loaded after the page receive its CSS and JavaScript. Installing a component does not publish the theme.

Each section contains its Liquid, schema, styles and scripts. Reusable snippets contain their own component code. Shopify compiles the stylesheet and JavaScript blocks. The grid and gallery add no third-party browser runtime.

## Product grid

One Product grid supports optional editorial image/video tiles, numbered pagination or automatic loading, horizontal/vertical/drawer filters, sorting, optional product count, configurable columns, image ratios and full-width layout.

Collection banners are optional. Without a banner, the category context and family navigation remain, and the active family label carries the H1 with unchanged link styling. Root collections use the existing top heading. No separate title/description introduction is rendered. Editorial videos play automatically when visible, unless reduced motion is requested; play/pause remains available.

Enable **Product grid > Collection banner**, after Section padding and before Editorial media. The current collection owns the image, H1 and description; presentation follows Editorial push (height/ratios, position, alignment, heading size, light/dark text and protection overlay). The banner spans the available layout width and becomes a text introduction when no image is available. Drawer and horizontal layouts span the browser width; vertical desktop facets keep the banner beside the sidebar. The optional standalone section shares the renderer; enable only one banner/H1 owner. See [the v0.13 migration](docs/migration-v13.md).

Full-width products have no lateral gutter. Navigation, filter controls and product count retain the central site gutter: 4.266vw below 750px and 3.333vw above. Drawer sorting appears inside the Filter panel. Active filter values also stay inside that panel, with a selected-count indicator beside Filter. Per-value result counts can be disabled independently of the overall product count. Install the [v0.14.5 facets patch](docs/migration-v14-5.md) with the grid. The enabled sticky drawer opener moves to the bottom of the viewport with or without collection navigation, while its toolbar stays in normal flow; see [v0.14.7](docs/migration-v14-7.md).

Editorial positions follow the result order and Shopify pagination offset. The interval accepts every integer from 4 to 32; it counts products independently of the number of columns. Configure **Product media field** with `namespace.key` for a direct image/video file, or `namespace.key.field` for a media field in a metaobject. By default, empty or unsupported values fall back to the product's second image, then its featured image. Enable **Editorial files only** to link each insert to a neighbouring product with an explicitly selected file. Missing slots collapse. The adjacent cards determine the height of the two-row insert. **Inner spacing** uses the Small, Medium and Large steps from Editorial push. Hosted Shopify videos are supported; external-video URLs and list references are not.

Use **Show on cards instead** to select collections that open some cards on their own editorial file. **Card interval** defaults to seven products. Large inserts remain available in all other collections. Both layouts use the same media field.

A configurable Breadcrumbs menu supplies one contextual row and stable product breadcrumbs. The Header uses its own complete Main menu, with an optional gap before one or more comma-separated item labels. Breadcrumbs use menu ancestry and actual collection membership, with an optional primary collection; they do not depend on product taxonomy fields. The row stays below visible header regions; its title scrolls away. Drawer filters use a floating bottom trigger after the inline toolbar scrolls away, with or without collection navigation. A vertical filter sidebar keeps its own sticky behavior. Links scroll horizontally with gradient-backed directional buttons when they overflow. A lone Shop all row is omitted. Sticky behavior is disabled when the grid fits the available viewport. Navigation keeps the normal page width independently of full-width products. See [the navigation contract](docs/collection-navigation.md).

## Shared product cards

Global Product cards settings enable the gallery and choose its optional Bar or Steps indicator. Each gallery shows up to three images, loading extra views on demand. It supports desktop arrows, keyboard navigation, touch swipes and range input. Secondary-image hover remains a per-section setting and works with the gallery enabled. Manual gallery selection takes priority over temporary hover.

Information text uses a common size and inherited theme typography, with spacing on `card__information`. Badge styling is independent: compact square corners, 1.2rem text, theme color schemes, and a top-left unique-item badge. Stock and sale badges keep their independent schemes. Product rating controls and rendering are removed in v0.7.

The components use Dawn's native prices, quick add, facet markup, accessible drawer, icons, translation keys and color variables. These are Dawn adapters, not a theme-independent replacement. Validate other theme versions separately.

## Optional description disclosure

The optional `description-disclosure` snippet shows an introduction and a Read more / Read less control. Its `product-description` adapter adds native Description-block settings for Read more and template-owned additional text, with automatic Edition metaobject text when a product reference exists. Full text remains server-rendered and readable without JavaScript. Existing settings and product records are preserved; template-copy migration is explicit. See [description disclosure](docs/description-disclosure.md).

## Optional product layout

The `product-layout` snippet consolidates main-product styling, supports tall sticky information in both scroll directions and independent desktop/mobile image ratios with cover sizing and Shopify image focal points. Product information > Media includes a Full width toggle. Small Dawn host patches prioritize only the first main-product image and match responsive image sizes to the custom columns. See [product layout and CSS migration](docs/product-layout.md).

## Optional modules

The library also includes Product breadcrumbs, Editorial push, Editorial dispatch, Editorial story, Recently viewed, Gift options and Product Group Variants. Install only the modules needed by the host. Their configuration and content remain in Shopify; see [installation](docs/installation.md).

See [the v0.8 migration](docs/migration-v8.md) for the optional cart packaging preference, currency-label integration and navigation changes.

See [the v0.9 migration](docs/migration-v9.md) for optional linked images in Drawer and Mega menus, integer editorial intervals and clearer navigation carets.

See [the v0.10 migration](docs/migration-v10.md) for the shared Header image ratio, menu image motion, section-owned header styles and the direct editorial file picker.

See [the v0.11 migration](docs/migration-v11.md) for the shared catalogue, secondary Header menu, stable breadcrumbs and optional collection H1.

See [the v0.13 migration](docs/migration-v13.md) for section-level collection banners, true full-width products, menu-based breadcrumbs with structured data, one Header menu and hosted promotion videos. Earlier migration documents describe their respective historical versions.

See [the v0.14 migration](docs/migration-v14.md) for compact collection headings, simplified settings, multiple menu gaps and edge-to-edge Featured collection.

## Validation

Run `npm ci` and `npm test` with Node 18 or newer. Behavioral tests cover Liquid media/navigation resolution, breadcrumb escaping, gallery controls and hover, filter serialization and request races, native image loading and pagination fallback.

Follow [the v0.7 acceptance procedure](docs/validation-v7.md) on the actual draft at desktop and mobile widths. Browser viewport checks and simulated touch events do not replace physical-device testing. Real video playback requires a real hosted video.

Keep merchant settings, theme exports, credentials, screenshots and store-specific validation records outside this public library. Review upgrades in a separate draft; see [Dawn upgrades](docs/dawn-upgrades.md).

See [v0.14.1](docs/migration-v14-1.md) for banner-only descriptions and H1 ownership in the active family navigation.

See [v0.14.8](docs/migration-v14-8.md) for Edition text, common-template migration, main-gallery ratios, the addable Recently viewed section and header spacing.

See [v0.14.9](docs/migration-v14-9.md) for editorial chapters and their navigation, refined mobile header spacing, native recommendation heading settings and balanced product accordions.

See [v0.14.10](docs/migration-v14-10.md) for Edition-based availability labels, controlled app-backed restock alerts, digital gift presentation and native media-width proportions.

See [v0.14.11](docs/migration-v14-11.md) for the theme-owned restock form, separate digital gift template and expanded one-row editorial gallery.

## Modular story and received gift card

Independent editorial introduction, chapter and gallery sections support native section and image-block ordering, with automatic chapter navigation. A configurable received gift-card webpage and optional matching notification use the host typography and native gift-card data. See [the v0.14.12 migration](docs/migration-v14-12.md) for preserving merchant content and keeping store-wide email changes separate from draft work.

Story introduction, chapter and gallery now support automatic short links, bounded chapter navigation and Shopify videos. Chapters offer full-width media; Editorial push offers optional Page width. A new Scrolling text section supports pause and reduced motion, and the received gift card uses a full-page image with a centred panel. See [the v0.14.13 migration](docs/migration-v14-13.md).

Scrolling text now uses the same heading sizes as Editorial push, an optional separator, native Dawn SVG controls and soft edges when contained. Editorial push adds optional outer spacing. The received gift card groups its amount, code and copy action in one frame, with a separate service area. See [the v0.14.14 migration](docs/migration-v14-14.md) for setting migration and icon dependencies.

See [v0.14.15](docs/migration-v14-15.md) for Body text size, adjustable marquee gaps, outer-spacing presets, filter-drawer navigation visibility and the simplified, translatable gift-card panel with optional video.

See [v0.14.16](docs/migration-v14-16.md) for 4px marquee spacing increments, confirmed gift-code copying and the larger centered QR.

See [v0.14.17](docs/migration-v14-17.md) for curated media, optional drawer labels, gift-card artwork and packaging eligibility.

See [v0.14.18](docs/migration-v14-18.md) for editorial links, image sizing, focal points and optional footer artwork.

See [v0.14.19](docs/migration-v14-19.md) for per-collection editorial covers, gallery focal points and the updated footer patch.
