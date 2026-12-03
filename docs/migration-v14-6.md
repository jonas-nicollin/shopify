# v0.14.6 — floating filters and native description settings

Target: Dawn 15.2.0. Install into an authorized draft, preserving merchant settings.

Update `sections/main-collection-product-grid.liquid`. When collection navigation is present, the facet toolbar stays in normal flow. For an enabled sticky breakpoint and a visible drawer opener, the same native opener moves to the bottom center after the toolbar passes the sticky navigation. It stops floating at the end of the grid. The product count stays in the original toolbar; the active-filter indicator remains with the opener. Without collection navigation, previous sticky behavior is retained. No new setting IDs are required; existing sticky breakpoint choices are honored.

The navigation-selector help text is removed without changing its setting ID or selected menu.

Install both description snippets and merge the small native Description-block host patch as documented in [description disclosure](description-disclosure.md). Test each assigned template after migrating its shared copy. Remove or neutralize any unassigned demonstration template before publication.

Validation: eight test files pass, including disclosure fallback/accessibility, collection restrictions, gift cards, floating thresholds, filter requests and pagination. Actual draft checks cover desktop and 390px mobile emulation, native pointer/keyboard drawer opening, Mid-length filtering and clear-all, and product-description opening/closing with unique common paragraphs. Physical-device testing remains separate.
