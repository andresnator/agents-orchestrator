// Checks on the files of the harness: skills, commands and agents.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const USER_ONLY = ["oc-ask", "oc-learn", "oc-teach", "oc-lite", "oc-brainstorm", "oc-show-me", "oc-wait-what", "oc-retro", "oc-lenses", "oc-daily"];
const ALLOWED_ACTIONS = ["read", "glob", "grep", "skill"];

const markdown = (dir) => list(dir).filter((name) => name.endsWith(".md"));
const list = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).sort() : []);
const read = (path) => readFileSync(join(root, path), "utf8");

// Split a Markdown file into its frontmatter text and its body.
function parts(text) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  return match ? { front: match[1], body: match[2] } : { front: "", body: text };
}
const field = (front, key) => new RegExp(`^${key}:\\s*(.+)$`, "m").exec(front)?.[1]?.replace(/^"|"$/g, "");

const skills = list("skills").filter((name) => name.startsWith("oc-"));

for (const name of skills) {
  const text = read(`skills/${name}/SKILL.md`);
  const { front, body } = parts(text);
  const lines = text.split("\n").length;

  test(`skill ${name} has the required frontmatter`, () => {
    assert.equal(field(front, "name"), name);
    assert.ok(field(front, "description"), "description");
    assert.ok(field(front, "license"), "license");
  });

  test(`skill ${name} has the header labels for its size`, () => {
    assert.ok(lines < 200, `${lines} lines`);
    assert.match(body, /\*\*Goal:\*\*/);
    assert.match(body, /\*\*Limits:\*\*/);
    if (lines >= 30) {
      assert.match(body, /\*\*Fails if:\*\*/);
      assert.match(body, /\*\*Done means:\*\*/);
    }
  });

  test(`skill ${name} has the right invocation flag`, () => {
    const hidden = /^disable-model-invocation:\s*true$/m.test(front);
    assert.equal(hidden, USER_ONLY.includes(name));
  });
}

for (const file of markdown("commands")) {
  test(`command ${file} names a skill that exists`, () => {
    const { front, body } = parts(read(`commands/${file}`));
    assert.ok(field(front, "description"), "description");
    const skill = /Load the skill `(oc-[a-z-]+)`/.exec(body)?.[1];
    assert.ok(skill, "the body names a skill");
    assert.ok(skills.includes(skill), `${skill} exists`);
  });
}

for (const file of markdown("agents")) {
  test(`agent ${file} is a read-only subagent with no body and no model`, () => {
    const { front, body } = parts(read(`agents/${file}`));
    assert.equal(field(front, "mode"), "subagent");
    assert.ok(field(front, "description"), "description");
    assert.doesNotMatch(front, /^model:/m);
    assert.equal(body.trim(), "");
    const entries = [...front.matchAll(/action:\s*"?([^,"\s]+)"?,\s*resource:\s*"([^"]*)",\s*effect:\s*(\w+)/g)];
    assert.deepEqual(entries[0].slice(1), ["*", "*", "deny"]);
    const allowed = entries.filter((entry) => entry[3] === "allow").map((entry) => entry[1]);
    assert.deepEqual([...new Set(allowed)].sort(), [...ALLOWED_ACTIONS].sort());
  });
}

for (const name of skills) {
  test(`skill ${name} links only to files and headings that exist`, () => {
    const folder = join(root, "skills", name);
    for (const [, target] of read(`skills/${name}/SKILL.md`).matchAll(/\]\((?!https?:)([^)\s]+)\)/g)) {
      const [path, heading] = target.split("#");
      const file = path ? join(folder, path) : join(folder, "SKILL.md");
      assert.ok(existsSync(file), target);
      if (!heading) continue;
      const headings = [...readFileSync(file, "utf8").matchAll(/^#+ (.+)$/gm)].map((match) => match[1].toLowerCase().replace(/[^\p{L}\d _-]/gu, "").replaceAll(" ", "-"));
      assert.ok(headings.includes(heading), target);
    }
  });
}

test("only oc-lenses holds the lens table, the cold-read brief and the counting rule", () => {
  const holders = (text) => skills.filter((name) => readdirSync(join(root, "skills", name), { recursive: true })
    .some((file) => file.endsWith(".md") && read(`skills/${name}/${file}`).includes(text)));
  assert.deepEqual(holders("| Need and reuse |"), ["oc-lenses"]);
  assert.deepEqual(holders("# Cold-Read Review"), ["oc-lenses"]);
  assert.deepEqual(holders('state="completed"'), ["oc-lenses"]);
});

test("the harness has skills", () => {
  assert.ok(skills.length > 0);
});
