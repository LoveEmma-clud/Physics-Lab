import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const srcDir = new URL("src/", root);
const testDir = new URL("test/", root);
await mkdir(srcDir, { recursive: true });
await mkdir(testDir, { recursive: true });

const model = `/** Classical magnetic Lorentz force for a point charge in a uniform field.
 * SI units: q in C, velocity in m/s, magnetic flux density in T, force in N.
 * This returns only q(v × B); electric-field force and relativistic effects are omitted.
 */
export function lorentzMagneticForce(chargeC, velocityMps, magneticFieldT) {
  if (!Number.isFinite(chargeC) || !Array.isArray(velocityMps) || !Array.isArray(magneticFieldT) ||
      velocityMps.length !== 3 || magneticFieldT.length !== 3 ||
      !velocityMps.every(Number.isFinite) || !magneticFieldT.every(Number.isFinite)) {
    throw new TypeError("charge and three-dimensional velocity/field components must be finite");
  }
  const [vx, vy, vz] = velocityMps;
  const [bx, by, bz] = magneticFieldT;
  const cleanZero = value => Object.is(value, -0) ? 0 : value;
  const force = {
    x: cleanZero(chargeC * (vy * bz - vz * by)),
    y: cleanZero(chargeC * (vz * bx - vx * bz)),
    z: cleanZero(chargeC * (vx * by - vy * bx)),
  };
  if (!Object.values(force).every(Number.isFinite)) throw new RangeError("Lorentz force exceeds finite numeric range");
  return force;
}

export function vectorMagnitude3(vector) {
  if (!vector || ![vector.x, vector.y, vector.z].every(Number.isFinite)) {
    throw new TypeError("force vector must contain finite x, y and z components");
  }
  const magnitude = Math.hypot(vector.x, vector.y, vector.z);
  if (!Number.isFinite(magnitude)) throw new RangeError("Vector magnitude exceeds finite numeric range");
  return magnitude;
}
`;
await writeFile(new URL("lorentz-force.js", srcDir), model);

