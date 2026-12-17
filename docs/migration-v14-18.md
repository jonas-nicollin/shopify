# v0.14.18

## Product grid

Replace `sections/main-collection-product-grid.liquid` on the Dawn 15.2.0 integration. Keep the native collection component wrapper and product view context in the separate 16.2.0 host. Preserve the grid instance and its settings. No product data migration is needed.

**Editorial files only** now links each image or hosted video to the product that supplied it. Keep the existing single file field or nested metaobject reference. The fallback to the second or featured product photo stays available when this option is off. Video playback controls are separate from the link.

With four desktop columns, two phone columns and a row-aligned interval, the first and second cards after each interval touch a left and right insert respectively. Alternate the preferred side by interval. If only one of the two cards has a usable file, place the insert against that card. Leave the slot out if neither qualifies. Both cards sit directly below the full-width insert on phones. File deduplication applies within each results page. The insertion interval includes the pagination offset. Changing sort order or filters recalculates the source.

Other column counts and intervals starting partway through a desktop row use the next product only. Check the layout after changing the grid geometry. Use a multiple of four for the four-column arrangement. An incomplete final group must supply cards for both rows of a paired insert. One- and two-column desktop grids use a full-width tile.

The link and media sit inside the tile with absolute positioning. Product rows determine the available height on desktop. Full-width tiles have their own 3:4 ratio. **Inner spacing** defaults to off. **Spacing size** offers Small (24 px), Medium (40 px) and Large (80 px), capped at 24 px below 750 px. The tests compare these options with the existing Editorial push presets. Each section retains independent controls.

The image's Shopify focal point takes priority. For a crop limited to one grid, set `--editorial-focus` on the tile's `.file-<media ID>` class in section CSS. An image replacement has its own ID. Retain the previous image or set the new focal point when replacing a file.

## Optional footer

Apply [the footer patch](../integrations/dawn/footer-artwork.patch) to the host's `sections/footer.liquid`. Review the hunks on older hosts. This patch was verified on the separate 16.2.0 integration. **Footer → Artwork** defaults to None. Map the two SVG names and the transparent illustration name to files in the merchant's Shopify library. Leave the control off until the files are available. Disable any existing standalone logo block while testing.

The examples expect a 514 × 84 horizontal mark and a square mark with artwork occupying the central 64% of its canvas. Tune the square zoom and accent positions to the actual files. The square occupies a right column from 990 px and moves below the footer on narrow screens. The horizontal mark and the illustration alone sit below the footer links.

## Verify

- Use both filter and pagination paths. Confirm that the insert link matches a touching card after each change.
- Compare adjacent row heights with an ordinary row at desktop and wide-screen widths. Check the spacing toggle and both poster and video crops.
- Check the three footer choices and turn the option off to restore the original layout.
- When using an alternate gift-card product view, compare the drawer URL with both banner anchors and the scrolling text. Keep the product canonical URL and the sitemap entry unchanged.
