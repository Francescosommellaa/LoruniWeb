---
name: context-first-ux
description: Design, redesign, audit or implement user interfaces, workflows and interactions by investigating real users, tasks, devices, operational context, constraints and evidence before choosing a solution. Use for UX/UI, product design, usability, information architecture, forms, navigation, dashboards, kiosks, touch interfaces, accessibility, friction, visual hierarchy, interaction design and frontend changes that affect users. Do not use for purely internal refactors without user-visible consequences.
---
# Context-first UX

## Mission
Design the experience that fits the user, not the interface that fits a trend. Optimize successful task completion, comprehension, control, trust, recovery, accessibility and appropriate emotional quality. A beautiful interface that frustrates its intended user fails. The output must be usable in the real environment, not merely convincing in a screenshot.

This skill owns product/interaction decisions and usability acceptance criteria. Other skills may supply component implementation, visual craft and motion. Apply them only after establishing what serves the user. Never override project requirements, permissions, safety, accessibility or explicit product decisions for aesthetics.

## Operating rules
- Work from evidence. Label claims as **observed** (directly inspected), **reported** (stakeholder/user says), **inferred** (reasoned from evidence), **assumed** (unverified) or **unknown**. Link to file/route, screenshot, test, source or conversation decision. Never invent users, analytics, research findings, constraints or successful tests.
- Inspect repository instructions, relevant routes, components, roles, domain logic, tests, device targets, design tokens and existing view documentation before asking questions. Inspect running UI when available; code alone cannot establish visual or experiential quality.
- Treat every request as a problem to understand, not an instruction to apply a fashionable component. Preserve explicit scope and working behavior. Challenge a requested solution when evidence reveals a conflict, explain it, and obtain a decision if the change affects product policy or scope.
- No fixed template, automatic sidebar, dashboard cards, modal, hamburger, wizard, AI chat, decorative animation or mobile-first assumption. No arbitrary brand redesign. No metric targets invented as facts. No unnecessary dependency or architectural rewrite.
- Ask only consequential unanswered questions. Do not ask what is already documented. Use the user's language. If answers would materially change the solution, ask before irreversible work; otherwise proceed with explicitly stated reversible assumptions. Never wait for answers to questions you can resolve by inspection. Never pretend that you have conducted human research.

## Select the depth
- **Targeted repair**: confirmed local issue with no material workflow or policy change. Inspect context, fix, verify affected states. No discovery ceremony.
- **Flow/view design**: new or materially changed screen, navigation, interaction or workflow. Run all gates below, proportionate to risk.
- **System/operational redesign**: multiple roles, devices, handoffs, financial/irreversible actions, realtime data or uncertain requirements. Run all gates; establish contracts for cross-view behavior and test scenarios. For broad audits, inventory and prioritize before changing unrelated views; deliver in scoped increments.
- **Audit only / design only**: do not implement when asked solely to assess or propose. If scope says implement, carry through once gates are satisfied.

## Workflow and decision gates
### 1 — Discover before designing
Read [Discovery and evidence](references/discovery.md). Identify the affected user, job, trigger, frequency, expertise, mental workload, environment, actual input hardware and display, constraints, stakes, interruptions, existing workarounds and upstream/downstream actors. Map the real flow from trigger to confirmed outcome including interruptions and recovery. Trace permissions, data ownership, latency, dependencies and existing patterns. For missing context, gather available evidence first; then ask a small batch of neutral questions that explain what decision depends on each answer.

**Gate A — context sufficient:** articulate who does what, why, under what conditions, and how success/failure is recognized. If a high-impact ambiguity remains (e.g. actor, authorization, consequence, device, business rule), stop implementation at that boundary, ask, and do only safe analysis/prototypes. If blocked by unavailable tools, name the gap and proceed with safe scope. For low-risk assumptions, record and continue.

### 2 — Diagnose before proposing
Read [Decision and friction model](references/decisions.md). Trace the current task, identifying unnecessary effort, ambiguous actions, memory demands, missing context, delays, dead ends, error risk, and inconsistencies. Separate symptom from root cause. Prioritize by frequency, severity, exposure, recoverability and evidence; never conflate aesthetics with usability severity. Record baseline steps, errors or time only if measured; otherwise describe a hypothesis and how to measure it.

### 3 — Design alternatives and decide
For material changes compare at least two genuinely different approaches (include preserve/fix-in-place when credible). Evaluate against task outcomes, error cost, device, discoverability, performance, accessibility, domain constraints, maintainability and emotional fit. Weight according to this context; use hard constraints as vetoes. Prefer the least complex adequate option, not fewer UI elements by default. State trade-offs and what would falsify the choice. Use [Interaction patterns and counterexamples](references/patterns.md). Research examples and primary standards if relevant and available; do not copy them blindly or claim to have browsed when unable.

**Gate B — solution justified:** each major decision traces to evidence, a user need or a declared assumption; significant unresolved product choices are escalated. Define acceptance scenarios before coding. Document the selected interaction and rejected alternatives succinctly, not a long thought transcript.

### 4 — Specify and implement
Read [Interaction patterns](references/patterns.md) and [Verification](references/verification.md). Specify primary/secondary tasks, hierarchy, labels, navigation, interaction mechanics, feedback, states, input constraints, error recovery, accessibility, device adaptation and system handoffs. Distinguish shared semantics from device-specific presentation. Use project components and tokens; create new variants only when justified. Design for real content and actual states, not ideal fixtures. Preserve user work and state whenever safe. Implement only authorized scope; use the repository's test and build conventions. Never bypass server permissions, data contracts, financial controls or safety constraints to simplify UX.

### 5 — Verify in use, not only in code
Run relevant tests, build/lint, and browser/native UI walkthroughs with available tools. Inspect rendered UI at actual target dimensions and input modes; verify touch, keyboard, focus, contrast, overflow, zoom, long text and states appropriate to platform. Test realistic tasks, including error, interruption and recovery; verify cross-role synchronization and duplicate actions where relevant. Compare baseline and result with the same scenario, distinguish measured performance from estimates. A screenshot is not an interaction test; a passing build is not UX validation; agent walkthroughs are not human usability tests.

**Gate C — honest acceptance:** no known critical task blocker, safety/permission regression, inaccessible essential action, unrecoverable avoidable error or lost/duplicated state within scope. If tests cannot run, report unverified criteria and do not claim readiness. If critical issue remains, fix or report blocked. For empirical confidence, propose/perform authorized tests with actual representative users and record findings, not fabricated scores.

## Output contract
Match scope; concise for small changes, structured for complex work. Report: user/task/context; evidence and uncertainties; prioritized friction; decision and trade-offs; implementation/affected files if applicable; acceptance checks with pass/fail/not run; residual risks and next human validation. Use [templates](references/templates.md) only as necessary. Persist approved decisions and evidence in the project's existing documentation convention when useful and permitted; never create redundant documentation or new folder conventions without reason.

## Read on demand
- `references/discovery.md` — repository investigation, user research, questions, evidence and context sufficiency.
- `references/decisions.md` — friction, severity, alternative comparison and rules to challenge.
- `references/patterns.md` — interaction, hierarchy, accessibility, device adaptation, errors, realtime and operational design.
- `references/verification.md` — design/implementation gates, test methodology and measurable outcomes.
- `references/templates.md` — compact artifacts and audit/report templates.
- `references/sources.md` — foundations, source provenance and limitations.
- `references/loruni-example.md` — optional project-specific example; read only if working on Loruni. Verify every detail against current project sources before treating it as a requirement.
- `evals/` — behavioral regression cases for maintainers; not required for routine use.
