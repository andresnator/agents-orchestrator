// Behavior of make-scripts/install.sh against a temporary OpenCode folder.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readlinkSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");
const script = join(root, "make-scripts/install.sh");

function setup() {
  const home = mkdtempSync(join(tmpdir(), "oc-install-"));
  const dest = join(home, "opencode");
  const run = (action, env = { XDG_CONFIG_HOME: home }) =>
    spawnSync("bash", [script, action], { encoding: "utf8", env: { PATH: process.env.PATH, HOME: home, ...env } });
  return { home, dest, run };
}

// All links below a folder, as paths.
function links(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((name) => join(dir, name))
    .filter((path) => lstatSync(path).isSymbolicLink());
}

test("shouldCreateOneAbsoluteLinkForEachSkillAndCommandWhenInstallRuns", () => {
  const { dest, run } = setup();
  const result = run("install");
  assert.equal(result.status, 0, result.stderr);
  const target = readlinkSync(join(dest, "skills/oc-plan"));
  assert.equal(target, join(root, "skills/oc-plan"));
  assert.ok(isAbsolute(target));
  assert.equal(readlinkSync(join(dest, "commands/oc-plan.md")), join(root, "commands/oc-plan.md"));
  assert.match(result.stdout, /"instructions": \["\.ai\/standards\/\*\.md"\]/);
});

test("shouldChangeNothingWhenInstallRunsTwice", () => {
  const { dest, run } = setup();
  run("install");
  const before = links(dest).sort();
  const second = run("install");
  assert.equal(second.status, 0);
  assert.doesNotMatch(second.stdout, /^linked /m);
  assert.deepEqual(links(dest).sort(), before);
});

test("shouldStopAndCreateNoLinkWhenATargetIsARegularFile", () => {
  const { dest, run } = setup();
  mkdirSync(join(dest, "commands"), { recursive: true });
  writeFileSync(join(dest, "commands/oc-plan.md"), "mine");
  const result = run("install");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /commands\/oc-plan\.md/);
  assert.equal(readFileSync(join(dest, "commands/oc-plan.md"), "utf8"), "mine");
  assert.deepEqual(links(dest), []);
});

test("shouldStopAndCreateNoLinkWhenATargetIsALinkToADifferentPlace", () => {
  const { home, dest, run } = setup();
  mkdirSync(join(dest, "skills"), { recursive: true });
  mkdirSync(join(home, "other"));
  symlinkSync(join(home, "other"), join(dest, "skills/oc-plan"));
  const result = run("install");
  assert.notEqual(result.status, 0);
  assert.equal(readlinkSync(join(dest, "skills/oc-plan")), join(home, "other"));
  assert.equal(links(dest).length, 1);
});

test("shouldReplaceOwnLinkWhenItsSourceDoesNotExist", () => {
  const { dest, run } = setup();
  mkdirSync(join(dest, "skills"), { recursive: true });
  symlinkSync(join(root, "skills/oc-renamed-away"), join(dest, "skills/oc-plan"));
  const result = run("install");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readlinkSync(join(dest, "skills/oc-plan")), join(root, "skills/oc-plan"));
});

test("shouldRemoveOwnLinksAndKeepForeignFileWhenUninstallRuns", () => {
  const { dest, run } = setup();
  run("install");
  writeFileSync(join(dest, "commands/mine.md"), "mine");
  const result = run("uninstall");
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(links(dest), []);
  assert.equal(readFileSync(join(dest, "commands/mine.md"), "utf8"), "mine");
});

test("shouldPassCheckAfterInstallAndFailWhenALinkIsMissingOrBroken", () => {
  const { dest, run } = setup();
  run("install");
  assert.equal(run("check").status, 0);

  rmSync(join(dest, "commands/oc-plan.md"));
  const missing = run("check");
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /missing: .*commands\/oc-plan\.md/);

  rmSync(join(dest, "skills/oc-plan"));
  symlinkSync(join(root, "skills/oc-gone"), join(dest, "skills/oc-plan"));
  const broken = run("check");
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /broken: .*skills\/oc-plan/);
});

test("shouldUseHomeConfigFolderWhenXdgConfigHomeIsNotSet", () => {
  const { home, run } = setup();
  const result = run("install", {});
  assert.equal(result.status, 0, result.stderr);
  assert.ok(lstatSync(join(home, ".config/opencode/skills/oc-plan")).isSymbolicLink());
});

test("shouldRejectAnUnknownAction", () => {
  const { dest, run } = setup();
  assert.equal(run("explode").status, 2);
  assert.equal(existsSync(dest), false);
});

test("shouldReportAndRemoveAnOwnLinkThatTheHarnessDoesNotInstallNow", () => {
  const { dest, run } = setup();
  run("install");
  const old = join(dest, "commands/gone.md");
  symlinkSync(join(root, "commands/gone.md"), old);
  const foreign = join(dest, "commands/other.md");
  symlinkSync("/nonexistent/other.md", foreign);
  const check = run("check");
  assert.equal(check.status, 1);
  assert.match(check.stdout, /^stale: .*commands\/gone\.md$/m);
  assert.equal(run("install").status, 0);
  assert.throws(() => lstatSync(old));
  assert.ok(lstatSync(foreign).isSymbolicLink());
  assert.equal(run("check").status, 0);
});
