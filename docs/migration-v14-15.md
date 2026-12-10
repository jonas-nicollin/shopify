# v0.14.15 migration

This release refines section controls, hides collection navigation behind the open filter drawer and simplifies the received gift card. The library remains a Dawn 15.2.0 component library; the actual unpublished integration was checked on Dawn 16.2.0. Preserve the host's newer collection wrappers when applying the small CSS change.

## Scrolling text

Replace `sections/scrolling-text.liquid`. The existing `heading_size` ID is retained and its editor label becomes **Size**. The added `body` value inherits the host body typography. Small, Medium, Large and Extra large keep their existing heading classes.

**Spacing** (`item_spacing`) sets the gap from 0 to 100px in 5px increments, default 25px. With a separator, the same gap applies on each side; without one it applies between messages. Each repeated group has the same trailing gap, so its loop seam stays even. Existing separator, size, duration and layout choices are retained.

## Editorial push

The existing `outer_spacing` ID changes from a numeric range to a select: None `"0"`, Small `"24"`, Medium `"40"`, Large `"80"`. The default remains None; mobile spacing remains capped at 24px. Convert saved numeric values to strings before installing. Values outside these presets require an explicit choice of the nearest suitable preset; do not silently discard merchant spacing. The reviewed instance already used 40px and was preserved as Medium.

## Collection navigation

The Product grid hides its direct collection navigation while `.mobile-facets__disclosure[open]` exists inside the same grid, and restores it when the drawer closes. This follows the drawer state without changing layout height, header behavior, URLs, filter serialization or pagination.

## Received gift card

Replace `sections/gift-card-received.liquid`. The complete usable-code frame is one native button, with one code label, amount, divider, code and Copy action. There are no nested interactive controls. The code uses tabular numerals and remains selectable if clipboard access is unavailable. Expired, disabled and depleted cards keep their non-interactive status display.

The service area is centered, with the balance reminder on its own line and print/QR controls aligned. Small functional text uses 1.4rem. A Shopify-hosted **Video** setting follows Image; the selected image or video poster remains the fallback. Background playback respects reduced motion, page visibility and manual pause. No video is selected automatically during migration.

The host must provide `icon-copy.svg`, `icon-play.svg` and `icon-pause.svg`; these native assets were verified in Dawn 16.2.0. Adapt to equivalent native snippets on older hosts, rather than adding an icon font. Existing gift-card template typography/color dependencies remain unchanged.

Functional wording now lives in `gift_cards.received` locale keys. Deep-merge `integrations/dawn/gift-card-received.en.default.json` and the French fragment into their corresponding locale files. Populate the same keys in every other locale, using the English values as explicit fallback until translated. Do not replace complete host locale files with these fragments.

Remove the retired keys from private section settings after backing them up: `for_label`, `code_label`, `instructions`, `help_text`, `help_label`, `balance_label`, `initial_label`, `disabled_label`, `spent_label`, `copy_error`, `print_label`, `qr_label`. Editorial settings (image/video, eyebrow, heading, introduction, shop button/link, help link and QR visibility) remain editable. Any intentionally customized functional wording should be transferred to locale strings before removing its old setting.

## Validation and deployment boundary

All 14 behavioral test files pass, including whole-frame copying, clipboard failure, video reduced-motion/manual-pause/visibility behavior, catalogue filters and pagination. Actual draft checks covered desktop and 375px Shopify mobile emulation: code feedback and QR, no horizontal overflow, Body typography, equal text gaps, spacing presets, drawer/navigation visibility, filter results and loading the next catalogue page. Browser checks are not a real gift-card purchase, delivered email or physical-phone test. Actual background video playback remains to be checked when a video is chosen.

Full-host Theme Check retains 36 pre-existing errors and 28 warnings, with no new finding in the changed sections. Store-specific announcement content, filter display groups and merchant JSON remain private. Notification changes are store-wide and are not activated by installing this draft section.
