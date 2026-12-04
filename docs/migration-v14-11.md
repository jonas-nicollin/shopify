# v0.14.11 migration

Validated in the unpublished Dawn 16.2.0 integration. Dawn 15.2.0 remains the library baseline. Back up the actual host and preserve merchant configuration before applying these changes.

## Restock form owned by the theme

Replace `snippets/product-restock-alert.liquid`. Eligibility is unchanged: the unique Edition handle and gift cards are always excluded; an Edition with `restock_alerts=false` is excluded; optional collection restrictions apply afterwards. Empty collection lists impose no additional restriction.

The theme now renders an accessible native dialog, labelled email input, validation, busy state, success/error feedback, escape/backdrop dismissal and focus restoration. Typography and colors use the host theme. The previous app popup is no longer invoked. AMP Back in Stock remains responsible for subscriptions and delivery through its documented [BIS.create API](https://help.useamp.com/article/757-javascript-api). Keep its embed enabled. No global app settings, plan, shared tags or existing subscriptions change. Marketing consent is explicitly false; this form requests only a restock notification.

Requests use the current product and selected variant; concurrent duplicate submits are prevented. Responses after a variant change or removal cannot alter another selection. Missing service, rejected response and a 20-second timeout show a retryable error. A timeout cannot establish whether the server accepted a request. The button stays disabled without JavaScript. UI hiding is a storefront rule, not a server-side authorization boundary for the third-party API.

## Separate digital gift template

Apply `integrations/dawn/digital-gift-template-main-product.liquid.patch` after the v0.14.10 integration. Copy the generic `product.digital-gift-card.json` example into the host's templates, then configure it privately. Large is two thirds; the example uses full width. `gift_use_product_media` uses the native product gallery and modal. Empty media falls back to the existing digital visual. The new checkbox defaults to false, preserving other templates. Native gift-card flag, amounts, recipient, message and scheduled delivery remain required; do not substitute an ordinary product.

Shopify's product-template assignment selector lists templates in the published theme. During draft work, use the theme editor's alternate-template preview and, for a draft product, Shopify's private product preview. A separate draft gift product may be used to prepare independent media. At publication, transfer approved media to the existing gift product and assign the dedicated template, retaining the existing URL and native gift-card product. Keep the working duplicate as a draft unless a distinct catalogue migration is deliberately approved. Do not publish merely to expose a template in the assignment selector.

## Editorial gallery

Replace `sections/editorial-story.liquid`. Existing image/caption/link IDs 1–3 are preserved. Slots 4–10 are optional and render when an image or caption is present. All items remain in one horizontally scrollable row, with three columns visible on desktop and partial next-item visibility on mobile. The focusable gallery supports native keyboard scrolling. Each gallery chapter remains independent.

The new `introduction_spacing` setting controls space below the introduction. Its CSS overrides a host `.page-width` padding reset. Merchant text, images, temporary test captions and settings remain outside this repository.

## Validation

All 12 behavioral test files pass. New form cases cover one request per submission, current IDs, no marketing consent, unavailable service, server error and stale responses. Existing theme-check baseline remains 54 errors and 28 warnings; no new findings in the changed modules. Actual draft checks cover the native modal and focus restoration, exclusion of a unique product, four gallery items on one row at 1440px and 390px, keyboard scrolling, gift media proportions, thumbnail/modal operation, amount selection and recipient fields. All five edited draft files were reloaded and matched their prepared source. The temporary fourth gallery item was removed. Mobile checks are emulation, not a physical-device test. No email signup, delivery or purchase was submitted.
