# Verification and acceptance

## Plan before implementation
For each high-value task define actor, device/environment, realistic starting state, goal (not instructions revealing UI), expected outcome, observable pass/fail and risk cases. Include baseline if available. Define what counts as critical regression. Use existing test harness and authorized fixtures; never test financial/destructive operations in live production. Select meaningful tests, not indiscriminate checklist completion.

## Verify at distinct levels
1. Static: code/contracts, roles, semantics, data mapping, tokens, responsive constraints, state branches. Lint/build/type tests as available.
2. Behavioral: automated component/integration/end-to-end tests, actual interaction sequences, error injection, network interruption, concurrency, retries, keyboard and permission regressions. Use real target platform or appropriate emulator if accessible; do not imply desktop browser emulates all physical conditions.
3. Visual: render at supported target widths, heights, scales and orientation. Inspect actual screenshots before/after; real content, empty/long/translated labels, overflow, contrast, focus, loading and dialogs. Verify visual stability, not only static ideal states.
4. Cognitive walkthrough: at each task step ask whether a first-time or expert user knows the goal, can find the relevant action, understands what it does, and can recognize progress and completion. Simulate distraction, errors and recovery using evidence-based scenarios. This is expert inspection, not research with real people.
5. Human usability test when authorized and feasible: recruit representative users by role and context; give neutral realistic goals without hints; observe task success, errors, time, interventions, perceived effort and recovery. Protect privacy, avoid collecting unnecessary sensitive data; do not extrapolate a small qualitative sample as population statistics. Compare before/after under comparable conditions, disclose differences and confounds. If unavailable, propose a plan and mark unvalidated.

## Acceptance matrix
| Scenario | Context / preconditions | Expected behavior | Method / evidence | Result |
|---|---|---|---|---|
Result: pass, fail, not run, blocked. Record command/output, screenshot path, test case, observed result or reason not run. Distinguish test completed from passing, visual inspection from interaction, and estimated from measured. If no access to device, say exactly which physical aspects remain untested.

## Common checks (select by relevance)
- Main task discoverable and completed, state confirmed, no unnecessary repeated action or navigation.
- Secondary tasks do not obscure primary task; frequent expert actions remain accessible.
- Error prevention, correction, undo where supported, clear irreversible consequences.
- No clipped text, overlap, unexpected scroll, small unusable controls, inaccessible focus, unlabeled action, hidden critical status, or color-only communication.
- Real content extremes, keyboard, touch, reduced motion, zoom, system keyboard, assistive tech where applicable.
- Latency, timeout, empty data, partial/stale state, offline/reconnection, failed retry, duplicate action, interrupted task.
- Cross-role status and authorization, negative permission tests, consistent server state; no unauthorized action or duplicate financial effect.
- No unnecessary scope changes, new dependencies or breaking contracts. Preserve explicit business rules.

## Completion standard
Critical failures within scope prevent a ready claim. Fix feasible regressions; report remaining failures and blocked tests. A passing build is not enough. Do not say "validated UX" without human evidence; report "heuristically reviewed", "automated checks passed", "walkthrough passed", or "human usability tested" precisely. Do not invent a 1–10 rating; if requested, use a transparent rubric with evidence and mark untested dimensions. Keep next steps specific and proportional.
