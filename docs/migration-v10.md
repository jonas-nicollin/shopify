# v0.10 migration — header images and direct editorial media

Target: Dawn 15.2.0. Back up the current draft before editing. This release does not upgrade Dawn, alter collection rules or publish a theme. Merchant settings, images, product references and collection audits stay outside this public library.

## Menu images

Replace `snippets/menu-promotions.liquid`. It now depends on the existing `snippets/media-aspect-ratio.liquid` helper. Merge the new `menu_image_ratio` setting and generic Menu level help from `integrations/dawn/menu-images-header.patch`. For an existing v0.9 installation, do not duplicate its blocks or render hooks. The drawer and mega-menu integration patches are unchanged.

**Header > Menu image ratio** applies to every Menu image block in that Header. The default remains 3:4. Available choices are Adapt to image, 1:1, 3:2, 2:3, 4:3, 3:4, 5:4, 4:5, 16:9 and 9:16. Adapt resolves each image's own aspect ratio. Existing block IDs, paths, images, titles and links remain unchanged.

**Menu level** is the path to the panel that displays the image. Leave it empty for the first Drawer panel. For a submenu, copy its label. For a deeper panel, separate ancestor labels with `>`; for example, `Category > Subcategory`. Match the rendered labels, including translations. A leaf link without a submenu has no Drawer panel. Root images are visible in Drawer mode and the mobile drawer; Mega mode displays images attached to its open submenu or child columns.

Linked images scale to 1.035 on a fine-pointer hover or keyboard focus. The image is clipped inside its ratio; the title does not move. Links retain their color and opacity and have no hover underline. Visible cards fade and rise slightly over 420 ms after an initial 280 ms delay, with 70 ms between cards (capped after the sixth). Only the active Drawer panel animates; returning to a panel replays its entrance. Mega cards animate when their native details element opens. Reduced-motion preferences disable both effects. Native Dawn focus, Escape and submenu behavior remain in place.

## Header CSS ownership

Merge `integrations/dawn/header-styles-relocation.patch` into the host. It moves Dawn's header-specific region from `assets/base.css` into a `{% stylesheet %}` block in `sections/header.liquid`: header layout, icons, inline navigation, search modal and menu opening animation. Remove the corresponding old rules only after the Header block is installed.

Shared popup and generic details rules remain in base.css. Drawer and Mega layout assets remain their native component files; promotion-specific rules live in `menu-promotions.liquid`. The shared page-width rule, also used by the utility bar, stays in base.css. Preserve merchant customizations and the existing dynamic Header style blocks. This is a relocation, not a license to replace the host stylesheet. Revalidate the cascade on a different Dawn version.

## Direct editorial file selection

The Product grid's `editorial_media_path` setting keeps its ID and accepts both contracts:

- `namespace.key`: a single product File metafield containing an image or Shopify-hosted video.
- `namespace.key.field`: a single metaobject reference with a media field, as in older installations.

The schema default for new configurations is now `custom.editorial_file`; existing configured paths are not changed automatically. Create a product metafield with type **File**, one value, restricted to media files. Pin it on the product form. Merchants can then select an existing Shopify file or add a new file through the standard picker, without creating a metaobject entry. Define it in the store admin; the theme does not create definitions.

For migration, copy each existing selection to the direct field, then change Product grid > Product media field on the affected templates. Verify the rendered image/video before unpinning the old field. Keep old values and metaobjects until their callers have been audited. Product metadata is store-wide, even when the rendering change is limited to a draft.

Empty or unsupported values still fall back to the second product image, then the featured image. A second image is not guaranteed to be a worn photograph. Direct files use the file's alt text, falling back to the product title; metaobjects can retain their `alt` override. The media picker does not change the gallery order or duplicate files.

## Validation

Run `npm test`. On the actual draft, check Drawer root/submenus/back/Escape, Mega images, search, different image ratios, mobile scrolling and absent-image panels. The shared card already supports horizontal touch swipes while allowing vertical page scrolling; activation remains under Theme settings > Product cards. Do not add a competing Product grid toggle.

Verify direct media in an actual editorial tile, sorting, filtering and subsequent-page loading. Restore temporary menu modes, ratios and grid intervals after testing. Browser viewport tests and simulated pointer events are not physical-device tests. Real hosted-video playback requires a separate video fixture.
