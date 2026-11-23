# v0.9 migration — menu images and editorial intervals

Target: Dawn 15.2.0. Preserve the exact working draft files before installation. This adds optional capabilities; it does not upgrade Dawn or publish a theme. Merchant menus, settings, images and product references remain outside this public library.

## Files and existing settings

Replace `sections/main-collection-product-grid.liquid` and `snippets/collection-context.liquid`. Add `snippets/menu-promotions.liquid`, then merge these host patches while preserving other customizations:

- `integrations/dawn/menu-images-header.patch`
- `integrations/dawn/menu-images-header-drawer.patch`
- `integrations/dawn/menu-images-header-mega-menu.patch`

The existing header, menu selection, color scheme, app blocks and desktop-menu setting remain intact. The Header block limit increases from 3 to 50 to allow optional Menu image blocks. No block is added automatically. No changes to Dawn's shared drawer JavaScript or base styles are required.

## Configuring images

In the theme editor, open **Header > Add block > Menu image**. Choose an existing image, an optional title and a destination link. Add multiple blocks for multiple images; their order follows the Header block order.

**Menu level** targets a panel using the full path of menu labels:

| Value | Drawer | Mega menu |
| --- | --- | --- |
| Empty | Main menu panel | No root panel; visible in the mobile drawer only |
| `Necklaces` | The Necklaces submenu | Beside the Necklaces links |
| `Shop > Necklaces` | The nested Necklaces submenu | Below the corresponding child column |

These are examples, not installed merchant destinations. Whitespace around `>` and letter case are ignored. Renaming or translating a menu label requires updating its path to match the rendered labels. Avoid `>` inside labels. A leaf without a submenu has no Drawer panel. Dawn's existing three-level navigation limit remains unchanged.

Images are optional at every panel. A missing image or unmatched path adds no empty layout container. Desktop Drawer images appear beside links; mobile images follow the links. A single desktop card is kept compact, and multiple cards form two columns. Images use a 3:4 crop, preserve Shopify's focal point, and load through native `src/srcset`. Captions and surfaces use the host typography and theme colors. Provide a meaningful image alt text when there is no title.

The integration preserves Dawn's native opening, closing, keyboard and focus behavior. The small wrapper only adapts desktop drawer width to the deepest open panel. Revalidate if a host changes Dawn's menu DOM or focus handling. Dropdown mode is unchanged; image support covers Drawer and Mega, with the Drawer retained on mobile.

## Isolating navigation changes

Shopify menus are store-wide resources. Duplicate the published header menu and select the duplicate only in the draft Header before changing its hierarchy. Keep the published menu untouched. Use the same collection destinations as Collection context, especially the inclusive type collection for View all. A permanent-only subset is a different destination and must not masquerade as that active link.

One of a kind describes the nature of a piece and may overlap a model or family. This navigation change does not alter collection rules, product memberships or metafield classifications. Header and collection menus remain separate resources; matching destinations are maintained explicitly.

## Editorial intervals and product media

`editorial_interval` now increments by 1, preserving its ID, default 16 and range 4–32. Existing values remain valid. For three columns, 15 and 18 count five and six rows of products. The media tile spans two columns and two rows on desktop; its placement also depends on existing tiles and dense grid packing. An interval is a product count, not a promise of a fixed visual row count at every viewport. Pagination keeps the global result offset.

The product media contract is unchanged: `custom.editorial_media.media` resolves a media field through a metaobject reference, with optional `alt`. Empty or unsupported media still falls back to the second product image, then the featured image. A second image is not necessarily a worn photograph. Inspect the actual gallery, reuse an existing file reference, and avoid overwriting an existing editorial choice without review.

Product metafields and metaobjects are shared across themes. Before a draft-only trial, check whether the published theme consumes the field. A product field change itself cannot be confined to a theme. Menu image blocks, however, belong to that theme's Header configuration.

## Acceptance

Run `npm test`. On the actual draft, verify Drawer root and submenus, back/Escape/focus, optional images, image destinations, mobile scrolling, Mega menus and a panel with no media. Test the full three-level hierarchy if the merchant uses it. Check View all's destination and active context state.

Verify three-column intervals 15 and 18, pagination boundaries, sorting and filters at desktop and mobile widths. Validate one product media reference and its alt text in a rendered editorial tile. Restore temporary test settings. Browser emulation does not replace physical-device testing; this release does not newly validate hosted-video playback.
