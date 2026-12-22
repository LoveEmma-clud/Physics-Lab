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
tests = tests.replace("assert.ok(html.includes('import { superposedDipoleField, fitMagnetScene }'));", "assert.ok(html.includes('import { superposedDipoleField, fitMagnetScene, straightWireField, finiteSolenoidAxisField }'));");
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


const htmlPath = new URL("index.html", root);
let html = await readFile(htmlPath, "utf8");
if (!html.includes('id="electromagnetismPanel"')) {
  const panel = `
<section class="panel measurement-panel" id="electromagnetismPanel" aria-labelledby="electromagnetismTitle">
  <div class="panel-head"><strong id="electromagnetismTitle">电流产生的磁场 · SI 实验</strong><span class="hint">理想模型 · 可调参数</span></div>
  <div class="measurement-body">
    <div class="experiments"><button class="exp active" id="emWireMode" type="button" aria-pressed="true">无限长直导线</button><button class="exp" id="emSolenoidMode" type="button" aria-pressed="false">有限长螺线管轴线</button></div>
    <div class="controls" style="margin-top:12px">
      <div class="control"><div class="control-top"><label for="emCurrent">电流 I</label><span class="value" id="emCurrentValue">2.0 A</span></div><input id="emCurrent" type="range" min="-10" max="10" step="0.5" value="2"></div>
      <div id="emWireInputs">
        <div class="control"><div class="control-top"><label for="emWireX">探针 x</label><span class="value" id="emWireXValue">0.050 m</span></div><input id="emWireX" type="range" min="-0.2" max="0.2" step="0.005" value="0.05"></div>
        <div class="control"><div class="control-top"><label for="emWireY">探针 y</label><span class="value" id="emWireYValue">0.000 m</span></div><input id="emWireY" type="range" min="-0.2" max="0.2" step="0.005" value="0"></div>
      </div>
      <div id="emSolenoidInputs" hidden>
        <div class="control"><div class="control-top"><label for="emTurns">匝密度 n</label><span class="value" id="emTurnsValue">800 匝/m</span></div><input id="emTurns" type="range" min="100" max="2000" step="50" value="800"></div>
        <div class="control"><div class="control-top"><label for="emLength">线圈长度 L</label><span class="value" id="emLengthValue">0.200 m</span></div><input id="emLength" type="range" min="0.05" max="0.6" step="0.01" value="0.2"></div>
        <div class="control"><div class="control-top"><label for="emRadius">线圈半径 R</label><span class="value" id="emRadiusValue">0.025 m</span></div><input id="emRadius" type="range" min="0.005" max="0.08" step="0.005" value="0.025"></div>
        <div class="control"><div class="control-top"><label for="emZ">轴线上位置 z</label><span class="value" id="emZValue">0.000 m</span></div><input id="emZ" type="range" min="-0.5" max="0.5" step="0.01" value="0"></div>
      </div>
      <div class="probe-readout" id="emReadout" aria-live="polite" aria-atomic="true"><div><span>磁感应强度</span><strong id="emFieldValue">—</strong></div><div><span>方向</span><strong id="emDirectionValue">—</strong></div></div>
      <p class="chart-caption" id="emModelNote">无限长直导线横截面模型；正电流沿 +Z，方向按右手定则。</p>
    </div>
  </div>
</section>`;
  if (!html.includes("</main>")) throw new Error("Patch target missing: main closing tag");
  html = html.replace("</main>", panel + "\n</main>");
}
const oldImport = 'import { superposedDipoleField, fitMagnetScene } from "./src/magnetic-field.js";';
const newImport = 'import { superposedDipoleField, fitMagnetScene, straightWireField, finiteSolenoidAxisField } from "./src/magnetic-field.js";';
if (html.includes(oldImport)) html = html.replace(oldImport, newImport);
else if (!html.includes("straightWireField, finiteSolenoidAxisField")) throw new Error("Patch target missing: electromagnetic model import");
if (!html.includes("const emPanel = document.getElementById")) {
  const interaction = `
const emPanel = document.getElementById("electromagnetismPanel");
if (emPanel) {
  const em = id => document.getElementById(id);
  let emMode = "wire";
  const setEmMode = mode => {
    emMode = mode;
    em("emWireMode").classList.toggle("active", mode === "wire");
    em("emSolenoidMode").classList.toggle("active", mode === "solenoid");
    em("emWireMode").setAttribute("aria-pressed", String(mode === "wire"));
    em("emSolenoidMode").setAttribute("aria-pressed", String(mode === "solenoid"));
    em("emWireInputs").hidden = mode !== "wire";
    em("emSolenoidInputs").hidden = mode !== "solenoid";
    updateEmReadout();
  };
  const updateEmReadout = () => {
    const current = Number(em("emCurrent").value);
    em("emCurrentValue").textContent = current.toFixed(1) + " A";
    let field, direction;
    if (emMode === "wire") {
      const x = Number(em("emWireX").value), y = Number(em("emWireY").value);
      const vector = straightWireField(x, y, current);
      const magnitude = Math.hypot(vector.x, vector.y);
      field = magnitude;
      direction = current === 0 || magnitude === 0 ? "无电流 / 方向未定义" : Math.atan2(vector.y, vector.x) * 180 / Math.PI;
      em("emWireXValue").textContent = x.toFixed(3) + " m";
      em("emWireYValue").textContent = y.toFixed(3) + " m";
      em("emModelNote").textContent = "无限长直导线横截面近似；核心半径用于数值正则化。忽略有限长度与周围材料磁性。";
    } else {
      const n = Number(em("emTurns").value), length = Number(em("emLength").value);
      const radius = Number(em("emRadius").value), z = Number(em("emZ").value);
      field = Math.abs(finiteSolenoidAxisField(z, radius, length, n, current));
      direction = current === 0 ? "无电流 / 方向未定义" : (current > 0 ? "+Z 轴" : "−Z 轴");
      em("emTurnsValue").textContent = n + " 匝/m";
      em("emLengthValue").textContent = length.toFixed(3) + " m";
      em("emRadiusValue").textContent = radius.toFixed(3) + " m";
      em("emZValue").textContent = z.toFixed(3) + " m";
      em("emModelNote").textContent = "有限长、薄壁、空气芯螺线管轴线解析近似；不计算径向分量、绕组离散结构或铁芯饱和。";
    }
    if (!Number.isFinite(field)) {
      em("emFieldValue").textContent = "超出数值范围";
      em("emDirectionValue").textContent = "请调整参数";
      return;
    }
    em("emFieldValue").textContent = (field * 1000).toFixed(5) + " mT";
    em("emDirectionValue").textContent = typeof direction === "number" ? direction.toFixed(1) + "°" : direction;
  };
  em("emWireMode").addEventListener("click", () => setEmMode("wire"));
  em("emSolenoidMode").addEventListener("click", () => setEmMode("solenoid"));
  ["emCurrent","emWireX","emWireY","emTurns","emLength","emRadius","emZ"].forEach(id => em(id).addEventListener("input", updateEmReadout));
  updateEmReadout();
}`;
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptEnd < 0) throw new Error("Patch target missing: module script terminator");
  html = html.slice(0, scriptEnd) + interaction + "\n" + html.slice(scriptEnd);
}
await writeFile(htmlPath, html);


