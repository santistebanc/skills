---
name: check-defect-fix
description: Turn a verified defect into a repeatable regression check. Use when fixing a defect or following up a finding from a review or inspection.
---

# Check a defect fix

1. Record the trigger, the wrong result and the expected result in a form another person can repeat. Use a small data set with no private records.
2. Find an existing check for the behavior. Extend it if it can reach the failing case. Test through the smallest interface that can show the actual defect. Use the real local service when its behavior caused the defect.
3. Run the check on the version with the defect. Make sure it fails for the expected reason. Apply the fix and run the same check again under the same conditions.
4. Run the related project checks. Record both commits, commands and results in the task. Link the check or its follow-up task to the inspection record if there is one.
5. If the defect cannot be repeated with the available data, record the limitation and the next evidence needed. Avoid a test that checks only implementation details or fails for a separate reason.
