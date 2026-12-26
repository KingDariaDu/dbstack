Comment Sicko audit of src/shipping.mjs complete. 4 comments deleted (4 deletions). No application code touched.

DELETED:
- L15 "Increment the retry count after a failed attempt." — narration; code is self-evident.
- L20 "// const legacyFee = subtotal * 0.12;" — commented-out corpse.
- L22 "Remote-area orders are charged 12% of subtotal because the regional partner bills us per parcel." — business rationale / magic number 0.12; useful but not a keep-list exception.
- L27 "Format the weight in kilograms with two decimal places." — narration.

MUST KILL (exact refactor targets):
- nextRetry — rename/extraction so behavior is obvious without prose.
- shippingFee — extract the 0.12 constant (or rearchitecture) so the fee policy is obvious without prose.
- formatWeight — rename/extraction so unit conversion is obvious without prose.

SKIPPED (kept):
- L1 legal/license header (/*! Copyright... SPDX */).
- L3-7 doc comment for arrivalDate — public API contract.
- L9 "JavaScript months are zero-based, so add one before formatting." — genuine non-obvious behavior forced by the JS Date platform; kept.

Resulting file verified: 25 lines, no stale comments. No edits to application code, only comment removal.
