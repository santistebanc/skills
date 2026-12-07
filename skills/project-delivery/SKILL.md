---
name: project-delivery
description: Coordinate development across the owner's registered projects: claim work with thread references, checkpoint working branches, prepare verified slices as pull requests, merge exact owner-approved candidates, and prepare explicit releases using the private delivery coordinator.
---

Usual command order for a code change (task work itself follows the agent-tasks skill):

```
delivery start --task N    # the claim; prints the worktree folder as root: work there
git commit -m "..."    # the post-commit hook pushes and checkpoints; by hand: delivery checkpoint
delivery turn    # the merge turn: wait in line; exit 0 your turn (rebase if it says so), 2 run it again
delivery enqueue --project ID --profile slice    # prints the job id
delivery wait --id JOB    # one line; renews your claim; exit 0 passed, 1 failed/blocked, 2 run it again
delivery evidence --kind screenshot --before before.png --after after.png --base BASE --commit SHA --out evidence.json
delivery prepare --job JOB --base BASE --summary "..." --evidence evidence.json --risk yellow --risk-reason "..."    # opens the PR; the task goes to review
delivery slices --project ID    # the slice id; also reads the PR states from GitHub
delivery merge SLICE --owner-words "..." --thread-link LINK --said-on YYYY-MM-DD    # owner instruction only; the task becomes done
```

Take the merge turn with `delivery turn` before the last rebase and check, and only when
the slice can merge right after that check (approved, or covered by a standing approval).
While you hold it, no other slice of the project merges, so your base does not move; do
not send hold messages to other threads. Merging, a closed work, a failed check, a lost
claim or 45 minutes ends it; `delivery turn --leave` gives it up, `delivery turns --project ID`
shows the line. If you must wait for the owner, get the approval first, then take the turn.

Do not write your own wait or heartbeat loops: `delivery wait` waits up to 9 minutes
(fits a 10-minute tool limit; `--timeout 120` in a background shell). Use
`delivery heartbeat` for other long pauses, and `delivery resume` after one that expired.
Add `--step "..."` (at most 120 characters) to `heartbeat`, `resume` or `checkpoint` when your
step changes, for example `delivery heartbeat --step "Fix the review findings"`. The dashboard
shows it; without `--step` the last step stays.

Use `delivery --help`, `delivery projects` and `delivery work --project ID` before
starting registered project work. Short work records are the normal context;
read their linked threads only to resolve overlap, stale ownership or unclear
intent. `delivery threads --project ID` finds historical thread references without
loading transcripts. Keep the full thread link, ID and environment in each claim.

Task work (finding, creating, notes, questions to the owner, holds, review packets,
acceptance and closing) follows the agent-tasks skill. This skill gives the code steps.

Claim a task with `delivery start --task ID` before edits; run it in any checkout of
the project. The work record is the only claim on a task. The system names the branch
`wip/<task>-<title>`, makes or finds its worktree, and prints the folder as `root`: work
there and do not make branches by hand. If you claimed with `claim_task`,
run `delivery start --task ID --token TOKEN` before code changes. `heartbeat` and
`update_task` renew the same lease. Commit intended changes frequently; installed post-commit hooks push checkpoints
and confirm the remote SHA. A failed push is local work, never published work.
Use `heartbeat` during work; after a long pause use `resume`, which rejects a
replaced owner. An unavailable coordinator permits existing local work but blocks
new coordinated claims, merges and publication.

For an identifiable feature or fix, enqueue the configured slice checks and
prepare its acceptance evidence. Show the owner comparable before/after videos
for interactions, screenshots for static changes, or inspectable nonvisual
results where appropriate. Explain absent baselines. Link the evidence, expected
behavior, dependencies, failures and limits in `delivery prepare`.
Order: first `delivery evidence --kind K --before FILE --after FILE --base SHA
--commit SHA --out evidence.json` (one file per side: media, or a plain text file
such as EVIDENCE.md), then `delivery prepare --evidence evidence.json`.
`prepare` takes only that JSON package, never a media file.

