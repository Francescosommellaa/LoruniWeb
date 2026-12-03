# Discovery and evidence

## Investigate in this order
1. Read applicable repository instructions and existing user/product/view docs. Locate routes, role guards, device assignments, components, styles, state, backend contracts, error handling, tests and existing screenshots. Identify what the app actually does, not what a file name implies. Inspect git history only where relevant. Do not assume missing backend functionality.
2. Run or inspect the current product using authorized local/staging tools, read-only or test data when possible. Capture representative screenshots and task observations. Do not use production destructive operations or expose real customer data. Note target viewport, input, device and state; a screenshot without context is weak evidence.
3. Locate approved user research, support reports, logs, metrics, design docs and prior decisions. Distinguish user statements from observed behavior. Respect privacy and permissions. Never collect extra personal data merely for design.
4. Identify missing decisions; ask targeted questions only if material. Where useful, research primary standards, established case studies and comparable products with similar tasks, stakes and devices. If web/browser unavailable, state that and rely on local evidence.

## Context contract per affected view or flow
- Actor and authority: who performs the task, who is affected, what they may see/do, how role/device changes.
- Job and outcome: trigger, successful end state, current workaround, task frequency, variability, competing goals.
- Expertise and learning: first-time/repeat/expert, shared vocabulary, onboarding, language, accessibility needs; no invented demographics.
- Human conditions: urgency, distraction, fatigue, stress, multitasking, physical movement, gloves/wet hands if relevant, one-handed use, distance, lighting, noise, privacy and interruption. Mark unknown rather than assume.
- Hardware: actual display size/aspect ratio/scale/orientation, touch/mouse/keyboard/scanner/assistive input, network, offline behavior, placement and viewing distance. Screen resolution alone is insufficient.
- Information: what must be immediately visible, what can be secondary, what needs interpretation, freshness, source of truth, permission, error impact.
- Workflow and handoffs: before/during/after, other people/systems, status, dependencies, expected delays, abandonment, undo/retry and recovery.
- Constraints: design system, platform conventions, business rules, compliance/security, available data, delivery scope. Separate requirement from preference.
- Evidence: source, confidence, conflicting observations, unverified assumptions, and validation method.

## Ask to learn, not to confirm a design
Use concrete past behavior and real scenarios. Examples: “What happens when two orders arrive together?” “Which information must the operator see without touching anything?” “When the connection drops, what is allowed to continue?” “Show me the last time you had to correct a transaction: who was involved?” “Is the device fixed to a counter or held while walking?” “Which action can be undone and who may authorize it?” “What would make this task feel slow even if all features work?” Ask the few questions whose answers change a concrete decision, normally 1–3 or a short coherent batch. Explain why if not obvious. Avoid leading questions, generic persona questionnaires and asking for exact UI preferences the designer can investigate.

Interview the founder/owner about policy and business priorities; operators about actual workflow; customers about goals and comprehension. Founder reports are not independent observation. A real user study requires recruited participants, consent and observation. Agent simulations are walkthroughs only. For field research, suggest observing normal work and edge cases, without leading or intercepting sensitive information. For existing analytics, compare segmented tasks and acknowledge sample/selection limitations.

## Evidence ledger
| ID | Claim | Type | Source/location/date | Confidence & limitation | Decision/validation |
|---|---|---|---|---|---|
Use observed/reported/inferred/assumed/unknown labels. Conflicts: do not silently choose; resolve against explicit requirements, current system behavior and authorized owner. Record which is intended vs implemented. If an unknown could change permissions, financial effects, safety, data loss or fundamental workflow, pause only that decision and ask. If a low-risk reversible assumption, name it and continue. If evidence is sufficient, do not interrogate.

## Benchmarking
Compare task-equivalent patterns across 2–3 relevant products or standards for material novelty when feasible. Document the actual pattern, source, fit and mismatch; verify that an example is current and available. A popular brand is not a usability proof. Avoid copying visual identity or interpreting engagement as task success. Prefer primary platform guidance for device behavior, standards for conformance, empirical research for user behavior and actual users for project specifics.
