# Product layout — Dawn 15.2.0

Install `snippets/product-layout.liquid` and the three `integrations/dawn/product-layout-*.patch` host patches. The main-product render belongs after the section's own spacing styles. The snippet owns its CSS and JavaScript; it never changes descriptions, merchant settings or template assignments.

The large desktop layout uses two equal columns. Short information stays vertically centered. Tall information follows page scrolling down and up until its bottom/top reaches the viewport boundary. Native sticky positioning keeps it inside the product section. No nested scroll area is introduced. ResizeObserver handles disclosures, accordions and size changes. Initialization waits for DOMContentLoaded when HTML is still streaming; section-editor insertions initialize directly. Sticky behavior respects Dawn's enable_sticky_info setting.

Mobile media use a square container and contain images without cropping. Existing media navigation, zoom, video/model controls and native responsive image loading remain Dawn's. The main gallery alone opts into prioritizing its first image; other callers and later media retain normal priority/lazy loading.

When migrating existing custom CSS, remove the superseded product-only rules from base.css after installing the module. Preserve unrelated typography, policies, banners, app styling and color settings. Merchant-specific base.css diffs and template JSON must stay private. Do not copy an entire client base.css into this library. Review existing media-size/page-width assumptions when adapting to another host.

Each adjacent section owns its top divider. Product breadcrumbs therefore have only a top border; the footer keeps its own top border. No dependent negative margins or page-specific footer overrides are required.

Validation: automated streaming-initialization and tall/short/mobile sticky tests; actual unpublished draft at 1043×907 and mobile browser emulation 390×844. The expanded description bottom reached y=907 while gallery content still continued below; scrolling up restored the information top to y=69. Three mixed square/portrait media measured 354.734×354.734 at 390px, with contain sizing and working next-slide navigation. Description underline measured 1px; breadcrumb bottom 0px and footer top 1px. No physical-device testing.
