import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const testPath = new URL("test/magnetic-field.test.js", root);
let tests = await readFile(testPath, "utf8");

const regressionBlock = `

test("straight-wire field scales linearly with signed current", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const unit = straightWireField(0.03, -0.04, 1, 4 * Math.PI * 1e-7, 0.001);
  const triple = straightWireField(0.03, -0.04, 3, 4 * Math.PI * 1e-7, 0.001);
  const reverse = straightWireField(0.03, -0.04, -1, 4 * Math.PI * 1e-7, 0.001);
  assert.ok(Math.abs(triple.x - 3 * unit.x) <= Math.abs(unit.x) * 1e-12 + 1e-18);
  assert.ok(Math.abs(triple.y - 3 * unit.y) <= Math.abs(unit.y) * 1e-12 + 1e-18);
  assert.ok(Math.abs(reverse.x + unit.x) <= Math.abs(unit.x) * 1e-12 + 1e-18);
  assert.ok(Math.abs(reverse.y + unit.y) <= Math.abs(unit.y) * 1e-12 + 1e-18);
});

test("finite-solenoid axial field scales linearly with signed current", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const params = [0.07, 0.025, 0.3, 900];
  const unit = finiteSolenoidAxisField(...params, 1);
  const triple = finiteSolenoidAxisField(...params, 3);
  const reverse = finiteSolenoidAxisField(...params, -1);
  assert.ok(Math.abs(triple - 3 * unit) <= Math.abs(unit) * 1e-12 + 1e-18);
  assert.ok(Math.abs(reverse + unit) <= Math.abs(unit) * 1e-12 + 1e-18);
});

test("finite-solenoid axial field is even in position about its centre", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  for (const x of [0.001, 0.025, 0.1, 0.4]) {
    const positive = finiteSolenoidAxisField(x, 0.02, 0.2, 1200, 1.5);
    const negative = finiteSolenoidAxisField(-x, 0.02, 0.2, 1200, 1.5);
    assert.ok(Math.abs(positive - negative) <= Math.abs(positive) * 1e-12 + 1e-18);
  }
});
`;

if (!tests.includes("straight-wire field scales linearly with signed current")) {
  tests += regressionBlock;
  await writeFile(testPath, tests);
}
