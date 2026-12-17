# v0.14.17

## Editorial media

Update `sections/main-collection-product-grid.liquid`. Keep the existing grid instance, filter settings, shared product card and interval. Preserve the event wrapper and product view context on hosts using the separate Dawn 16.2 integration.

**Product grid → Editorial media → Editorial files only** defaults to off. The original product link, media override and second-image or featured-image fallback remain available. When enabled, each scheduled slot takes the next eligible file from the current Shopify results page in order, regardless of which product follows the slot. A given file ID appears at most once per page. Unused slots collapse. These inserts have no product link. All regular cards keep their existing links.

Use a single image or hosted video reference on a product, by default `custom.editorial_file`. Metaobject paths of the form `namespace.key.field` still work. Sorting and filtering change the pool. Page boundaries reset the pool while the insertion schedule counts products across pages. No product, metafield or menu migration is required.

## Drawer

Apply [the header patch](../integrations/dawn/header-menu-label.patch) in the integrated host after the shared search and menu media patches. It uses the relocated header CSS, the native details/summary drawer, the two-icon wrapper and the existing translations `sections.header.menu` and `accessibility.close`. If the header differs, merge the hunks at the equivalent locations. The library targets Dawn 15.2.0. The patch was checked against the integrated 16.2.0 draft.

**Header → Show menu label** defaults to off. When enabled, the visible label follows the open state and reserves room for both translations. Below 375 CSS pixels the label stays accessible to screen readers while the button remains icon-only. Check translated labels with the store logo and search control at the smallest breakpoint.

## Gifts

Update `sections/gift-options.liquid` and `snippets/digital-gift-card.liquid`. Physical packaging requires at least one shippable non-gift-card line. The section listens for full cart updates through Dawn's pub/sub events. Removing the last eligible item clears the section's packaging attributes. The recipient fields on the purchased digital card belong to the line item and remain independent.

Uploaded artwork fills the available column at its own aspect ratio. Keep the original compact and generated states. If an active gift product uses the default template and a separate preview template, configure the same image under **Product information → Digital gift cards** on both and disable **Use product images**. No notification or checkout changes are needed.

## Verification

Run `npm test`. Check full and filtered pages, automatic pagination, unloaded media and links. Test an empty media field, duplicate references, hosted videos, disabled options, mixed and digital-only carts. Verify open and closed drawer labels, the header layout, and the recipient form in the target draft. Theme Check on the staged integrated host reported the same diagnostics as the baseline.
