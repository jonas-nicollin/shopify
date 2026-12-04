# Product layout — Dawn 15.2.0 / 16.2.0

Install `snippets/product-layout.liquid` and the three `integrations/dawn/product-layout-*.patch` host patches. Then apply `integrations/dawn/product-full-width.patch` to the integrated main-product/gallery/thumbnail files. This incremental patch was reviewed on Dawn 16.2.0; retain its native product-component wrapper. The main-product render belongs after the section's own spacing styles. The snippet owns its CSS and JavaScript; it never changes descriptions, merchant settings or template assignments.

The large desktop layout uses two equal columns. Short information stays vertically centered. Tall information follows page scrolling down and up until its bottom/top reaches the viewport boundary. Native sticky positioning keeps it inside the product section. No nested scroll area is introduced. ResizeObserver handles disclosures, accordions and size changes. Initialization waits for DOMContentLoaded when HTML is still streaming; section-editor insertions initialize directly. Sticky behavior respects Dawn's enable_sticky_info setting.

Main-gallery images use independent desktop/mobile ratios, cropped around the Shopify image focal point. Square is the new schema default; Adapt to image preserves the original proportions. The native image_tag output supplies object-position. Existing media navigation, zoom, video/model controls and native responsive image loading remain Dawn's. The main gallery alone opts into prioritizing its first image; other callers and later media retain normal priority/lazy loading.

When migrating existing custom CSS, remove the superseded product-only rules from base.css after installing the module. Preserve unrelated typography, policies, banners, app styling and color settings. Merchant-specific base.css diffs and template JSON must stay private. Do not copy an entire client base.css into this library. Review existing media-size/page-width assumptions when adapting to another host.

Each adjacent section owns its top divider. Product breadcrumbs therefore have only a top border; the footer keeps its own top border. No dependent negative margins or page-specific footer overrides are required.

v0.14.3 validation: automated streaming-initialization and tall/short/mobile sticky tests; actual unpublished draft at 1043×907 and mobile browser emulation 390×844. The expanded description bottom reached y=907 while gallery content still continued below; scrolling up restored the information top to y=69. Three mixed square/portrait media measured 354.734×354.734 at 390px, with contain sizing and working next-slide navigation. Description underline measured 1px; breadcrumb bottom 0px and footer top 1px. No physical-device testing.

In v0.14.4, the actual draft was checked at 390×844: three mixed square/portrait images stayed 354.75×354.75 with object-fit: cover; advancing to the portrait slide retained the square. Shared card gallery, collection banners and editorial image_tag output retain Shopify focal points. The two legacy card-product image tags explicitly set object-position from each image presentation.focal_point, defaulting to 50% 50%.


v0.14.7 adds `media_full_width` under Product information > Media. Its default is true to preserve the module's previous edge-to-edge intent. The toggle adds a class to the existing page-width container, so it works both directly under product-info (15.2) and inside product-component (16.2). Off restores the host page width and gutters. Mobile media becomes edge-to-edge while the information column keeps the site gutter. A zero-gap full-width media track avoids Dawn counting a phantom fifth slide in a four-image gallery. The separate two-column mobile setting remains half-width.

The main gallery passes `product_layout: true`; other gallery callers preserve native proportions. The custom large main layout declares 50% media width instead of Dawn's native 65%. Full-width image sizes follow the column count and viewport, without a page-width cap. Existing lazy loading, focal points, merchant originals and image URLs remain intact.

Actual separate 16.2 draft checks: at 2048px, full-width container 2048px, media column 1024px, no horizontal overflow. At 390px, media 390px square and information 356.73px with side gutters; four images count as four. Toggling off/on in the editor restored/removed the host gutter. These are browser viewport checks, not a new physical-device sign-off.

In v0.14.8, apply `product-edition-ratios.patch` and see [the migration](migration-v14-8.md) for all ratios, layout scope and native height-constraint precedence. The lightbox keeps its own proportions.
