---
name: build-feature
description: Add or review a feature in an app that follows the shared app standard. Reuse controls and tokens, cover new screen states, and verify the affected flow.
---

# Build a feature

Read the [app standard](https://github.com/santistebanc/skills/blob/main/docs/app-standard.md) and the app's local rules.

1. Find the shared controls, design tokens, data and tests that already cover part of the feature. Reuse them. Add a new shared control only when existing controls cannot do the job.
2. Put examples of each new control and its states in the component lab. Use the same sample data in the lab, the flows page and the checks. Include loading, empty, error, long content and offline states when they apply.
3. Update the flows page if the feature changes a main action. Capture before and after evidence at the same size and theme. Explain when there is no earlier screen.
4. Run the checks for the changed behavior. Check the app's limits for accessibility, size and speed. Keep timing checks in the timing group.
5. Before review, check for duplicate controls, raw colors and space values, missing lab states, a stale flows page, and absent or unmatched evidence. Report any missing check with its reason.
