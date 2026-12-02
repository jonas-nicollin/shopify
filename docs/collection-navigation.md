# Collection navigation and product breadcrumbs

Target: Dawn 15.2.0, v0.13. Navigation follows an editable menu tree and actual collection memberships. It does not read product Type, Model, collection-type tags or arrival URLs.

## Two clear responsibilities

**Header > Main menu** is the complete visible site menu, including campaign and brand links. **Space before menu item** optionally adds a gap before an exact top-level label. No second menu or fabricated separator link is required.

**Theme settings > Catalogue navigation > Breadcrumbs menu** is the canonical collection tree. Name the resource Breadcrumbs if useful. It powers product breadcrumbs and the collection context row. It may differ from the promotional header menu. Store menus are shared across themes; use a separate resource for a draft redesign. Existing section-level menu setting IDs are retained as fallbacks when the global setting is empty.

Use collection destinations for categories and families. The tree supports Shopify's three levels. Avoid placing cross-category campaigns into this canonical tree unless that is genuinely their intended structural role. Changes are editorial decisions, not automatic collection-rule changes.

## Product path selection

1. The first breadcrumb is `shop.name`, linked to the localized homepage.
2. Find every menu collection to which the product actually belongs. Its menu ancestors define that candidate path, even if those ancestors do not themselves contain the product.
3. An optional product single-collection reference, `custom.breadcrumb_collection`, restricts candidates to that collection **only when it is both a real membership and represented in the menu**. An invalid reference is ignored.
4. Remove redundant ancestor candidates when a matching descendant represents the same branch. A repeated ancestor destination such as Shop all never adds a level.
5. One surviving path is used in full. With several surviving paths, keep only their common menu ancestors. If they have no common root, use homepage → product.
6. The current product is the final unlinked item, with `aria-current="page"`.

For example, Furniture → Chairs and Furniture → Tables are sibling branches. A product in Chairs gives Shop → Furniture → Chairs → Product. A product in both gives Shop → Furniture → Product until a primary collection is chosen. It never creates the false chain Furniture → Chairs → Tables. A product in a child and its parent keeps the full child path. A campaign arrival does not alter the result.

Create this optional definition in Settings > Metafields and metaobjects > Products: name **Breadcrumb collection**, namespace/key `custom.breadcrumb_collection`, type **Collection**, one value. Pin it for easy access on product pages. No value is required for automatic paths.

The optional reference records a deliberate primary placement on the product, while the menu remains the editable hierarchy. Most products need no override. If the same collection appears in several branches, its primary reference alone cannot distinguish those placements: keep a unique canonical placement or accept their common ancestor.

## Collection context

A collection page matches its destination in the menu. Root self-links supply labels such as Shop all. Descendants are flattened into one horizontal family row. An unmatched collection has no invented category or family row; a root without children has no empty Shop all row. Collection links navigate to their own URLs rather than filtering an unrelated collection in place. Filter/sort updates preserve the row.

## Titles and structured data

With Product grid > Collection banner enabled, the category label is a paragraph above the family row; the current collection's actual H1 and description appear in the banner after the filters. Without it, the active family link carries the H1, styled like its siblings, and there is no repeated title or description below the row. Roots and unmatched collections use their existing top title as H1. If a grouped menu omits the current parent from its flattened row, its collection title supplies the top H1 instead. The navigation label should clearly name the collection. Enable only one H1-owning banner section. Descriptions are merchant-authored and may remain empty.

Place Product breadcrumbs first in the footer group; it renders only on products. Its server-rendered links and `BreadcrumbList` JSON-LD share the exact selected path, with absolute structured-data URLs and escaped JSON. Google can use this hierarchy to understand a page's place in the site and display a breadcrumb result; eligibility is not a guarantee of display or ranking. See [Google's breadcrumb documentation](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb).

CSS class names have no intrinsic SEO value. Canonicals, metadata, robots rules, Product/Organization markup and content strategy remain separate host responsibilities. This component does not alter collection memberships, rename product URLs or infer taxonomy from product names.

## Optional section navigation — v0.14.4

Product grid > Navigation menu retains the navigation_menu setting ID. The new use_section_navigation checkbox defaults to false, preserving the existing shared-menu/fallback behavior. Enable Use this navigation menu to let the section use its selected menu, including campaign links such as New in. A blank section menu still falls back to the shared menu. Product breadcrumbs always retain the canonical shared menu; promotional memberships therefore do not remove family ancestors. This option chooses navigation links; it does not change collection membership or product order.
