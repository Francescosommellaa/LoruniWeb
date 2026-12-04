import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const gatePath = "scripts/contract-check.mjs";
const governancePath = /^(?:AGENTS\.md$|\.github\/workflows\/|\.githooks\/|scripts\/contract-check(?:\.test)?\.mjs$)/;
const protectedPaths = {
  apps: /^(?:apps\/|packages\/|tests\/(?:e2e|integration|support|unit|android|windows)\/|scripts\/(?:updates|local|windows|android)\/|docs\/(?:architecture|reference|requirements|ux\/views)\/|(?:package\.json|pnpm-lock\.yaml|playwright\.config\.ts)$)/,
  web: /^(?:src\/|public\/|Logo\/|docs\/(?:ARCHITECTURE|MOTION|LEGAL-PAGES|PRIVACY-OPERATIONS|COOKIE-CONSENT)\.md$|(?:PRODUCT\.md|DESIGN\.md|package\.json|pnpm-lock\.yaml|vite\.config\.ts|vercel\.json)$|scripts\/(?!check-skills|contract-check))/,
  studio: /^(?:src\/|lab\/|\.storybook\/|(?:index\.html|DESIGN\.md|package\.json|package-lock\.json|vercel\.json|vite\.shell\.config\.ts)$|scripts\/(?:verify-build|source-manifest|clean-build)\.mjs$)/,
};
const proofPath = /^(?:tests\/|scripts\/(?:.*\.test\.mjs$|check-|verify-)|src\/.*\.(?:stories|test|spec)\.)/;
const fields = new Set(["contract-decision", "contract-source", "contract-behavior", "contract-proof", "contract-approval"]);
const safePath = /^(?!.*(?:^|\/)\.{1,2}(?:\/|$))[\w.@-]+(?:\/[\w.@-]+)*$/;
const placeholder = /^(?:-+|none|pending|TODO|TBD|n\/a|da definire)$/i;

function git(args, input) {
  return execFileSync("git", args, {
    input, encoding: "utf8", windowsHide: true, stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}
function revision(ref) {
  if (!ref || ref.startsWith("-") || /[\s:]/.test(ref)) throw Error("Riferimento Git non valido");
  return git(["rev-parse", "--verify", ref + "^{commit}"]);
}
function hasBlob(sha, path) {
  return git(["ls-tree", sha, "--", path]).split("\n").some((line) => /^100(?:644|755) blob [a-f0-9]+\t/.test(line) && line.split("\t")[1] === path);
}
function inIndex(path) {
  return git(["ls-files", "--stage", "--", path]).split("\n").some((line) => /^100(?:644|755) /.test(line) && line.split("\t")[1] === path);
}

export function checkContract(message, { sourceExists, proofExists }) {
  const values = new Map();
  for (const line of git(["interpret-trailers", "--parse"], message).split("\n")) {
    const index = line.indexOf(":");
    if (index < 0) continue;
    const field = line.slice(0, index).toLowerCase();
    if (!fields.has(field)) continue;
    const list = values.get(field) ?? [];
    list.push(line.slice(index + 1).trim());
    values.set(field, list);
  }
  const problems = [];
  const [decision] = values.get("contract-decision") ?? [];
  if (decision === "pending") return ["Decisione rilevante aperta: chiedere al founder prima di implementare la parte interessata."];
  if (!["preserved", "approved"].includes(decision) || values.get("contract-decision")?.length !== 1)
    problems.push("Usare un solo Contract-Decision: preserved oppure approved.");
  const text = (field) => {
    const entries = values.get(field) ?? [];
    return entries.length > 0 && entries.every((entry) => entry.length >= 8 && !placeholder.test(entry));
  };
  if (decision === "approved" && !text("contract-approval"))
    problems.push("Contract-Approval richiede il riferimento alla decisione esplicita del founder.");
  if (!text("contract-behavior"))
    problems.push("Contract-Behavior deve indicare un risultato osservabile e la regressione da escludere.");
  const paths = (field, exists, matches = () => true) => {
    const entries = values.get(field) ?? [];
    if (!entries.length || entries.some((path) => !safePath.test(path) || !matches(path) || !exists(path)))
      problems.push(field + " richiede percorsi di file pertinenti nel repository, uno per riga.");
  };
  paths("Contract-Source".toLowerCase(), sourceExists);
  paths("Contract-Proof".toLowerCase(), proofExists, (path) => proofPath.test(path));
  return problems;
}

export function checkRange(profile, headRef, baseRef) {
  const head = revision(headRef);
  const parent = () => git(["rev-parse", "--verify", head + "^1"]);
  const requested = baseRef ? revision(baseRef) : head;
  const base = requested === head ? parent() : requested;
  if (git(["merge-base", base, head]) !== base)
    throw Error("La base di consegna non è un antenato del commit candidato.");
  const ancestry = git(["rev-list", "--first-parent", "--reverse", base + ".." + head]).split("\n").filter(Boolean);
  for (const sha of ancestry) {
    const parent = git(["rev-parse", "--verify", sha + "^1"]);
    if (!hasBlob(sha, gatePath)) {
      if (hasBlob(parent, gatePath)) throw Error(sha.slice(0, 8) + " rimuove il controllo Contract-First");
      continue;
    }
    const files = git(["diff", "--name-only", "-z", parent, sha]).split("\0");
    if (!files.some((file) => governancePath.test(file) || protectedPaths[profile].test(file))) continue;
    const problems = checkContract(git(["show", "-s", "--format=%B", sha]), {
      sourceExists: (path) => hasBlob(parent, path) || hasBlob(sha, path),
      proofExists: (path) => hasBlob(sha, path),
    });
    if (problems.length) throw Error(sha.slice(0, 8) + " · " + problems.join("\n"));
  }
  return ancestry.length;
}

function main([profile, mode, first, second, ...extra]) {
  if (!Object.hasOwn(protectedPaths, profile) || extra.length)
    throw Error("Uso: contract-check.mjs apps|web|studio --preflight <file> | --head | --range <base> [head] | --delivery");
  if (mode === "--preflight" && first && !second) {
    const problems = checkContract(readFileSync(first, "utf8"), {
      sourceExists: inIndex,
      proofExists: () => true,
    });
    if (problems.length) throw Error(problems.join("\n"));
    console.log("Contract-First: preflight coerente.");
    return;
  }
  if (mode === "--range" && !first) throw Error("--range richiede la base Git.");
  if (mode !== "--range" && (first || second || !["--head", "--delivery"].includes(mode)))
    throw Error("Modalità Contract-First non valida.");
  let base = mode === "--range" ? first : undefined;
  if (mode === "--delivery") {
    base = process.env.VERCEL_GIT_PREVIOUS_SHA || git(["rev-list", "--first-parent", "HEAD"]).split("\n")
      .find((sha) => !hasBlob(sha, gatePath));
    if (!base) throw Error("Nessuna base di consegna disponibile nella cronologia Git.");
  }
  const count = checkRange(profile, mode === "--range" ? second ?? "HEAD" : "HEAD", base);
  console.log("Contract-First: " + count + " revisioni verificate.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error("Contract-First: " + error.message);
    process.exitCode = 1;
  }
}