if (!tests.includes("Android experiment UI exposes interactive wire and solenoid controls")) {
  tests += `

test("Android experiment UI exposes interactive wire and solenoid controls", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('id="electromagnetismPanel"'));
  assert.ok(html.includes('id="emWireMode"'));
  assert.ok(html.includes('id="emSolenoidMode"'));
  assert.ok(html.includes('id="emCurrent"'));
  assert.ok(html.includes('id="emFieldValue"'));
  assert.ok(html.includes("straightWireField, finiteSolenoidAxisField"));
  assert.ok(html.includes("updateEmReadout"));
});

test("Android electromagnetic readouts document the limits of both ideal models", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes("忽略有限长度与周围材料磁性"));
  assert.ok(html.includes("不计算径向分量、绕组离散结构或铁芯饱和"));
  assert.ok(html.includes('aria-live="polite"'));
});
`;
  await writeFile(testPath, tests);
}

if (!tests.includes("finite-solenoid field scales linearly with current and turn density")) {
  tests += `
test("finite-solenoid field scales linearly with current and turn density", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const baseline = finiteSolenoidAxisField(0.03, 0.02, 0.2, 800, 1.5);
  const doubledCurrent = finiteSolenoidAxisField(0.03, 0.02, 0.2, 800, 3);
  const doubledTurns = finiteSolenoidAxisField(0.03, 0.02, 0.2, 1600, 1.5);
  const zeroCurrent = finiteSolenoidAxisField(0.03, 0.02, 0.2, 800, 0);
  assert.ok(Math.abs(doubledCurrent - 2 * baseline) <= Math.abs(baseline) * 1e-12);
  assert.ok(Math.abs(doubledTurns - 2 * baseline) <= Math.abs(baseline) * 1e-12);
  assert.equal(zeroCurrent, 0);
});
`;
  await writeFile(testPath, tests);
}

console.log("Added straight-wire and finite-solenoid axial teaching models with regression tests.");
