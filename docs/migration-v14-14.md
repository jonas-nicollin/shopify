# v0.14.14 migration

This release refines Scrolling text, Editorial push and the received gift-card page. The library baseline remains Dawn 15.2.0; browser validation used the separate unpublished Dawn 16.2.0 integration. Back up the current draft and preserve merchant content before installation.

## Scrolling text

Replace `sections/scrolling-text.liquid`. **Heading size** now uses the same `h2`, `h1`, `h0` and `hxl` options as Editorial push. The new `heading_size` setting intentionally replaces the numeric `text_size` control. Migrate each existing instance to the nearest intended host heading class and remove its obsolete `text_size` key from private JSON; the reviewed integration mapped 40px to `h1`. The actual sizes follow host typography rather than a new scale.

The `separator` text setting has no default. Blank means no separator. Both sides of a separator have equal spacing; an absent separator retains the equivalent gap between messages. Text, link, duration, vertical spacing, page-width and color-scheme setting IDs are unchanged. Explicitly clear a merchant's separator only when requested; changing the schema default does not erase saved text.

Contained animated text fades at the entry and exit edges. Linked text uses a 1px underline with a subtle hover/focus transition. Repetitions expand to fill wide viewports even for short messages. Only one copy is exposed to assistive technology.

Pause and play use the host's `icon-pause.svg` and `icon-play.svg` assets through `inline_asset_content`, with the native `sections.slideshow.pause_slideshow` and `play_slideshow` translations. These assets were verified in Dawn 16.2.0. Older hosts that expose icons as snippets must supply their equivalent native SVG assets or adapt these two render calls to their native snippets. Do not introduce a separate icon font.

The former Accessibility editor group and its `pause_label` / `play_label` settings are retired. Remove those keys from existing private JSON. The accessible button labels, 44px hit target, pause/resume, hover/focus pause, static no-JavaScript fallback and reduced-motion handling remain functional without merchant configuration.

## Editorial push

Replace `sections/editorial-push.liquid`. **Outer spacing** (`outer_spacing`) adds an even border of space around the banner, from 0 to 80px in 4px steps. The default is zero; mobile spacing is capped at 24px. It can be combined with the existing Page width toggle. Existing image, video, heading, link and block-order settings remain unchanged.

## Received gift card

Replace `sections/gift-card-received.liquid`; retain the existing host gift-card template integration. The amount, code label, code and copy action share one outlined frame. Instructions, help, print and optional QR/Wallet controls share a smaller left-aligned service area below a divider. The photograph, centered panel, personal message, remaining balance, status and expiry behavior remain.

The eyebrow defaults to **Gift card**. This affects new instances; update the saved value separately when migrating an existing page. The setting ID `for_label` is preserved but its editor label becomes **Before recipient name**: it supplies the word before the recipient's name, such as “For”. It is not displayed without a recipient. All other IDs are preserved. This release changes no notification template or store-wide email.

## Verification and separate store data

The 14 behavioral test files pass, including adaptive marquee repetition, pause/reduced motion, chapter navigation, gift-code behavior and the shared catalogue. Actual draft checks cover desktop and 375px mobile emulation, heading settings, 1px underlines, separator spacing, faded edges, outer spacing, received-card typography and QR/copy feedback, catalogue filters, pagination and card media. These are not physical-device checks or a real gift-card purchase.

Full-host Theme Check still reports pre-existing integration issues, with no findings in the three changed sections. Store-specific metafield, automated length classification, filter labels and unused-template cleanup are separate private migrations; they are not bundled in the public component release. Product data is shared by published and draft themes, while section installation does not publish a theme.
