# Checkout pricing

`checkout(subtotalCents, isMember)` returns the total in integer cents. Members receive 10% off the subtotal, rounded to the nearest cent, before tax. Tax is 10% of the discounted subtotal, rounded to the nearest cent. Non-members pay tax on the full subtotal.

Reported bug: a member buying a 1000-cent item is charged 1100 instead of 990. Existing tests pass; the fix should add coverage for the reported behavior.
