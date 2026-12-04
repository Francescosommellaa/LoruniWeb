import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, URL } from "node:url";

const gate = fileURLToPath(new URL("./contract-check.mjs", import.meta.url));

function fixture(t) {
  const parent = realpathSync(tmpdir());
  const cwd = mkdtempSync(join(parent, "loruni-contract-"));
  t.after(() => {
    const target = realpathSync(cwd);
    assert.equal(dirname(target), parent);
    assert.ok(basename(target).startsWith("loruni-contract-"));
    rmSync(target, { recursive: true, force: true });
  });
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const write = (path, body) => {
    const absolute = join(cwd, path);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, body);
  };
  const commit = (message) => {
    git("add", "--all");
    git("commit", "-qm", message);
    return git("rev-parse", "HEAD");
  };
  const run = (profile, ...args) =>
    spawnSync(process.execPath, [join(cwd, "scripts/contract-check.mjs"), profile, ...args], { cwd, encoding: "utf8" });
  git("init", "--quiet");
  git("config", "core.hooksPath", ".fixture-no-hooks");
  git("config", "user.name", "Contract fixture");
  git("config", "user.email", "contract@example.invalid");
  write("docs/rule.md", "Jobs must remain observable.");
  commit("Baseline");
  write("scripts/contract-check.mjs", "");
  copyFileSync(gate, join(cwd, "scripts/contract-check.mjs"));
  const baseline = commit("Install governance");
  return { git, write, commit, run, baseline };
}

const contract = (decision = "preserved", extra = []) => [
  "Scoped change", "", "Contract-Decision: " + decision,
  "Contract-Source: docs/rule.md",
  "Contract-Behavior: Critical jobs remain visible after changing priority.",
  "Contract-Proof: scripts/behavior.test.mjs",
  ...extra,
].join("\n");

test("E01 preflight blocks a pending decision before any product write", (t) => {
  const f = fixture(t);
  f.write("message.txt", contract("pending"));
  const before = f.git("status", "--porcelain");
  const result = f.run("apps", "--preflight", "message.txt");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /chiedere al founder prima di implementare/);
  assert.equal(f.git("status", "--porcelain"), before);
});

test("approved changes require a founder reference and can plan a new proof file", (t) => {
  const f = fixture(t);
  f.write("message.txt", contract("approved"));
  assert.match(f.run("web", "--preflight", "message.txt").stderr, /Contract-Approval/);
  f.write("message.txt", contract("approved", ["Contract-Approval: Founder decision recorded in the request of 4 December."]));
  assert.equal(f.run("web", "--preflight", "message.txt").status, 0);
});

test("docs remain light and later docs cannot hide an unchecked change", (t) => {
  const f = fixture(t);
  f.write("README.md", "Fix a typo");
  const docs = f.commit("Docs");
  assert.equal(f.run("studio", "--range", f.baseline, docs).status, 0);
  f.write("src/lab/view.ts", "export const test = true");
  const risky = f.commit("Unreviewed view");
  f.write("README.md", "Release notes");
  const head = f.commit("Notes");
  const result = f.run("studio", "--range", f.baseline, head);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(risky.slice(0, 8)));
});

test("delivery verifies the immutable source and proof for all three project scopes", (t) => {
  const f = fixture(t);
  for (const [profile, path] of [["apps","apps/web/src/View.ts"], ["web","src/View.ts"], ["studio","src/lab/View.ts"]]) {
    const base = f.git("rev-parse", "HEAD");
    f.write(path, "export const visible = true");
    const noProof = f.commit(contract());
    const rejected = f.run(profile, "--range", base, noProof);
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, /contract-proof/);
    f.git("reset", "--soft", base);
    f.write("scripts/behavior.test.mjs", "export const regression = true");
    const valid = f.commit(contract());
    assert.equal(f.run(profile, "--range", base, valid).status, 0);
    f.git("reset", "--hard", base);
  }
});
