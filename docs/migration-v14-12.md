# v0.14.12 migration

Validated in the unpublished Dawn 16.2.0 host. Dawn 15.2.0 remains the library baseline. Back up the actual draft before changing templates. Merchant settings, photographs and licensed fonts remain private.

## Independent editorial sections

Install `editorial-introduction.liquid`, `editorial-chapter.liquid`, `editorial-gallery.liquid` in sections and `chapter-navigation.liquid` in snippets. Keep `editorial-story.liquid` for existing callers and rollback.

Migrate the page JSON privately: the former story introduction becomes an Editorial introduction; each text/image chapter becomes an Editorial chapter; each gallery chapter becomes an Editorial gallery. Transfer the existing settings by ID, including heading, rich text, image, caption, link, image position, color scheme and spacing. Copy the old rendered anchor to the new `anchor` setting to preserve existing fragment links. Preserve unrelated sections, disabled sections and their ordering.

For each populated old image slot, create one image block with `image`, `caption` and `link`, in the old slot order. The gallery supports up to 50 blocks, added, removed or rearranged through Shopify's native editor. One scrolling row shows the next image partly, with previous/next arrows, a position counter, a thin native scrollbar and native keyboard scrolling. Arrows respect reduced motion. Gallery controls disappear when the track does not overflow. Editor block selection reveals the corresponding image.

Keep one Editorial introduction with chapter navigation enabled. The navigation reads the current DOM order of Editorial chapters and galleries, then rebuilds after section load, unload or reorder. Desktop uses a compact rail; mobile uses a horizontal bar below the visible header. The main content remains available without JavaScript. Navigation title can differ from the visible heading; anchors should be unique. Theme dependencies are `.page-width`, `.section-header`, typography, color schemes and the usual Dawn CSS variables.

## Received gift-card webpage

Install `sections/gift-card-received.liquid` and review `integrations/dawn/gift-card-received-template.patch` against the actual host. Shopify requires a Liquid gift-card template; this template renders a static section, making its image, copy and service links editable in **Gift card → Gift card received**. It is separate from the gift-card product template.

The template loads the host's `base.css`, including its existing custom font definitions. It keeps the native gift-card objects and QR dependency, and is marked noindex. Configure the image privately; without an explicit image it falls back to the gift product's featured image. The webpage shows the recipient nickname/name when present, escaped personal message, current balance, original value after partial redemption, formatted expiry and disabled/expired/depleted states. Copy strips display spaces and falls back to selecting the input if clipboard access is unavailable, including some editor iframes. Shop/help links, print, optional QR and Apple Wallet are retained. No card or order is issued by previewing it.

## Matching notification

`integrations/notifications/gift-card-notification.liquid` is an optional notification body, **not a theme file**. Configure its image, optional licensed font URL and palette privately. Its serif fallback is Georgia, then Times New Roman. Inline styles and presentation tables support email clients; custom font availability still varies. Recipient and buyer cases, escaped messages, original amount, code, expiration and optional Wallet link are supported. Email links open the card webpage; JavaScript copying belongs on that webpage.

Prepare and preview the notification independently. Shopify notifications are store-wide: saving them changes live customer emails even while a theme is unpublished. Keep the existing notification and subject backed up; do not activate the new body merely to preview it. Validate received messages in representative clients when activation is authorized.

## Homepage content synchronization

Compare the published and draft homepage JSON plus their rendered pages. Copy merchant images, collection references, text, links, enabled states and order while retaining reviewed draft component settings. Older `show_description` settings may have been removed from the host: migrate visible homepage copy into the retained Description field instead of silently losing it. This does not enable collection-page introductions. Preserve existing URLs and verify destination pages, canonicals and sitemap coverage. Do not upload this merchant JSON to the component library.

## Validation

All 14 behavioral test files pass. New tests cover chapter order/removal, gallery navigation and boundaries, escaped gift messages, used/disabled/expired cards, clipboard success/failure and recipient/buyer email rendering. Theme Check on the complete private host retains the previous 54 errors and 28 warnings, with no findings in the new components or gift-card template.

Actual draft checks cover the gallery and anchors on desktop and the Shopify mobile preview (375 CSS px), no horizontal page overflow, image loading, code copying on the standalone card page and the fallback inside the editor. The homepage's editorial images and destination collections were compared to the published site; its mobile text/layout were checked. Color filtering and additional catalogue pagination remain functional. Mobile checks are emulation, not a physical-device test. The email was rendered in Shopify's preview; the active notification body was restored and compared exactly. No email, signup, gift issuance or purchase was submitted.
