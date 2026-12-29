import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const testPath = new URL("test/magnetic-field.test.js", root);
let tests = await readFile(testPath, "utf8");

const marker = "finite-solenoid axial field scales with turn density and permeability";
if (!tests.includes(marker)) {
  tests += `

test("${marker}", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const mu0 = 4 * Math.PI * 1e-7;
  const base = finiteSolenoidAxisField(0.03, 0.02, 0.2, 800, 1.5, mu0);
  const doubleTurns = finiteSolenoidAxisField(0.03, 0.02, 0.2, 1600, 1.5, mu0);
  const doublePermeability = finiteSolenoidAxisField(0.03, 0.02, 0.2, 800, 1.5, 2 * mu0);
  assert.ok(base > 0);
  assert.ok(Math.abs(doubleTurns - 2 * base) <= Math.abs(base) * 1e-12);
  assert.ok(Math.abs(doublePermeability - 2 * base) <= Math.abs(base) * 1e-12);
});

test("straight-wire field scales linearly with permeability", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const base = straightWireField(0.04, -0.03, 2, 4 * Math.PI * 1e-7, 1e-3);
  const doubled = straightWireField(0.04, -0.03, 2, 8 * Math.PI * 1e-7, 1e-3);
  assert.ok(Math.abs(doubled.x - 2 * base.x) <= Math.max(1e-30, Math.abs(base.x) * 1e-12));
  assert.ok(Math.abs(doubled.y - 2 * base.y) <= Math.max(1e-30, Math.abs(base.y) * 1e-12));
});
`;
  await writeFile(testPath, tests);
}

console.log("Added idempotent SI scaling regressions for straight-wire and finite-solenoid fields.");
