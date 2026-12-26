import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const testPath = new URL("test/magnetic-field.test.js", root);
let tests = await readFile(testPath, "utf8");

if (!tests.includes("straight-wire field is perpendicular to radial displacement in all quadrants")) {
  tests += `

test("straight-wire field is perpendicular to radial displacement in all quadrants", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  for (const [x, y] of [[0.03, 0.04], [-0.03, 0.04], [-0.03, -0.04], [0.03, -0.04], [0.2, 0.001]]) {
    const field = straightWireField(x, y, 2.5, 4 * Math.PI * 1e-7, 0.001);
    const radialDotField = x * field.x + y * field.y;
    const scale = Math.hypot(x, y) * Math.hypot(field.x, field.y);
    assert.ok(Math.abs(radialDotField) <= scale * 1e-12 + 1e-24,
      "field must be tangent to the circle at (" + x + ", " + y + ")");
  }
});

test("straight-wire field magnitude is invariant under rotation at equal radius", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const radius = 0.075;
  const samples = [[radius, 0], [0, radius], [-radius, 0], [0, -radius],
    [radius / Math.SQRT2, radius / Math.SQRT2]];
  const magnitudes = samples.map(([x, y]) => {
    const field = straightWireField(x, y, -3, 4 * Math.PI * 1e-7, 0.001);
    return Math.hypot(field.x, field.y);
  });
  for (const magnitude of magnitudes) {
    assert.ok(Math.abs(magnitude - magnitudes[0]) <= magnitudes[0] * 1e-12 + 1e-18);
  }
});
`;
  await writeFile(testPath, tests);
}
