# Collection navigation and product breadcrumbs

Target: Dawn 15.2.0, v0.11. Product type, collection type and model are independent data. A unique piece may also belong to a model family.

## Shared catalogue

Select **Theme settings > Catalogue navigation > Shared catalogue menu**. The Header, Product grid and Product breadcrumbs use this resource. Existing section menu IDs remain as fallbacks when no shared menu is selected. Make type collections root links and model collections their children. A root-level campaign can contain several product types; do not repeat that mixed campaign inside one type's children.

Collection context matches collection URLs/resources in that menu. Collection URLs are resolved through Shopify's `collections` object, so links entered as URLs also expose the collection metafields used for breadcrumbs. Root self-links such as Shop all are deduplicated and supply the displayed all-products label. Three-level menus flatten descendants into one scrolling row. An unmatched collection has no contextual links; a root without children has no empty Shop all row. Filter/sort updates preserve the collection navigation. Collection links navigate normally and start a fresh result set.

For a draft redesign, create a separate menu and select it only in the draft. Menus and collection data themselves are shared across themes. The component never changes collection rules or product memberships.

## Brand links and separator

Add **Header > Secondary menu**, then select a separate information/brand menu. Its links follow the catalogue, with a line before the first link. Drawer uses a horizontal line; inline menus use a vertical line. This is a theme feature, not a fabricated Shopify menu link. Shopify restricts a section with app blocks to one section-level menu picker, so the secondary picker lives in a single optional Header block. Drawer utilities retain their account, localization and social roles and use the drawer background color.

## Stable product breadcrumbs

Place Product breadcrumbs first in the footer group. It renders only on product pages, below product content and above the footer. The current product is unlinked and has `aria-current="page"`.

When the shared menu is configured:

1. A product's optional single collection reference `custom.breadcrumb_collection` explicitly overrides the path, if that collection is in the menu.
2. Otherwise, match the product's Shopify product type to `custom.navigation_type` on a root collection. Create that collection metafield as single-line text and enter the exact product type on each main category; leave campaigns empty. Comparison ignores surrounding spaces and case. The first matching root wins.
3. Within the root, match the configured product Model metafield (default `custom.model`) to a descendant's menu label, using handle normalization. The product must actually belong to that collection. A collection's optional `custom.navigation_model` text can override its menu label for matching. Keep each model destination unique within its root.
4. If no family matches, retain Type → Product. Without a type root, use Shop → Product.

Arrival URLs and campaign membership do not change this path. Model values need not be guessed from product names. An explicit override supports exceptions without changing taxonomy.

Without a shared menu, the legacy contract is preserved: explicit collection override, collection context from the URL, then the smallest represented product collection (menu order breaks equal counts). This fallback supports older installations; migrate intentionally before expecting stable type/model paths.

## Collection heading and SEO

Product grid > Collection title offers **Collection title (H1)**, **Category heading (H2)** and **Hidden**. Existing configurations default to the legacy H2 mode. Select H1 only when another enabled section does not already provide the page's principal title. H1 uses the actual collection title, including campaigns outside the navigation. The optional collection description uses merchant-authored content; empty descriptions add nothing.

CSS class names have no intrinsic SEO value. Clear titles, useful collection descriptions, crawlable links and real pagination matter. Native canonical and metadata output remain host-theme responsibilities. This component does not invent metadata, change robots rules or promise a search ranking. Links and titles are escaped, and navigation is rendered server-side without requiring JavaScript.

From v0.12, an optional Product grid > Collection banner block supersedes the grid's heading mode: the context renders a category label (paragraph), followed by family links and native facets; the banner renders the actual collection H1 and optional description before the products. An unmatched collection still receives its H1. The separate Collection banner section shares this renderer but must remain disabled when the grid block supplies the title. The product breadcrumb algorithm is unchanged.
