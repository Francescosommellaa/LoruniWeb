---
name: cloudflare-pages-review
description: Review, build, deploy and troubleshoot Loruni Vite/React static sites on Cloudflare Pages; replaces provider-specific hosting advice and adapts frontend review to the actual stack.
---

# Cloudflare Pages and frontend review

## Scope and sources
- Read AGENTS.md, the product/design contract and the actual build scripts first. Preserve Vite, React and the existing design system; do not introduce Next.js, server components or hosting SDKs to follow a generic example.
- Read current official [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) before changing infrastructure. Existing Pages projects stay on Pages unless the founder approves another migration.
- LoruniWeb: Node 24, pinned pnpm, `pnpm check`, output `dist`. Keep both prerendered legal routes, consent gates and provider disclosures. LoruniStudio: Node 24, `npm run check`, output `storybook-static`; preserve Shell, Lab, engine, direct routes and commit manifest. Never weaken a failed test.

## React and interface review
- Apply provider-neutral composition: explicit variants and slots, predictable state ownership, accessible names, keyboard and focus, adequate target sizes, responsive layout and reduced motion. Check actual component usage before refactoring; avoid prop explosion and speculative abstraction.
- Measure actual frontend performance: avoid unnecessary rerenders, duplicate listeners, layout thrashing, heavy imports and unnecessary network requests. Prefer Vite chunking and static assets; inspect bundle output and browser behavior. Do not copy examples using Vercel Analytics, Speed Insights, Next.js server APIs or platform-specific caching. No new analytics or tracing without an approved privacy review.
- Review form states, contrast, responsive overflow, asset sizes, loading and error states, semantics and keyboard behavior. Use existing design tokens. Report observed failures with viewport and evidence, not a generic checklist score.

## Deployment and cost guardrails
- Production deploys from `main` only; no automatic preview builds unless explicitly approved. Use full Git history for Contract-First, then the complete project check. Verify the deployment commit, build logs, output directory and direct routes. A build success is not a browser or privacy test.
- Pages Free currently documents 500 builds/month; alert at 490 account-wide, counting attempts and previews where applicable. Do not assert exact quota from retained deployment history. Do not upgrade, add paid services, enable analytics, Functions, databases or Workers for this static setup without founder approval. Static hosting does not require these products.
- Studio is private: Access must protect both the production hostname and wildcard deployment aliases, with a specific authorized identity, before shipping private assets. No public preview, no reliance on noindex or private Git alone. Check unauthenticated direct asset access as well as root routes; fail closed if protection cannot be verified. New custom domains require their own Access verification before publication.
- Use Cloudflare Pages native Git integration, not Vercel APIs or redundant Workers. Do not touch DNS, mail or domains without authorization. Keep historical upstream references and notices intact. Verify skills.lock.json with the existing check; never reseal to hide drift.
