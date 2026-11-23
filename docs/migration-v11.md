# v0.11 migration — shared catalogue and stable breadcrumbs

Target: Dawn 15.2.0 with v0.10 integrations. Preserve an exact backup of every affected draft file and merchant setting. Do not publish as part of this migration.

1. Replace `snippets/collection-path.liquid`, `snippets/collection-context.liquid`, `sections/product-breadcrumbs.liquid` and `sections/main-collection-product-grid.liquid`.
2. Merge `integrations/dawn/catalogue-navigation-settings.json` into the existing `config/settings_schema.json` array. Do not replace the host settings file.
3. Apply `integrations/dawn/catalogue-navigation-header.patch` to the v0.10 Header and three native menu snippets. Review host customizations. This preserves the existing `menu` setting and adds one optional Secondary menu block, rather than a second section-level menu picker. Header CSS remains section-owned.
4. Select the draft catalogue in **Theme settings > Catalogue navigation**. The same source now powers Header, Product grid and Product breadcrumbs. Add Header > Secondary menu and select brand/information links if needed. Leave the block absent to omit the separator and secondary links.
5. Create collection single-line text metafield `custom.navigation_type`, available to the storefront. Set it only on root type collections, using their products' exact Shopify product type. Keep campaign values empty. Product Model defaults to `custom.model`; configure a different path globally if required. See [the navigation contract](collection-navigation.md) for overrides and fallbacks.
6. In each relevant Product grid, select **Collection title (H1)** when the collection banner or another section is not already providing the main title. Enable the optional description as appropriate. Save section schema changes before updating template settings: Shopify can discard settings whose definitions have not yet been saved.

Existing menu IDs, image blocks, ratio, color schemes, grid columns, filters, pagination and media settings are preserved. Neither menus nor metafields are automatically created by the theme. Their data is shared across themes even when the theme changes are draft-only. No merchant configuration belongs in this public repository.

## Validation

Run `npm test`. On the actual draft, verify Header root/submenu/back/Escape, secondary separator, utility background, collection H1 and active Shop all state, a mixed campaign, direct and campaign-context product breadcrumbs, filters, sorting and subsequent pages at desktop/mobile widths. Check that the saved global menu and template settings survive an editor reload. Browser emulation is not physical-device testing.

The shared card and editorial media contracts are unchanged from v0.10. Keep compatibility with older metaobject-based installations; store-specific cleanup of obsolete data requires a separate audit.
