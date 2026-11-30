# v0.14.1 — collection introduction only with a banner

Target: Dawn 15.2.0 with v0.14 installed. Update only `snippets/collection-context.liquid` in the host draft, preserving a fresh copy first. No setting IDs or merchant JSON need changing.

When Product grid has no collection banner, its automatic heading mode no longer renders a second title or a description. For nested collections present in the flattened navigation row, the first active link is wrapped in a H1 with inherited typography and no extra margin. Category context remains above the row. Root, unmatched, and omitted intermediate collections use their collection title as the top H1. Duplicate matching links cannot create duplicate H1s. Navigation labels should clearly identify their target collection.

When the banner is enabled, it remains the sole H1 and description owner; its presentation is unchanged. The legacy explicit `collection` mode remains available to external snippet callers for compatibility. A merchant-authored description is retained in Shopify even when not rendered. This is a visual simplification, not a claim that removing useful descriptive content is SEO-neutral.

Validation: Liquid rendering checks cover roots, campaigns, nested/grouped menus, duplicate links and banner ownership. In the authorized draft, verify one H1, unchanged sibling alignment, no duplicate introduction, filtering, sorting, pagination and shared-card media at desktop and mobile widths. Emulation is not physical-device testing. Publishing remains a separate authorization.
