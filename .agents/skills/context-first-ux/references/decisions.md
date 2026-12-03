# Friction and decision model

## Trace a task
For each meaningful step record: actor intention → information needed → available action → action cost → feedback/next state → potential error and recovery. Include switching screens/devices, handoffs, waiting, re-entry and interruptions. Identify where users must guess, remember, wait, repeat, search, coordinate, physically reach, or distrust the system.

Friction taxonomy (diagnostic, not a checklist to force into every view):
- Discoverability/recognition: unclear purpose, invisible action, ambiguous icon, misleading label, ambiguous signifier.
- Cognitive: competing visual priorities, irrelevant data, hidden relationships, unfamiliar jargon, memory across screens, indecipherable numbers.
- Motor/physical: tiny targets, reach, precision, hover dependency, accidental activation, low contrast or distance.
- Temporal: unnecessary waits, redundant steps, repeated confirmations, slow feedback, loss of progress, latency or stale data.
- Emotional/trust: uncertainty whether action succeeded, unclear costs/commitments, forced interruptions, shame/blame, false success, dark patterns.
- Error/recovery: wrong action, destructive operations, data loss, duplicate submission, concurrency conflict, no undo or actionable guidance.
- Social/system: ambiguous owner, cross-role mismatch, repeated handoffs, inaccessible controls, missing or misleading state.

## Severity
Critical: task impossible, unsafe, unauthorized, unrecoverable loss, duplicate charge or essential accessibility blocker. High: common task substantially impaired, repeated failure, costly error or poor recovery. Medium: recurring avoidable effort/confusion with workaround. Low: localized cosmetic or mild inefficiency. Evaluate reach, frequency and evidence separately. A rare severe error can outrank a common cosmetic flaw. Do not fabricate numeric severity, frequency or user complaints; document observed/estimated and reasons. Prioritize critical and high before visual polish.

## Decision framework
Hard vetoes: violates authorization, business rules, safety, accessibility for essential tasks, truthful system feedback or explicit constraints. Compare viable options on task success, error risk, discoverability, cognitive/physical effort, recovery, performance, learnability, emotional/brand fit, technical cost and reversibility. Rank the relevant factors for this task; do not average away a critical failure. Explain why chosen, why alternatives lose, what evidence would change the decision, and how to test it. If confidence is low and impact high, prototype or ask; if low impact, choose a reversible option.

## Counter-rules (challenge defaults)
| Default | When it fails | Better decision |
|---|---|---|
| Less information is always better | Experts need simultaneous awareness | Optimize meaningful density and grouping; retain critical context |
| Fewer taps always better | One tap causes costly irreversible errors | Add deliberate friction only where risk warrants |
| Hide advanced controls | Advanced action is frequent/time-sensitive | Surface by role/task/frequency; use accessible secondary paths |
| Always confirm | Repeated reversible actions habituate users | Undo or reversible staging; confirm genuine risk with consequences |
| Always use a modal | Requires comparing context, interrupts multitasking | Inline, drawer, full page or staged flow according to task |
| Always use cards | Dense scanning/comparison needs columns | Table/list/grid based on data structure and action |
| Use icon-only controls | Meaning not obvious or touch has no hover | Text label or recognizable paired icon, accessible name |
| Everything must look consistent | Different task risk/input needs different mechanics | Same semantics and tokens; adapt composition and interaction |
| Always mobile-first | Fixed workstation/wide display is primary | Start from actual device and task, then verify supported modes |
| Default to search or chatbot | User needs direct structured actions | Provide explicit controls, predictable filters, transparent fallback |
| Remove all friction | Review is necessary for consent or safety | Distinguish harmful effort from protective friction |
| Make it delightful | Motion/noise conflicts with urgency/accessibility | Appropriate calm, clarity, purposeful feedback, optional expression |
| Follow competitor | Their users/data/constraints differ | Extract hypothesis and validate locally |

## Quantify responsibly
For high-value tasks establish baseline and target only from observed measurements, explicit requirements or a proposed target clearly labeled. Metrics: unassisted completion, time to valid outcome, error/retry/abandonment count, wrong actions, recovery time, duplicate actions, task confidence, accessibility blockers, system feedback latency. Time is not a sufficient measure; slower but safer can be better. Count steps and decisions from actual flow, not imagined UI. Compare like-for-like conditions and devices. Record sample size and limitations; no pseudo-precise scores or unsupported percentage improvements.
