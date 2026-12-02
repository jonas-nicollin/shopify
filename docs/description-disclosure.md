# Optional description disclosure

For Dawn 15.2.0, install `snippets/description-disclosure.liquid`. It owns its markup, styles and script and inherits theme typography and foreground color. It does not change any existing product description or setting.

Render it from an existing Custom liquid block, supplying `intro` and `content` as trusted rich-text HTML, a unique `id`, and translated `more_label` / `less_label`. Keep existing description and fixed-information blocks out of that same template when their content is included here, to avoid duplication. All text is in the initial HTML. Without JavaScript everything remains readable; with JavaScript the introduction stays visible and the button opens/closes the remaining paragraphs.

For a demonstration, duplicate the exact assigned product template into an **unassigned alternate template in an unpublished draft**. Change only that alternate template, guard demo copy to the chosen product, and open its preview with `view=description-demo` and the draft's `preview_theme_id`. Do not assign this template to the shared product or change Products > Description. Merchant demo copy and JSON remain private and must not be committed to this library. Remove the demo template before any future publication; an unassigned template is still accessible by its view URL if its theme is published.

Verify the actual draft at desktop and mobile widths: closed/open state, Read less, keyboard activation, one copy of each fixed paragraph, unchanged purchase controls and another product's normal content. Check the published page independently. Browser viewport emulation is not physical-device testing.

The enhanced collapsed introduction is limited by visual height (three text lines), not characters. A transparent mask fades its last two lines. Expanded copy has no mask or height limit. Keep intro to plain paragraphs without interactive controls; place links and complementary content in the expanded content. Read more/less has an explicit 1px underline. Fixed origin/craftsmanship paragraphs belong to the template, not duplicated in each product description.
