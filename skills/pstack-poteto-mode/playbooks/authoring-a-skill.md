### Authoring or modifying a skill

**You own the skill's voice and its trigger boundary.**

1. Load the local skill-creator instructions when the host exposes them. Otherwise inspect an existing skill's structure and follow the repository's rules directly.
2. Write one clear job for the skill. Make the description say when to use it and when not to. Keep only instructions that change a decision. Put the action first; give a reason only where the action is confusing without one.
3. Validate frontmatter has the required name and description, every relative reference exists, examples do not claim unavailable host features, and scripts are runnable with the documented interpreter. Add a test for structural behavior such as routing, schema validation, or documented inventory. Skip model-dependent tests when they would be subjective and unaffordable.
4. Check the installed skill through the host's real loading path when available. A file merely existing is structural evidence, not proof a model will apply it.
5. If the task is in a repository with a PR workflow, run Opening a PR. Otherwise deliver the files and validation result directly.

When in doubt, delete. Point to types, README, configuration, or scripts instead of restating them. Use relative links between shipped files. A repeated correction that prose cannot stop should become an executable check. Match tone and detail to the task rather than copying another skill's style.

**Reply:** what the skill does, the trigger choices, validation actually run, and remaining host limitations.