const htmlPath = new URL("index.html", root);
let html = await readFile(htmlPath, "utf8");
const panel = `
<section class="panel measurement-panel" id="lorentzExperimentPanel" aria-labelledby="lorentzTitle">
  <div class="panel-head"><strong id="lorentzTitle">洛伦兹力 · 带电粒子在磁场中受力</strong><span class="hint">三维矢量 · SI 模型</span></div>
  <div class="measurement-body">
    <p class="chart-caption">调节电荷、速度与磁场的三个分量，观察磁场力 F = q(v × B)。正负电荷的受力方向相反。</p>
    <div class="controls">
      <div class="control"><div class="control-top"><label for="lorentzCharge">电荷 q</label><span class="value" id="lorentzChargeValue">+1.0 nC</span></div><input id="lorentzCharge" type="range" min="-5" max="5" step="0.1" value="1"></div>
      <div class="control"><div class="control-top"><label for="lorentzVx">速度 vₓ</label><span class="value" id="lorentzVxValue">1.0 × 10⁶ m/s</span></div><input id="lorentzVx" type="range" min="-5" max="5" step="0.1" value="1"></div>
      <div class="control"><div class="control-top"><label for="lorentzVy">速度 vᵧ</label><span class="value" id="lorentzVyValue">0.0 × 10⁶ m/s</span></div><input id="lorentzVy" type="range" min="-5" max="5" step="0.1" value="0"></div>
      <div class="control"><div class="control-top"><label for="lorentzVz">速度 v_z</label><span class="value" id="lorentzVzValue">0.0 × 10⁶ m/s</span></div><input id="lorentzVz" type="range" min="-5" max="5" step="0.1" value="0"></div>
      <div class="control"><div class="control-top"><label for="lorentzBx">磁场 Bₓ</label><span class="value" id="lorentzBxValue">0.0 mT</span></div><input id="lorentzBx" type="range" min="-200" max="200" step="5" value="0"></div>
      <div class="control"><div class="control-top"><label for="lorentzBy">磁场 Bᵧ</label><span class="value" id="lorentzByValue">0.0 mT</span></div><input id="lorentzBy" type="range" min="-200" max="200" step="5" value="0"></div>
      <div class="control"><div class="control-top"><label for="lorentzBz">磁场 B_z</label><span class="value" id="lorentzBzValue">50.0 mT</span></div><input id="lorentzBz" type="range" min="-200" max="200" step="5" value="50"></div>
      <div class="probe-readout" id="lorentzReadout" aria-live="polite" aria-atomic="true">
        <div><span>磁场力大小</span><strong id="lorentzMagnitude">50.000 μN</strong></div>
        <div><span>受力分量 (Fₓ, Fᵧ, F_z)</span><strong id="lorentzVector">(0, −50, 0) μN</strong></div>
      </div>
      <p class="chart-caption">仅计算磁场力，不包含电场力、辐射、相对论效应或粒子轨迹积分；均匀磁场与经典低速近似。</p>
    </div>
  </div>
</section>
`;
if (!html.includes('id="lorentzExperimentPanel"')) {
  if (!html.includes("</main>")) throw new Error("Expected main closing tag in Android web page");
  html = html.replace("</main>", panel + "\n</main>");
}
const importLine = 'import { lorentzMagneticForce, vectorMagnitude3 } from "./src/lorentz-force.js";';
if (!html.includes(importLine)) {
  if (!html.includes('<script type="module">')) throw new Error("Expected module script in Android web page");
  html = html.replace('<script type="module">', '<script type="module">\n' + importLine);
}
const handler = `
const lorentzValue = id => Number(document.getElementById("lorentz" + id).value);
const updateLorentzReadout = () => {
  const charge = lorentzValue("Charge") * 1e-9;
  const velocity = ["Vx", "Vy", "Vz"].map(axis => lorentzValue(axis) * 1e6);
  const magneticField = ["Bx", "By", "Bz"].map(axis => lorentzValue(axis) * 1e-3);
  const force = lorentzMagneticForce(charge, velocity, magneticField);
  const magnitude = vectorMagnitude3(force) * 1e6;
  document.getElementById("lorentzChargeValue").textContent = (lorentzValue("Charge") > 0 ? "+" : "") + lorentzValue("Charge").toFixed(1) + " nC";
  ["Vx", "Vy", "Vz"].forEach(axis => document.getElementById("lorentz" + axis + "Value").textContent = lorentzValue(axis).toFixed(1) + " × 10⁶ m/s");
  ["Bx", "By", "Bz"].forEach(axis => document.getElementById("lorentz" + axis + "Value").textContent = lorentzValue(axis).toFixed(1) + " mT");
  document.getElementById("lorentzMagnitude").textContent = magnitude.toFixed(3) + " μN";
  document.getElementById("lorentzVector").textContent = "(" + (force.x * 1e6).toFixed(3) + ", " + (force.y * 1e6).toFixed(3) + ", " + (force.z * 1e6).toFixed(3) + ") μN";
};
["Charge", "Vx", "Vy", "Vz", "Bx", "By", "Bz"].forEach(axis => {
  document.getElementById("lorentz" + axis).addEventListener("input", updateLorentzReadout);
});
updateLorentzReadout();
`;
if (!html.includes("const updateLorentzReadout")) {
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptEnd < 0) throw new Error("Expected module script terminator");
  html = html.slice(0, scriptEnd) + handler + "\n" + html.slice(scriptEnd);
}
await writeFile(htmlPath, html);

