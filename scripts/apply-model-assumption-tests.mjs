import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const sourceDir = new URL("src/", root);
const testDir = new URL("test/", root);
await mkdir(testDir, { recursive: true });

const testSource = `import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("projectile model documents ideal assumptions and SI units", async () => {
  const source = await readFile(new URL("../src/projectile-motion.js", import.meta.url), "utf8");
  assert.match(source, /Ideal projectile motion without air resistance/);
  assert.match(source, /SI units throughout/);
  assert.match(source, /export function projectileState/);
  assert.match(source, /export function projectileSummary/);
});

test("electromagnetism teaching models declare their scope", async () => {
  const magnetic = await readFile(new URL("../src/magnetic-field.js", import.meta.url), "utf8");
  assert.match(magnetic, /ideal|simplif|二维|2D/i);
  assert.match(magnetic, /tesla|\bT\b|\bA\b|\bμT\b/i);
});

test("Android experiment page keeps the projectile model caveat visible", async () => {
  const html = await readFile(new URL("../android/app/src/main/assets/index.html", import.meta.url), "utf8");
  assert.match(html, /理想模型/);
  assert.match(html, /不考虑空气阻力/);
  assert.match(html, /SI 单位/);
});
`;

await writeFile(new URL("model-assumptions.test.js", testDir), testSource);
console.log("Generated model-scope regression tests.");
