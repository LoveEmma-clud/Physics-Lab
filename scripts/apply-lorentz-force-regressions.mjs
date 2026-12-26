import { readFile, writeFile } from "node:fs/promises";

const testUrl = new URL("../physics-lab/test/lorentz-force.test.js", import.meta.url);
const marker = 'test("Lorentz force has exact signed components for a non-axis-aligned vector", () => {';
const source = await readFile(testUrl, "utf8");
if (!source.includes(marker)) {
  const additions = `

test("Lorentz force has exact signed components for a non-axis-aligned vector", () => {
  assert.deepEqual(
    lorentzMagneticForce(-0.5, [2, -1, 3], [4, 5, -2]),
    { x: 6.5, y: -8, z: -7 },
  );
});

test("zero charge and zero magnetic field both produce zero force", () => {
  assert.deepEqual(lorentzMagneticForce(0, [2, -1, 3], [4, 5, -2]), { x: 0, y: 0, z: 0 });
  assert.deepEqual(lorentzMagneticForce(2, [2, -1, 3], [0, 0, 0]), { x: 0, y: 0, z: 0 });
});

test("magnetic force scales linearly with velocity magnitude", () => {
  const velocity = [2, -1, 3];
  const field = [0.4, 0.2, -0.3];
  const base = lorentzMagneticForce(1.7, velocity, field);
  const scaled = lorentzMagneticForce(1.7, velocity.map(value => value * 3), field);
  for (const axis of ["x", "y", "z"]) {
    assert.ok(Math.abs(scaled[axis] - 3 * base[axis]) <= Math.max(1, Math.abs(scaled[axis])) * 1e-12);
  }
});
`;
  if (!source.includes('import assert from "node:assert/strict";') ||
      !source.includes("lorentzMagneticForce")) {
    throw new Error("Lorentz regression test template is missing required imports");
  }
  await writeFile(testUrl, source + additions);
}
console.log("Applied additional signed-component, zero-field, and velocity-scaling regressions.");
