import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../physics-lab/", import.meta.url);
const modelPath = new URL("src/magnetic-field.js", root);
let model = await readFile(modelPath, "utf8");
if (!model.includes("export function straightWireField")) model += `

/** Ideal infinitely-long straight-wire field in a 2D cross-section.
 * x/y in metres, current in amperes, permeability in H/m; result in tesla.
 * Positive current is out of the screen (+z). A finite core softens r=0.
 */
export function straightWireField(x, y, currentAmpere = 1, permeability = 4 * Math.PI * 1e-7, coreRadiusMeters = 1e-3) {
  if (![x, y, currentAmpere, permeability, coreRadiusMeters].every(Number.isFinite) || permeability <= 0 || coreRadiusMeters <= 0) {\n    throw new RangeError("Wire coordinates/current/permeability/core radius must be finite; permeability and core radius must be positive");\n  }\n  const r2 = x * x + y * y + coreRadiusMeters * coreRadiusMeters;
  const factor = permeability * currentAmpere / (2 * Math.PI * r2);
  return { x: -y * factor, y: x * factor };
}

/** Finite thin-solenoid field on its central axis only; not an off-axis 3D solution. */
export function finiteSolenoidAxisField(xMeters, radiusMeters, lengthMeters, turnsPerMeter, currentAmpere, permeability = 4 * Math.PI * 1e-7) {
  if (![xMeters, radiusMeters, lengthMeters, turnsPerMeter, currentAmpere, permeability].every(Number.isFinite) || !(radiusMeters > 0) || !(lengthMeters > 0) || !(turnsPerMeter >= 0) || !(permeability > 0)) {
    throw new RangeError("Invalid solenoid geometry or current");
  }
  const left = (lengthMeters / 2 + xMeters) / Math.hypot(radiusMeters, lengthMeters / 2 + xMeters);
  const right = (lengthMeters / 2 - xMeters) / Math.hypot(radiusMeters, lengthMeters / 2 - xMeters);
  return permeability * turnsPerMeter * currentAmpere * (left + right) / 2;
}
`;
await writeFile(modelPath, model);
const testPath = new URL("test/magnetic-field.test.js", root);
let tests = await readFile(testPath, "utf8");
if (!tests.includes("straight wire obeys the right-hand rule")) {
  tests += `

test("straight wire obeys the right-hand rule and reverses with current", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const a = straightWireField(1, 0, 1, 1, 0.01);
  const b = straightWireField(1, 0, -1, 1, 0.01);
  assert.ok(a.y > 0);
  assert.ok(Math.abs(a.x) < 1e-12);
  assert.ok(Math.abs(a.y + b.y) < 1e-12);
});

test("finite solenoid axial field is symmetric and below the infinite-solenoid limit", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const mu0 = 4 * Math.PI * 1e-7;
  const centre = finiteSolenoidAxisField(0, 0.02, 1, 1000, 2);
  const left = finiteSolenoidAxisField(-0.2, 0.02, 1, 1000, 2);
  const right = finiteSolenoidAxisField(0.2, 0.02, 1, 1000, 2);
  assert.ok(centre > 0 && centre < mu0 * 2000);
  assert.ok(Math.abs(left - right) < 1e-12);
});

test("finite solenoid rejects invalid dimensions", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  assert.throws(() => finiteSolenoidAxisField(0, 0, 1, 100, 1), RangeError);\n  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 1, Number.POSITIVE_INFINITY, 1), RangeError);
});
`;
  await writeFile(testPath, tests);
}
console.log("Added straight-wire and finite-solenoid axial teaching models with regression tests.");
