---
name: verify-candidate
description: Verify the exact commit proposed for merge or release. Use when recording check evidence or when earlier test results may apply to a different commit or base.
---

# Verify a candidate

1. Record the candidate commit and integration base. Confirm the checkout is clean. Use the commit recorded by CI or the delivery system when it runs the checks.
2. Match each acceptance item to a check. Use the project command for the normal checks. Use a local copy of the real service when the result depends on storage or network behavior.
3. Read the check status and its exit result. Record the command, commit and result, with a link to the run if one exists. Show what each result proves. For visible changes, capture the affected state at the same size and theme.
4. If a check fails, read the first failing step. Check whether the same step works at the base when that can identify the cause. After a fix or a new base, run the required checks for the new candidate.
5. Keep incomplete checks visible. A pending test, an old passing run, and a test on a different commit do not prove this candidate. Use the project's approval and release rules after verification.
