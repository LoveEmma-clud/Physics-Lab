import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const modelPath = new URL("src/magnetic-field.js", root);
const testPath = new URL("test/magnetic-field.test.js", root);
let model = await readFile(modelPath, "utf8");
const oldScale = "const scale = Math.min(1, Math.max(0.1, (width - padding * 2) / spanX), Math.max(0.1, (height - padding * 2) / spanY));";
const safeScale = "const availableWidth = Math.max(1, width - padding * 2);\n  const availableHeight = Math.max(1, height - padding * 2);\n  const scale = Math.min(1, availableWidth / spanX, availableHeight / spanY);";
if (model.includes(oldScale)) {
  model = model.replace(oldScale, safeScale);
  await writeFile(modelPath, model);
} else if (!model.includes("const availableWidth = Math.max(1, width - padding * 2);")) {
  throw new Error("Expected fitMagnetScene scale expression was not found.");
}

let tests = await readFile(testPath, "utf8");
const testName = "responsive scene fit never forces an oversized minimum scale";
if (!tests.includes(testName)) {
  tests += `

test('${testName}', () => {
  const sources = [{ x: -240, y: 0 }, { x: 240, y: 0 }];
  const probe = { x: 0, y: 180 };
  const width = 180;
  const height = 150;
  const padding = 16;
  const fit = fitMagnetScene(width, height, sources, probe, padding);
  const bounds = {
    left: Math.min(...sources.map(source => source.x - 105), probe.x),
    right: Math.max(...sources.map(source => source.x + 105), probe.x),
    top: Math.min(...sources.map(source => source.y - 105), probe.y),
    bottom: Math.max(...sources.map(source => source.y + 105), probe.y)
  };
  assert.ok((bounds.right - bounds.left) * fit.scale <= width - padding * 2 + 1e-9);
  assert.ok((bounds.bottom - bounds.top) * fit.scale <= height - padding * 2 + 1e-9);
});
`;
  await writeFile(testPath, tests);
}
console.log("Applied exact viewport-fit scaling and narrow-canvas regression coverage.");
