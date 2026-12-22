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
  if (![x, y, currentAmpere, permeability, coreRadiusMeters].every(Number.isFinite) || permeability <= 0 || coreRadiusMeters <= 0) {
    throw new RangeError("Wire coordinates/current/permeability/core radius must be finite; permeability and core radius must be positive");
  }
  const radius = Math.hypot(x, y, coreRadiusMeters);
  const magnitude = (permeability / (2 * Math.PI)) * (currentAmpere / radius);
  const result = { x: (-y / radius) * magnitude, y: (x / radius) * magnitude };
  if (![result.x, result.y].every(Number.isFinite)) throw new RangeError("Wire field exceeds numeric range");
  return result;
}

/** Finite thin-solenoid field on its central axis only; not an off-axis 3D solution. */
export function finiteSolenoidAxisField(xMeters, radiusMeters, lengthMeters, turnsPerMeter, currentAmpere, permeability = 4 * Math.PI * 1e-7) {
  if (![xMeters, radiusMeters, lengthMeters, turnsPerMeter, currentAmpere, permeability].every(Number.isFinite) || !(radiusMeters > 0) || !(lengthMeters > 0) || !(turnsPerMeter >= 0) || !(permeability > 0)) {
    throw new RangeError("Invalid solenoid geometry or current");
  }
  // Normalize geometry before addition so extreme finite coordinates cannot overflow.
  const scale = Math.max(radiusMeters, lengthMeters / 2, Math.abs(xMeters));
  const radius = radiusMeters / scale;
  const halfLength = (lengthMeters / 2) / scale;
  const x = xMeters / scale;
  const leftDistance = halfLength + x;
  const rightDistance = halfLength - x;
  const left = leftDistance / Math.hypot(radius, leftDistance);
  const right = rightDistance / Math.hypot(radius, rightDistance);
  const field = (permeability * turnsPerMeter * currentAmpere) * ((left + right) / 2);
  if (!Number.isFinite(field)) throw new RangeError("Solenoid field exceeds numeric range");
  return field;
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

test("wire and solenoid models remain finite for extreme finite geometry", async () => {
  const { straightWireField, finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const wire = straightWireField(Number.MAX_VALUE, Number.MAX_VALUE, 1, 1, 1);
  assert.ok(Number.isFinite(wire.x) && Number.isFinite(wire.y));
  const solenoid = finiteSolenoidAxisField(Number.MAX_VALUE, 1, 2, 1, 1, 1);
  assert.ok(Number.isFinite(solenoid));
});

test("finite solenoid rejects invalid dimensions", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  assert.throws(() => finiteSolenoidAxisField(0, 0, 1, 100, 1), RangeError);
  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 1, Number.POSITIVE_INFINITY, 1), RangeError);
});
`;
  await writeFile(testPath, tests);
}
if (!tests.includes("derived electromagnetic field overflow is rejected")) {
  tests += `

test("derived electromagnetic field overflow is rejected", async () => {
  const { straightWireField, finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  assert.throws(() => straightWireField(0, 0, Number.MAX_VALUE, 1, 1e-3), RangeError);
  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 1, Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE), RangeError);
});
`;
  await writeFile(testPath, tests);
}
if (!tests.includes("wire field direction is tangent around all four quadrants")) {
  tests += `

test("wire field direction is tangent around all four quadrants", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const top = straightWireField(0, 1, 1, 1, 0.01);
  const right = straightWireField(1, 0, 1, 1, 0.01);
  const bottom = straightWireField(0, -1, 1, 1, 0.01);
  const left = straightWireField(-1, 0, 1, 1, 0.01);
  assert.ok(top.x < 0 && Math.abs(top.y) < 1e-12);
  assert.ok(right.y > 0 && Math.abs(right.x) < 1e-12);
  assert.ok(bottom.x > 0 && Math.abs(bottom.y) < 1e-12);
  assert.ok(left.y < 0 && Math.abs(left.x) < 1e-12);
});

test("solenoid axial field reverses when current direction reverses", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const forward = finiteSolenoidAxisField(0, 0.02, 1, 1000, 2);
  const reverse = finiteSolenoidAxisField(0, 0.02, 1, 1000, -2);
  assert.ok(forward > 0 && reverse < 0);
  assert.ok(Math.abs(forward + reverse) < 1e-12);
});
`;
  await writeFile(testPath, tests);
}
if (!tests.includes("wire field follows inverse-distance scaling")) {
  tests += `

test("wire field follows inverse-distance scaling outside its softened core", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const near = straightWireField(0.1, 0, 2, 1, 0.01);
  const far = straightWireField(0.2, 0, 2, 1, 0.01);
  const ratio = near.y / far.y;
  assert.ok(ratio > 1.9 && ratio < 2.1);
});

test("zero current produces a zero straight-wire field", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const field = straightWireField(0.3, -0.4, 0, 4 * Math.PI * 1e-7, 0.001);
  assert.equal(field.x, 0);
  assert.equal(field.y, 0);
});
`;
  await writeFile(testPath, tests);
}

if (!tests.includes("finite-solenoid centre field matches the closed-form expression")) {
  tests += `

test("finite-solenoid centre field matches the closed-form SI expression", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const mu0 = 4 * Math.PI * 1e-7;
  const radius = 0.02;
  const length = 0.2;
  const turnsPerMetre = 1000;
  const current = 2;
  const half = length / 2;
  const expected = mu0 * turnsPerMetre * current * half / Math.hypot(radius, half);
  const actual = finiteSolenoidAxisField(0, radius, length, turnsPerMetre, current);
  assert.ok(Math.abs(actual - expected) <= expected * 1e-12);
});

test("finite-solenoid far-axis field approaches inverse-cube decay", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const near = finiteSolenoidAxisField(2, 0.02, 0.2, 1000, 2);
  const far = finiteSolenoidAxisField(4, 0.02, 0.2, 1000, 2);
  const ratio = far / near;
  assert.ok(ratio > 0.123 && ratio < 0.126, "expected far-field ratio near 1/8, got " + ratio);
});
`;
  await writeFile(testPath, tests);
}

console.log("Added straight-wire and finite-solenoid axial teaching models with regression tests.");
