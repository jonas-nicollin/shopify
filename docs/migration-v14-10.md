# v0.14.10 migration

This release was integrated into the separate unpublished Dawn 16.2.0 draft. Dawn 15.2.0 remains the library baseline; compare host patches with the actual theme before applying them. Preserve a fresh private backup of all changed host files and merchant settings.

## Availability

Install `product-sold-out-label.liquid` and `product-restock-alert.liquid`, replace the shared `card-product.liquid`, and review the price, buy-buttons and main-product patches in `integrations/dawn/product-refinement-*.patch`.

The optional `custom.edition` product reference may expose `sold_out_label` (single-line text) and `restock_alerts` (boolean). An empty label retains Dawn's localized Sold out text. These fields do not change inventory or purchasing eligibility. The native disabled buy-button wording remains unchanged.

Main Product > Buy buttons gains an alert toggle, label, optional collection inclusion list and exclusion list. Exclusion takes precedence. The `one-of-a-kind` Edition handle and gift cards always disable alerts; the legacy `custom.sub_collection` value is a compatibility fallback only when Edition is absent. Missing optional fields preserve existing availability behavior. Generic integrations using other handles should adapt this contract explicitly.

The trigger uses AMP Back in Stock's documented `BIS_trigger` / `data-variant-id` interface. The app embed remains required for signup, subscriptions and message delivery. Native app-injected duplicate triggers are hidden only on pages with this main-product integration. Dawn's variant-change subscription updates the controlled trigger. Other buy-buttons callers must opt in through the `restock_alerts` render argument; they are not implicitly changed. No global app configuration, customer subscription or shared product tag is modified.

Inventory status is an independent native block: merchants may disable it without removing Edition copy. Its optional 10px dot now scales the original 15px SVG coordinate system instead of clipping it.

## Media width and digital gifts

`product-layout` uses native Small / Medium / Large values: one third / one half / two thirds at desktop widths. Boxed layouts retain the theme's grid-gap calculation; full-width layouts remove the column gap and use exact percentages. Existing setting IDs remain unchanged. A merchant's prior saved Large value is not changed by updating the schema default to Medium; migrate that value deliberately only when requested.

Install `digital-gift-card` and `digital-gift-description`. Main product detects Shopify's native `gift_card?` flag and renders a digital presentation using configurable title, introduction, visual message and optional image. Without an image, a neutral theme-colored graphic is shown. Native amount selection, recipient, personal message and scheduled-send fields remain in use. The shared product card replaces physical-looking gift media with the compact digital visual. No product duplication, global description update or template reassignment is needed, so the published theme keeps its own rendering.

Host dependencies: Dawn product-info, variant picker and recipient form, PUB_SUB_EVENTS / subscribe, native grid and typography classes, theme color variables, custom product-layout integration and the app embed for alert delivery. The host patches are integration deltas, not a complete distributable theme.

## Validation

Behavioral tests cover fallback/escaped labels, unique and gift exclusions, collection precedence, variant changes and teardown. Actual draft checks cover a sold unique piece with no visible alert, a sold permanent model opening the app dialog, gift amount changes and recipient fields, responsive gift layout, gallery opening and thumbnail navigation, filters and subsequent-page loading. Mobile browser emulation is not a new physical-device test. No subscription or order was submitted.

Content-only collection changes require separate checks of the published template, canonical URLs and sitemap. A hidden collection introduction may still feed the public meta description if no explicit SEO description is set. Keep merchant copy, data migrations and verification snapshots outside this public library.
