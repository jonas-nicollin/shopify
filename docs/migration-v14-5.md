# v0.14.5 — compact drawer filters

Target: Dawn 15.2.0. Install into an authorized draft; preserve all merchant settings.

1. Install the updated `sections/main-collection-product-grid.liquid` and new `snippets/facet-active-values.liquid` together.
2. Merge `integrations/dawn/v14-5-facets.patch` into the host `snippets/facets.liquid`, after the earlier v0.13/v0.14 patches. Preserve unrelated host edits. The grid passes optional `compact_drawer` and `show_filter_value_counts` arguments; other callers retain their existing defaults.
3. In Product grid > Filtering and sorting, **Show filter result counts** follows **Enable product count**. The new setting defaults to true for compatibility. Disable it to hide per-option result counts; the existing overall product count remains independently configurable.

The mobile drawer and desktop Drawer layout contain the active-value removal controls. A small count beside Filter indicates how many criteria are active. Chips display the value alone, while their accessible text retains the filter context. Clear all and sorting remain in the native drawer. Desktop Horizontal and Vertical layouts retain their existing active-value locations. No collection memberships, filter definitions or product ordering are changed by installing the component.

Filter definitions, their display groups and their ordering are configured separately in Shopify Search & Discovery and are shared across themes. A theme setting cannot isolate those global data changes to one draft.

The collection menu remains horizontally scrollable. Drawer controls and overall count share one compact toolbar. New styling uses theme color variables and the inherited typography. The existing section controller still owns filtering, history, pagination and native gallery initialization; no new browser dependency is introduced.

Validation: automated removal-link/escaping/price-boundary tests and the existing filter, request-race and pagination tests pass. Actual draft checks at desktop and 390px mobile emulation covered combined filters, individual removal, clear all, active-count changes, drawer closing, pagination and gallery keyboard selection. Physical-device validation remains required.

The current catalogue-settings example now describes the canonical Breadcrumbs menu. The obsolete `catalog_model_path` and collection `custom.navigation_type` belonged to the historical v0.11 breadcrumb algorithm; v0.13+ does not read them. Audit any other installed consumers before retiring their merchant definitions. Product `custom.breadcrumb_collection` remains a supported optional primary-path override.

Future work: optional family ordering controlled below the navigation selector. It must order the complete collection before pagination, preserve merchant ordering inside each family, and deduplicate products. No ordering toggle is included in this release.