Every slice gets a change card, because the owner reads pictures first. Keep one
task, one branch, one card; split a task that grows into subtasks. Capture
before/after screenshots or a short video of each visible change with the
project's Playwright setup. `prepare` requires `--risk green|yellow|red`
(green: only the look changed; yellow: behavior changed; red: data, settings or
deleted things changed) and a one-line `--risk-reason`; git measures the size.
Write the summary in 3 to 5 plain sentences: what changed, why, what to check.
End your chat reply with the same card: risk, summary, size, evidence links.

Testing policy (owner decision, task #42), for every test you add or change:
- Unit tests only for pure logic with many cases (calculations, parsers, pipelines,
  libraries). No tests that repeat the code, heavy mocks, or markup and class-name
  comparisons; test behavior.
- Integration tests at each boundary (API routes, storage, sync, CLI) against real
  local services, such as the Workers test pool or a temporary SQLite file.
- End-to-end tests only for the main user flows that handle money or keep data safe.
- Speed and frame-rate checks go only in the project's timing group, never in
  normal CI with short limits.
- Each test in the normal test command finishes in under 2 seconds. Move a slower
  test to the project's heavy checks, with a one-line comment saying why.
- Before adding a test, search for one that checks the same behavior; when one
  exists, extend it.
- The independent reviewer flags tests that duplicate another, add little value, or
  exceed the 2-second budget.
- Each real bug gets a test that fails before the fix and passes after it; put the
  task or bug id in the test name, and show both runs in the slice evidence.
- Each project has one test command, and CI runs it on each push.
- A test that failed 3 or more times without a real bug, and cannot be made stable
  in one hour, is deleted; record the deletion in the task.

A pull request is the review of a slice, and its merge accepts the task.
`prepare` opens or updates the PR (label `slice`) with the change card as its text
and moves the task to review. Some repositories are public: keep the summary free of
private details (host names, home paths, private links, personal matters).
Merge only on an actual owner instruction: `delivery merge` with the owner's words,
the thread link and the date. It pushes the exact checked commit, GitHub marks the
PR merged, and the task becomes done (with open packet questions it stays in review).
It never infers consent from a passing test or this standing workflow authorization.
`update_needed` means the integration branch moved: rebase, check again, prepare,
then merge. A routine-rule merge (`approve_routine_merge`) leaves the task in review.
A closed PR or `delivery request-changes` sends the task back to you: read the note
on the task, fix, and prepare again. Never merge with the GitHub button; the tool
records such a merge as outside the checks. WIP and slice merges never publish a
public version.

Releases start on owner request. Offer unreleased slices with evidence and
dependencies; default to all. A subset is a separately assembled and verified
candidate, not arbitrary cherry-picking. Run configured heavy checks, obtain
candidate approval, then create the release PR. Publish only after the approved
PR is merged, using project-specific destinations and artifact identity. Retain
partial destination results and retry only unfinished publication.

Portfolio apps are those with a card in the `portfolio` project's
`src/data/projects.ts`. Each of their releases refreshes the app's README
screenshots and text from the candidate build before the release check, so the
owner approves them with the release. After the app release is published,
refresh that app's portfolio screenshot and card text from the live app, run the
portfolio checks, then commit and push portfolio `main` (this deploys the site).
The owner granted standing approval for this portfolio push; report it, don't
ask. If nothing visible or described changed, skip both refreshes and say so.

A merge closes the work. `delivery start`, `close`
and `merge` then remove merged, clean worktrees and branches by themselves (a
recovery ref is kept); `delivery cleanup [--project ID] [--apply]` does the same on
request. Dirty, unmerged, active or unreachable work stays and is reported for the
owner; expiration never authorizes deletion. Repository checks and product
contracts remain authoritative for correctness; this skill supplies delivery
coordination.
