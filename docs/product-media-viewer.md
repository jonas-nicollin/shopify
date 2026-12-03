# Full-screen product media viewer

Validated on an unpublished Dawn 16.2.0 review draft. Install `snippets/product-media-viewer.liquid` and review `integrations/dawn/product-media-viewer.patch` against the host's product modal. Do not replace unrelated host edits. Dawn retains ownership of opening, closing, focus trapping, Escape and restoring focus.

Desktop uses a vertically scrolling full-screen gallery, a left thumbnail rail and click zoom with pointer panning. Mobile uses horizontal navigation, bottom thumbnails and an initially enlarged image; a tap dismisses, a horizontal swipe changes image, and pinch/drag controls zoom and pan. The upper-right close control remains available on both. Arrow/Home/End keys move among media. Reduced-motion preference disables animated selection.

Large images and thumbnails are instantiated only on first opening. Image candidates follow the fitted image width and zoom level, including portrait media. Current and adjacent large images load together; subsequent items load on navigation. Non-image media use Dawn's native video/model renderer. Variant-associated media follow the existing hide-variants setting.

Host dependencies: `product-modal`, its `data-media-id` opener, `product-media`, Dawn translation keys and the current section context. This viewer does not alter card galleries or source media files. New UI inherits theme colors. No external gallery dependency is required.

Validation: automated tests cover deferred loading, selection, zoom reset, swipe versus tap dismissal and continued panning after a pinch. These simulated gestures do not replace physical-device checks. Validate actual draft thumbnail positioning, native modal styles, zoom/pan, video playback, focus return and variant replacement before release.


The optional Shopify Forms embed is hidden only while this viewer is open, then restored automatically; its promotion cannot cover the thumbnails or close control. The collection drawer applies the equivalent rule while open. This changes neither app installation nor its normal display outside these overlays.

Actual draft checks on 3 December 2026: desktop open/close, left thumbnail selection, 2.5x click zoom, mobile bottom thumbnails and horizontal drag between images at 390×844. No viewer images were present before opening; the mobile first image declared 683px at initial 1.75x zoom and selected the 900px candidate. Pinch remains covered by simulated pointer tests and needs physical-device confirmation. Native video/model playback and variant-associated media are not newly certified by these checks.
