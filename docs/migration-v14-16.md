# v0.14.16 migration

## Scrolling text

Replace `sections/scrolling-text.liquid`. The existing `item_spacing` setting now uses 4px increments from 0 to 100px, with 24px as its default. Review saved values in private templates and section groups before installing the schema: preserve multiples of four and migrate other values to the nearest approved step. The reviewed homepage's 25px becomes 24px. Text, separator, links and all other merchant choices remain unchanged.

## Received gift card

Replace `sections/gift-card-received.liquid`, retaining the existing standalone template and locale integration. Successful copying replaces Copy with the native translated success label inside the code frame; a visually hidden live region announces the result without adding another visible paragraph. The Clipboard API remains the primary path. A temporary selected textarea and `execCommand('copy')` provide a compatibility fallback when the API is unavailable or denied in an editor iframe. The temporary field is removed and focus returns to the frame. Success is shown only when a copy operation succeeds. If both methods fail, the original Copy label returns, the code is selected, and the existing localized manual-copy instruction remains available.

The QR control is a button with `aria-expanded` and `aria-controls`. Its 184px QR is centered below the service controls, independently of their layout, and constrained to the panel width. Print output retains the QR even when the screen disclosure is closed. No new settings, assets, notification changes or host patches are required.

## Validation

All 14 behavioral test files pass. Added coverage exercises successful iframe fallback, failed-copy feedback without a false success, cleanup/focus, QR disclosure and QR payload. The complete private Dawn 16.2 host retains its baseline of 36 Theme Check errors and 28 warnings, with no new findings. Actual unpublished draft checks confirm the success feedback both standalone and in Shopify's editor, a 184px centered QR at desktop and 375px preview width, no mobile horizontal overflow, and the homepage's 24px spacing value. These checks are browser emulation, not physical-phone testing or a real card purchase/redemption.
