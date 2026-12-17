# v0.14.19

## Editorial images on product cards

Update the Product grid section, `snippets/card-product.liquid` and `snippets/product-card-gallery.liquid` together. Use the Dawn 15.2.0 integration and keep the existing global gallery settings and layout registration. Preserve the collection component wrapper and product view context when applying the changes to the separately tested Dawn 16.2.0 host. Back up the current draft and retain existing template settings.

Enable **Product grid → Editorial media**. Leave **Show on cards instead** empty to keep the previous layout. Add collections to that list to switch them to editorial covers. Removing a collection restores its large insert layout. The large insert interval, fallback and spacing continue to apply to other collections. Both modes use **Product media field** and the same collection template.

**Card interval** accepts 4–32 products. The first card in each group of seven is the default. In a four-column grid, positions 1, 8, 15 and 22 fall in columns 1, 4, 3 and 2. On two columns the sides alternate. When a fixed cadence would repeat one column, the position shifts within successive groups. For example, groups of eight in a four-column desktop and two-column phone layout use positions 1, 10, 19, 28 and 33. The pagination offset preserves the sequence. Filtering and sorting start from the new result order.

Only the selected product can supply its cover. The grid accepts the specified image or a hosted video's still preview, including nested metaobject fields. A missing or unsupported file keeps the standard card. Digital gift cards and products without featured media retain their existing presentation. The cover uses the card aspect ratio. The gallery presents up to three views, skipping a repeated cover source and keeping remaining images in their configured order. Arrows, swipe and the indicator keep their global settings. Without the gallery, the product's regular featured image is available on secondary hover.

Shopify file focal points carry into card photos and large tiles. Changing a file's point affects every placement that reads it, including other themes. Remove old section CSS exceptions after checking the shared file. Verify the crop at both breakpoints, with and without filters, and across a pagination boundary.

## Optional footer patch

The [footer patch](../integrations/dawn/footer-artwork.patch) uses a complete transparent image for each choice in **Footer → Artwork**. Upload the three images to the store's Files area and map the example filenames in the host. Keep artwork outside this library. Use a wide horizontal canvas with room for side details, a square canvas with a small safe margin and a separate illustration. The horizontal canvas takes 74.5% of the desktop width. The square occupies a side column from 990 px.

For an existing v0.14.18 installation, replace the previous display CSS and artwork markup with the updated hunks. Keep the existing selector, footer layout class and disabled legacy blocks. For a fresh install apply the complete patch, reviewing offsets against the local host. Select None until the images are ready.
