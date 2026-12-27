### Refactoring

**You own the contract. Structure changes; behavior does not.** Distinct from Feature which adds behavior and Bug fix which corrects it.

If the cleanup reveals a missing feature or real bug, split it out and ship the structural change first against the pinned contract. A deliberate redesign belongs to Feature. For a large cross-cutting change, write a phased plan and keep each phase behavior-preserving.

1. Pin the contract before moving structure: trace current behavior then write a characterization test, snapshot, output diff harness, or recorded baseline. If coverage is absent, the pin comes first. Type checking and lint are not behavioral pins. Build the harness to fail if behavior changes, and show it passing on the unchanged code.
2. Name the structure the code is missing. Apply foundational thinking: data shapes, ownership, and call graph. Boring local code stays when shape is already clear. A reshape must delete branches and invalid states, not merely add indirection or rename.
3. State the target shape. Use architect for a boundary change or complex API design. Keep business logic away from boundary adapters. Do not invent a generic layer for one caller.
4. Subtract before adding. Remove dead code, redundant validators, one-caller wrappers, and orphan references before introducing the new shape, but only within authorized scope and with the pin running.
5. Move in small behavior-preserving steps and keep the pin green at each. When reshaping an API migrate every caller and delete the old API in the same wave. No parallel compatibility shim unless a real external compatibility contract requires it and the user approves. Check renames against actual files, strings, docs, and generated references.
6. Delegate mechanical edits only for a clearly bounded list of paths and names when useful. Verify the result against actual source. For larger reshapes run old-vs-new equivalence where possible: deterministic output diff, recorded baseline replay, or a smoke run through the real surface. Compiling is not proof behavior held.
7. Confirm reader-load benefit: fewer branches, layers, hidden state, or duplicate shapes. If the diff lowers none of these and adds ceremony, revert it.
8. If a PR is requested, order commits as subtraction, reshape, follow-on cleanup, with relevant tests at each step. Run Opening a PR.

**Reply:** structure changed, contract pin and equivalence evidence, reader-load delta, what shipped and what was reverted, plus any behavior intentionally left unchanged.