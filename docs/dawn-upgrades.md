# When to upgrade Dawn

Reviewed 3 December 2026. Dawn 15.2.0 remains the original integration baseline. A separate Dawn 16.2.0 review draft now contains the migrated components and has passed the product/gallery/filter checks described in v0.14.7. This does not imply publication approval or a complete checkout/account regression certification.

Latest official release checked: [Dawn 16.2.0](https://github.com/Shopify/dawn/releases/tag/v16.2.0), 16 November 2026. It adds retail stock visibility in the pickup availability drawer, including stores without pickup. This matters when physical stock visibility is part of the shop experience.

[Dawn 16.1.1](https://github.com/Shopify/dawn/releases/tag/v16.1.1) fixes quantity changes/removals involving split discount lines, Enter in cart quantity inputs, and cart refresh after storefront integrations update it. [Dawn 16.0.0](https://github.com/Shopify/dawn/releases/tag/v16.0.0) adopts the new customer-account popover and removes legacy account templates. Confirm the store has migrated off legacy customer accounts before publishing a v16 theme. [Dawn 15.5.0](https://github.com/Shopify/dawn/releases/tag/v15.5.0), included on the path from 15.2, also brought accessibility/performance improvements and storefront event support.

For future upgrades, stabilize the current component migration first and prepare the next host version in a separate draft before a major launch or when one of its changes solves an observed issue. A new version number alone is not a reason to interrupt a working design implementation. Security fixes, platform incompatibilities or checkout/cart defects take priority over visual feature development.

1. Duplicate and export the exact working draft, recording the installed library commit.
2. Add the upgrade as another draft. Read Shopify's report of copied custom code; don't assume every change was retained.
3. Compare the module manifest, host hooks, settings schemas, template types, collection/product metafield contracts, app integrations and customer-account behavior.
4. Reapply missing integrations, then test product variants, cart and discounts, accounts, filters, numbered/automatic pagination, image/video galleries, desktop and mobile.
5. Publish only after explicit approval; retain the previous theme for rollback.

If Shopify reports rebase conflicts, retain that report with the private backup. Compare each conflicting file across pristine upstream 15.2.0, the exact customized draft and upstream 16.2.0. Do not overwrite the new host files with the old host files or assume that incrementing theme metadata performs a migration. Preserve merchant configuration separately from schema changes. Include changes made to the working draft after the backup in the migration ledger. The native Description-block patch and the v0.14.5 facets patch must be reviewed against the new host, alongside the shared card and navigation integrations.

Shopify stays the working theme and this public repository stays the reusable component library. Recommend a private full-theme repository when exact cross-file diffs become necessary for repeated upgrades, multiple developers edit concurrently, or the number of client-specific changes makes the manifest/ZIP workflow unreliable. Its introduction is a separate workflow decision, not a prerequisite for every change.
