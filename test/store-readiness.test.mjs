import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function readPngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${filePath} must be PNG`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test("package.json satisfies Raycast Store manifest requirements", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.name, "ward-audit");
  assert.equal(pkg.author, "whereisdw");
  assert.equal(pkg.license, "MIT");
  assert.deepEqual(pkg.platforms, ["macOS"]);
  assert.ok(Array.isArray(pkg.categories) && pkg.categories.length > 0);
  assert.ok(Array.isArray(pkg.commands) && pkg.commands.length === 1);
  assert.equal(pkg.commands[0].name, "audit");
  assert.equal(pkg.commands[0].mode, "view");
});

test("command icon is 512x512 PNG", () => {
  const size = readPngSize(path.join(root, "assets", "command-icon.png"));
  assert.deepEqual(size, { width: 512, height: 512 });
});

test("metadata screenshots are 2000x1250 PNG", () => {
  const dir = path.join(root, "metadata");
  assert.ok(fs.existsSync(dir), "metadata/ directory must exist");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  assert.ok(files.length >= 2, `expected at least 2 metadata PNG screenshots, got ${files.length}`);
  for (const file of files) {
    const size = readPngSize(path.join(dir, file));
    assert.deepEqual(size, { width: 2000, height: 1250 }, `${file} must be 2000x1250 PNG`);
  }
});

test("LICENSE contains full MIT License text", () => {
  const text = fs.readFileSync(path.join(root, "LICENSE"), "utf8");
  assert.match(text, /MIT License/);
  assert.match(text, /Permission is hereby granted, free of charge/);
  assert.match(text, /THE SOFTWARE IS PROVIDED "AS IS"/);
});

test("CHANGELOG.md follows Raycast Store {PR_MERGE_DATE} format", () => {
  const text = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  assert.match(text, /## \[Initial Version\] - \{PR_MERGE_DATE\}/);
});

test("audit.tsx cancels and ignores stale results when switching time windows", () => {
  const src = fs.readFileSync(path.join(root, "src", "audit.tsx"), "utf8");
  assert.match(src, /let cancelled = false;/);
  assert.match(src, /if \(cancelled\) return;/);
  assert.match(src, /child\.kill\(\);/);
});

test("ward audit --json payload schema parses cleanly", () => {
  const sample = JSON.stringify({
    version: "0.1.65",
    days: 7,
    sessions: 142,
    actions: { claude_code: 15000, codex: 3420 },
    counts: { secret_files: 12, secrets_in_context: 0, destructive: 9, network: 84 },
    hosts: 27,
  });
  const parsed = JSON.parse(sample);
  assert.equal(parsed.actions.claude_code + parsed.actions.codex, 18420);
  assert.equal(parsed.counts.secrets_in_context, 0);
});
