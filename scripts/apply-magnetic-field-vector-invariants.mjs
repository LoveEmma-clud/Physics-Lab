import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const testPath = new URL("test/magnetic-field.test.js", root);
let tests = await readFile(testPath, "utf8");

const block = `

test("straight-wire magnetic field is perpendicular to radial displacement at arbitrary points", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const samples = [[0.03, 0.04], [-0.07, 0.02], [-0.05, -0.06], [0.09, -0.01]];
  for (const [x, y] of samples) {
    const field = straightWireField(x, y, 2.5);
    const dot = x * field.x + y * field.y;
    const scale = Math.hypot(x, y) * Math.hypot(field.x, field.y);
    assert.ok(Math.abs(dot) <= scale * 1e-12 + 1e-24, "field must be tangent to the circle around the wire");
  }
});

test("straight-wire field magnitude is rotationally invariant at equal radius", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const radius = 0.08;
  const angles = [0, Math.PI / 6, Math.PI / 3, Math.PI / 2, Math.PI, Math.PI * 1.7];
  const magnitudes = angles.map(angle => {
    const field = straightWireField(radius * Math.cos(angle), radius * Math.sin(angle), 3);
    return Math.hypot(field.x, field.y);
  });
  for (const magnitude of magnitudes) {
    assert.ok(Math.abs(magnitude - magnitudes[0]) <= magnitudes[0] * 1e-12 + 1e-24);
  }
});
`;

if (!tests.includes("straight-wire magnetic field is perpendicular to radial displacement at arbitrary points")) {
  tests += block;
  await writeFile(testPath, tests);
}
console.log("Applied idempotent straight-wire vector geometry regressions.");

if (!tests.includes("finite-solenoid off-centre field preserves signed axial direction")) {
  tests += `

test("finite-solenoid off-centre field preserves signed axial direction", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const parameters = [0.13, 0.025, 0.24, 850];
  const forward = finiteSolenoidAxisField(...parameters, 1.75);
  const reverse = finiteSolenoidAxisField(...parameters, -1.75);
  assert.ok(forward > 0 && reverse < 0);
  assert.ok(Math.abs(forward + reverse) <= Math.abs(forward) * 1e-12 + 1e-18);
});
`;
  await writeFile(testPath, tests);
}

if (!tests.includes("finite-solenoid field is even in position and odd in signed current across the axis")) {
  tests += `

test("finite-solenoid field is even in position and odd in signed current across the axis", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const positions = [-0.45, -0.2, -0.08, 0, 0.08, 0.2, 0.45];
  for (const position of positions) {
    const forward = finiteSolenoidAxisField(position, 0.025, 0.24, 850, 1.75);
    const mirrored = finiteSolenoidAxisField(-position, 0.025, 0.24, 850, 1.75);
    const reversed = finiteSolenoidAxisField(position, 0.025, 0.24, 850, -1.75);
    assert.ok(Math.abs(forward - mirrored) <= Math.abs(forward) * 1e-12 + 1e-18);
    assert.ok(Math.abs(forward + reversed) <= Math.abs(forward) * 1e-12 + 1e-18);
  }
});

test("finite-solenoid axial field remains finite and decreases in the far field", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const distances = [0, 0.12, 0.24, 0.5, 1, 2, 4];
  const values = distances.map(x => finiteSolenoidAxisField(x, 0.025, 0.24, 850, 1.75));
  assert.ok(values.every(Number.isFinite));
  assert.ok(values.every(value => value > 0));
  for (let index = 1; index < values.length; index += 1) {
    assert.ok(values[index] < values[index - 1], "axial field should decrease away from the solenoid centre");
  }
});
`;
  await writeFile(testPath, tests);
}
