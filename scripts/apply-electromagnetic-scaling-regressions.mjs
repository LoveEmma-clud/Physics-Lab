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

const continuityMarker = "finite-solenoid axial field is locally symmetric and continuous at its centre";
if (!tests.includes(continuityMarker)) {
  tests += `

test("${continuityMarker}", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const epsilon = 1e-6;
  const centre = finiteSolenoidAxisField(0, 0.02, 0.2, 1000, 2);
  const left = finiteSolenoidAxisField(-epsilon, 0.02, 0.2, 1000, 2);
  const right = finiteSolenoidAxisField(epsilon, 0.02, 0.2, 1000, 2);
  assert.ok(centre > 0);
  assert.ok(Math.abs(left - right) <= centre * 1e-12);
  assert.ok(Math.abs((left + right) / 2 - centre) <= centre * 1e-9);
});
`;
  await writeFile(testPath, tests);
}

console.log("Added idempotent SI scaling and centre-continuity regressions for magnetic-field models.");

const inductionOffsetMarker = "Faraday-Lenz emf is invariant under a constant baseline flux offset";
if (!tests.includes(inductionOffsetMarker)) {
  tests += `

test("${inductionOffsetMarker}", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const turns = 320;
  const interval = 0.25;
  const delta = 0.125;
  const zeroBased = inducedEmfFromFluxChange(turns, 0, delta, interval);
  const offset = inducedEmfFromFluxChange(turns, 1_000_000, 1_000_000 + delta, interval);
  assert.equal(offset, zeroBased);
});

test("Faraday-Lenz emf is antisymmetric for reversed flux endpoints", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const forward = inducedEmfFromFluxChange(320, 1_000_000, 1_000_000.125, 0.25);
  const reverse = inducedEmfFromFluxChange(320, 1_000_000.125, 1_000_000, 0.25);
  assert.equal(reverse, -forward);
});
`;
  await writeFile(testPath, tests);
}


const inductionScalingMarker = "Faraday-Lenz emf scales linearly with turns and inversely with elapsed time";
if (!tests.includes(inductionScalingMarker)) {
  tests += `

test("${inductionScalingMarker}", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const base = inducedEmfFromFluxChange(12, 0.002, 0.007, 0.1);
  const doubleTurns = inducedEmfFromFluxChange(24, 0.002, 0.007, 0.1);
  const doubleInterval = inducedEmfFromFluxChange(12, 0.002, 0.007, 0.2);
  assert.ok(Math.abs(base + 0.6) < 1e-12);
  assert.ok(Math.abs(doubleTurns - 2 * base) < 1e-12);
  assert.ok(Math.abs(doubleInterval - base / 2) < 1e-12);
});
`;
  await writeFile(testPath, tests);
}


const overflowSafeFluxMarker = "Faraday-Lenz emf remains finite when opposite-sign flux subtraction overflows";
if (!tests.includes(overflowSafeFluxMarker)) {
  tests += `
  
test("Faraday-Lenz emf remains finite when opposite-sign flux subtraction overflows", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const emf = inducedEmfFromFluxChange(1, -Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
  assert.equal(emf, -2);
});
`;
  await writeFile(testPath, tests);
}



const wireAxisExtremeMarker = "straight-wire exact axis remains zero for extreme finite current";
if (!tests.includes(wireAxisExtremeMarker)) {
  tests += `
  
test("straight-wire exact axis remains zero for extreme finite current", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const field = straightWireField(0, 0, Number.MAX_VALUE, 4 * Math.PI * 1e-7, 1e-3);
  assert.deepEqual(field, { x: 0, y: 0 });
});
`;
  await writeFile(testPath, tests);
}

const wireCoreMarker = "straight-wire softened core is finite, continuous, and directionally symmetric";
if (!tests.includes(wireCoreMarker)) {
  tests += `

test("${wireCoreMarker}", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const core = 0.01;
  const centre = straightWireField(0, 0, 2, 4 * Math.PI * 1e-7, core);
  const positive = straightWireField(1e-6, 0, 2, 4 * Math.PI * 1e-7, core);
  const negative = straightWireField(-1e-6, 0, 2, 4 * Math.PI * 1e-7, core);
  assert.deepEqual(centre, { x: 0, y: 0 });
  assert.ok(Number.isFinite(positive.y) && Number.isFinite(negative.y));
  assert.ok(positive.y > 0 && negative.y < 0);
  assert.ok(Math.abs(positive.y + negative.y) <= Math.abs(positive.y) * 1e-12 + 1e-24);
  assert.ok(Math.abs(positive.y) < 1e-8, "field should approach zero continuously at the softened axis");
});
`;
  await writeFile(testPath, tests);
}


const wireValidationMarker = "straight-wire model rejects non-finite inputs and non-positive physical constants";
if (!tests.includes(wireValidationMarker)) {
  tests += `

test("straight-wire model rejects non-finite inputs and non-positive physical constants", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  assert.throws(() => straightWireField(Number.NaN, 0, 1, 4 * Math.PI * 1e-7, 1e-3), RangeError);
  assert.throws(() => straightWireField(0, 0, 1, 0, 1e-3), RangeError);
  assert.throws(() => straightWireField(0, 0, 1, 4 * Math.PI * 1e-7, 0), RangeError);
  assert.throws(() => straightWireField(0, 0, Number.POSITIVE_INFINITY, 4 * Math.PI * 1e-7, 1e-3), RangeError);
});
`;
  await writeFile(testPath, tests);
}