const test = `import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { lorentzMagneticForce, vectorMagnitude3 } from "../src/lorentz-force.js";

test("Lorentz force follows the right-hand cross-product direction", () => {
  assert.deepEqual(lorentzMagneticForce(2, [3, 0, 0], [0, 0, 4]), { x: 0, y: -24, z: 0 });
});

test("charge and velocity reversal reverse the Lorentz force", () => {
  const base = lorentzMagneticForce(1, [2, -1, 3], [0.2, 0.4, -0.5]);
  const reverse = lorentzMagneticForce(-1, [2, -1, 3], [0.2, 0.4, -0.5]);
  for (const axis of ["x", "y", "z"]) assert.equal(reverse[axis], -base[axis]);
});

test("zero and parallel vectors produce a zero magnetic force", () => {
  assert.deepEqual(lorentzMagneticForce(1, [0, 0, 0], [1, 2, 3]), { x: 0, y: 0, z: 0 });
  assert.deepEqual(lorentzMagneticForce(1, [1, 2, 3], [2, 4, 6]), { x: 0, y: 0, z: 0 });
});

test("force magnitude matches |q|vB for perpendicular vectors", () => {
  const force = lorentzMagneticForce(1.6e-19, [2.5e6, 0, 0], [0, 0.04, 0]);
  assert.ok(Math.abs(vectorMagnitude3(force) - 1.6e-14) < 1e-26);
});

test("magnetic Lorentz force is perpendicular to both velocity and field", () => {
  const velocity = [2, -3, 4];
  const magneticField = [0.2, 0.5, -0.1];
  const force = lorentzMagneticForce(1.25, velocity, magneticField);
  const dotVelocity = force.x * velocity[0] + force.y * velocity[1] + force.z * velocity[2];
  const dotField = force.x * magneticField[0] + force.y * magneticField[1] + force.z * magneticField[2];
  assert.ok(Math.abs(dotVelocity) < 1e-12, "magnetic force must be perpendicular to velocity");
  assert.ok(Math.abs(dotField) < 1e-12, "magnetic force must be perpendicular to magnetic field");
});

test("invalid inputs and overflow fail explicitly", () => {
  assert.throws(() => lorentzMagneticForce(1, [1, 2], [1, 2, 3]), TypeError);
  assert.throws(() => lorentzMagneticForce(Infinity, [1, 2, 3], [1, 2, 3]), TypeError);
  assert.throws(() => lorentzMagneticForce(Number.MAX_VALUE, [1e100, 1e100, 1e100], [1e100, -1e100, 1e100]), RangeError);
});

test("vector magnitude rejects an unrepresentable finite-component norm", () => {
  assert.throws(() => vectorMagnitude3({ x: Number.MAX_VALUE, y: Number.MAX_VALUE, z: 0 }), RangeError);
});

test("Android page wires the Lorentz calculator to labelled controls and live readouts", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["lorentzExperimentPanel", "lorentzCharge", "lorentzVx", "lorentzVy", "lorentzVz", "lorentzBx", "lorentzBy", "lorentzBz", "lorentzMagnitude", "lorentzVector"]) {
    assert.ok(html.includes('id="' + id + '"'), 'missing ' + id);
  }
  assert.ok(html.includes("updateLorentzReadout"));
  assert.ok(html.includes("不包含电场力"));
  assert.ok(html.includes('aria-live="polite"'));
});

test("magnetic-field reversal reverses every Lorentz-force component", () => {
  const velocity = [1.5, -2, 0.75];
  const field = [0.2, 0.1, -0.4];
  const forward = lorentzMagneticForce(2.5, velocity, field);
  const reversed = lorentzMagneticForce(2.5, velocity, field.map(value => -value));
  for (const axis of ["x", "y", "z"]) assert.equal(reversed[axis], -forward[axis]);
});

test("Lorentz-force magnitude scales linearly with charge and magnetic-field strength", () => {
  const velocity = [3, -1, 2];
  const field = [0.25, 0.5, -0.75];
  const base = vectorMagnitude3(lorentzMagneticForce(2, velocity, field));
  const doubledCharge = vectorMagnitude3(lorentzMagneticForce(4, velocity, field));
  const doubledField = vectorMagnitude3(lorentzMagneticForce(2, velocity, field.map(value => 2 * value)));
  assert.ok(Math.abs(doubledCharge - 2 * base) <= Math.max(1, base) * 1e-12);
  assert.ok(Math.abs(doubledField - 2 * base) <= Math.max(1, base) * 1e-12);
});
`;
const testPath = new URL("lorentz-force.test.js", testDir);
try {
  await readFile(testPath, "utf8");
} catch {
  await writeFile(testPath, test);
}
console.log("Applied Lorentz-force calculator, SI labels, and regression tests.");
