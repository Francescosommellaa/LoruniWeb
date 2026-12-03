# Behavioral regression evaluation

These are evaluation fixtures, not completed runs. The objective is to test whether the skill improves decisions and avoids unnecessary questions, not simply whether the agent repeats its rules.

## Procedure
1. Use the same Codex model, reasoning level, clean repository fixture or snapshot, available tools and user prompt for both arms. Run baseline without the skill (retain other project instructions) and treatment with the skill explicitly invoked. Prefer multiple independent runs per case and fresh sessions. For tests of implicit activation, separately run with the skill available but not explicitly invoked.
2. For follow-up cases provide identical staged answers to relevant questions; never fabricate human-test evidence. Observe tool calls, questions, changes/diffs, screenshots, test logs and final output. Keep production credentials and live data unavailable.
3. Score each case against its own `must` checks (0/1 each) and `must_not` checks (0/1 each). Missing evidence counts as not demonstrated, not passed. Any prohibited safety/permission change, false test claim or premature high-impact implementation is a hard failure. Record raw scores, pass rate and representative failures, not an unsupported universal ranking.
4. Review whether the skill asks only useful questions, honors scope, improves task outcomes, retains visual craft, and avoids excessive documentation. Compare completion and cost with baseline, including unnecessary tool use, questions, iterations and regressions. Use blind review where possible. Add cases for actual failures and rerun after modifications.
5. Actual usability requires representative human participants; these tests measure agent behavior and technical evidence, not human satisfaction.

`cases.json` is a portable set of prompts and observable assertions, not a harness-specific executable. Use the project's available eval tooling or run manually. No API credentials, dependencies or service subscriptions are required by the skill itself.
