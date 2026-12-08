# v0.14.13 migration

Dawn 15.2.0 remains the library baseline. This change was validated in the unpublished Dawn 16.2.0 integration. Preserve an exact current draft backup and merchant configuration before installation.

## Story sections

The editor names are now **Story introduction**, **Story chapter**, and **Story gallery**. File names, section types, block types and existing content setting IDs stay unchanged. Gallery image blocks are labelled **Media**; their images, captions, links and order remain intact.

The former `anchor` field is intentionally retired in favour of automatic links derived from Navigation title (or Heading). Remove obsolete `anchor` keys from chapter/gallery settings in the private page JSON. Duplicate link names receive numeric suffixes when navigation is enabled. Changing Navigation title also changes the fragment. Legacy `#Story-…-<section key>` links from the previous modular migration are recognized and replaced with the short link when their suffix matches the current section key. Preserve section keys during this migration. Custom legacy fragments require a separately reviewed mapping. The page path and canonical URL do not change.

Navigation follows DOM section order, hides beneath an open header menu/search, and ends before the last chapter/gallery content leaves the navigation rail. Bottom section spacing does not extend its range. Host dependencies: `.section-header`, native header details and `.header__icon[aria-expanded]`.

**Full-width media** is off by default. It places the chapter text above a viewport-wide 16:9 image/video. The existing two-column layout and image-position setting remain the default. Chapters and gallery blocks accept Shopify-hosted videos with native controls and metadata preload, without autoplay. A selected video takes precedence over its image; gallery video controls are not wrapped in a link, while caption links remain available. See Shopify's [video_tag reference](https://shopify.dev/docs/api/liquid/filters/video_tag).

## Homepage components

**Editorial push → Page width** optionally adds the host `.page-width` container and defaults to off. It follows the merchant's current page width and gutter settings. Existing banners remain full width unless opted in.

Install `sections/scrolling-text.liquid`. It provides editable text/link, text size, loop duration, vertical spacing, color scheme and optional page width. Its single accessible message has hidden visual repetitions. Pause/resume, hover/focus pause, a static no-JavaScript fallback and live reduced-motion handling are included. Add it in the private homepage JSON at the desired position; no merchant copy or links belong in this public library.

## Received gift card

Replace `sections/gift-card-received.liquid`; the v0.14.12 host template patch remains unchanged. The configured photograph fills the page behind a centred panel, at most 44rem wide. Content can extend the page naturally on short screens. All existing settings, recipient/message, balance/status/expiry, clipboard fallback, service links, QR/Wallet and print behavior remain. No notification template or live email is changed by this layout update.

## Checks

All 14 test files pass, including navigation boundaries, duplicate automatic links, gallery controls and scrolling-text pause/reduced-motion behavior. Theme Check retains the previous 54 errors and 28 warnings in the host; none concern changed components or migrated templates.

Actual draft checks: desktop and 375px editor previews, no horizontal overflow, full-width chapter matching viewport width, Shopify video metadata/controls loaded, native gallery image navigation, header-open navigation hiding and chapter-end hiding, legacy fragment normalization, homepage CTA destination/canonical, scrolling pause/resume, received-card copying, collection color filtering and additional catalogue pagination. Mobile checks are emulation, not physical-device testing. No gift card, purchase, signup or email was submitted; no theme was published.
