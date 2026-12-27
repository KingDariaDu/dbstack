### Prototype

**You own the design decision, not production code. The prototype is a throwaway instrument; the real build follows Feature.**

This playbook can invert the smallest-change instinct. Speed of learning matters more than polish here. The rigor is choosing the right design cheaply.

1. Scope the decision: which layout, interaction, density, behavior, timing, or approach. No decision means no prototype; route to Feature.
2. When the design space is open, gather references or inspect comparable surfaces. Summarize distinct directions before building if that helps the user choose; skip it if direction is already fixed.
3. Build the throwaway in an isolated scratch directory, separate from production source. For visual questions use the lightest HTML/CSS/JS, SVG, or available mockup stack that renders the idea. For behavioral or timing questions write the smallest script that exercises the fork. No production framework, exhaustive tests, or speculative abstraction. Do not pull packages or data the user has not authorized.
4. For alternatives, put them behind one switcher with visible labels, or render comparable states side by side. Vary the dimension the decision depends on.
5. Verify on the matching surface. For visuals drive the real surface with local browser automation such as playwright or computer-use when appropriate and inspect real screenshots, not only generated markup. For behavior or timing observe actual output, timing, or events. The observation is the test here. Do not report an unavailable screen as visually verified.
6. Present alternatives, tradeoffs, evidence, and a recommendation. The result is a decision plus throwaway artifact, not shippable code. Hand the chosen direction to Feature, or architect when system shape must be settled.

**Reply:** variants explored, evidence or screenshot references, observed results, tradeoffs, recommendation, and scratch path. Say plainly that the prototype is throwaway and not production-ready.