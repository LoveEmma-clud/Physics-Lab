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
  // The exact axis limit is zero regardless of current; avoid an unnecessary
  // intermediate overflow for very large but finite current values.
  if (currentAmpere === 0 || (x === 0 && y === 0)) return { x: 0, y: 0 };
  const radius = Math.hypot(x, y, coreRadiusMeters);
  const magnitude = (permeability / (2 * Math.PI)) * (currentAmpere / radius);
  const raw = { x: (-y / radius) * magnitude, y: (x / radius) * magnitude };
  if (![raw.x, raw.y].every(Number.isFinite)) throw new RangeError("Wire field exceeds numeric range");
  // Canonicalize signed zero so the exact conductor-axis limit is stable for UI and exports.
  return { x: raw.x === 0 ? 0 : raw.x, y: raw.y === 0 ? 0 : raw.y };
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
  assert.deepEqual(straightWireField(0, 0, Number.MAX_VALUE, 1, 1e-3), { x: 0, y: 0 });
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


if (!tests.includes("finite-solenoid axial field decreases away from its centre")) {
  tests += `

test("finite-solenoid axial field decreases away from its centre", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const centre = finiteSolenoidAxisField(0, 0.02, 0.2, 1000, 2);
  const nearEnd = finiteSolenoidAxisField(0.2, 0.02, 0.2, 1000, 2);
  const far = finiteSolenoidAxisField(1, 0.02, 0.2, 1000, 2);
  assert.ok(centre > nearEnd && nearEnd > far);
  assert.ok(far > 0);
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


const inductionModel = `
/** Average induced emf from a changing magnetic flux linkage (Faraday-Lenz law).
 * turns is dimensionless, flux values are webers per turn, deltaTime is seconds.
 * Returns volts; the negative sign encodes Lenz's law.
 */
export function inducedEmfFromFluxChange(turns, initialFluxWeber, finalFluxWeber, deltaTimeSeconds) {
  if (![turns, initialFluxWeber, finalFluxWeber, deltaTimeSeconds].every(Number.isFinite)
    || !Number.isSafeInteger(turns) || turns < 1 || !(deltaTimeSeconds > 0)) {
    throw new RangeError("Turns must be a positive integer and flux/time values must be finite with positive time");
  }
  const fluxChange = finalFluxWeber - initialFluxWeber;
  if (fluxChange === 0) return 0;
  // Opposite-sign finite flux values can overflow during subtraction even when
  // dividing by a large elapsed time would produce a representable emf.
  const fluxChangePerSecond = Number.isFinite(fluxChange)
    ? fluxChange / deltaTimeSeconds
    : ((finalFluxWeber / Math.max(Math.abs(initialFluxWeber), Math.abs(finalFluxWeber)))
      - (initialFluxWeber / Math.max(Math.abs(initialFluxWeber), Math.abs(finalFluxWeber))))
      * (Math.max(Math.abs(initialFluxWeber), Math.abs(finalFluxWeber)) / deltaTimeSeconds);
  const emf = -fluxChangePerSecond * turns;
  if (!Number.isFinite(emf)) throw new RangeError("Induced emf exceeds numeric range");
  return emf;
}
`;
if (!model.includes("export function inducedEmfFromFluxChange")) model += "\n" + inductionModel;
await writeFile(modelPath, model);
if (!html.includes('id="inductionExperimentPanel"')) {
  const inductionPanel = `
<section class="panel measurement-panel" id="inductionExperimentPanel" aria-labelledby="inductionTitle">
  <div class="panel-head"><strong id="inductionTitle">电磁感应 · 法拉第定律</strong><span class="hint">平均感应电动势</span></div>
  <div class="measurement-body">
    <p class="chart-caption">改变线圈磁通量，观察感应电动势大小与方向。负号表示楞次定律所描述的反向效应。</p>
    <div class="controls">
      <div class="control"><div class="control-top"><label for="inductionTurns">线圈匝数 N</label><span class="value" id="inductionTurnsValue">200 匝</span></div><input id="inductionTurns" type="range" min="10" max="1000" step="10" value="200"></div>
      <div class="control"><div class="control-top"><label for="inductionFluxStart">初始磁通量 Φ₁</label><span class="value" id="inductionFluxStartValue">0.010 Wb</span></div><input id="inductionFluxStart" type="range" min="-0.1" max="0.1" step="0.001" value="0.01"></div>
      <div class="control"><div class="control-top"><label for="inductionFluxEnd">最终磁通量 Φ₂</label><span class="value" id="inductionFluxEndValue">0.030 Wb</span></div><input id="inductionFluxEnd" type="range" min="-0.1" max="0.1" step="0.001" value="0.03"></div>
      <div class="control"><div class="control-top"><label for="inductionDeltaTime">变化时间 Δt</label><span class="value" id="inductionDeltaTimeValue">0.100 s</span></div><input id="inductionDeltaTime" type="range" min="0.01" max="2" step="0.01" value="0.1"></div>
      <div class="probe-readout" aria-live="polite" aria-atomic="true"><div><span>平均感应电动势 ε</span><strong id="inductionEmfValue">−40.000 V</strong></div><div><span>方向提示</span><strong id="inductionDirectionValue">抵抗磁通量增加</strong></div></div>
      <p class="chart-caption">模型假设每匝磁通量均匀；计算的是时间区间内的平均值，不包含线圈电阻、电感和负载电路响应。</p>
    </div>
  </div>
</section>`;
  if (!html.includes("</main>")) throw new Error("Induction panel insertion point missing");
  html = html.replace("</main>", inductionPanel + "\n</main>");
}
const inductionImport = 'import { inducedEmfFromFluxChange } from "./src/magnetic-field.js";';
if (!html.includes(inductionImport)) {
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptEnd < 0) throw new Error("Induction script insertion point missing");
  html = html.slice(0, scriptEnd) + inductionImport + "\n" + html.slice(scriptEnd);
}
if (!html.includes("const updateInductionReadout")) {
  const interaction = `
const updateInductionReadout = () => {
  const turns = Number(document.getElementById("inductionTurns").value);
  const initialFlux = Number(document.getElementById("inductionFluxStart").value);
  const finalFlux = Number(document.getElementById("inductionFluxEnd").value);
  const deltaTime = Number(document.getElementById("inductionDeltaTime").value);
  document.getElementById("inductionTurnsValue").textContent = turns + " 匝";
  document.getElementById("inductionFluxStartValue").textContent = initialFlux.toFixed(3) + " Wb";
  document.getElementById("inductionFluxEndValue").textContent = finalFlux.toFixed(3) + " Wb";
  document.getElementById("inductionDeltaTimeValue").textContent = deltaTime.toFixed(2) + " s";
  const emf = inducedEmfFromFluxChange(turns, initialFlux, finalFlux, deltaTime);
  document.getElementById("inductionEmfValue").textContent = (emf < 0 ? "−" : "+") + Math.abs(emf).toFixed(3) + " V";
  const direction = finalFlux === initialFlux ? "磁通量不变，无感应电动势" : (finalFlux > initialFlux ? "抵抗磁通量增加" : "抵抗磁通量减少");
  document.getElementById("inductionDirectionValue").textContent = direction;
};
["inductionTurns","inductionFluxStart","inductionFluxEnd","inductionDeltaTime"].forEach(id => {
  document.getElementById(id).addEventListener("input", updateInductionReadout);
});
updateInductionReadout();
`;
  const scriptEnd = html.lastIndexOf("</script>");
  html = html.slice(0, scriptEnd) + interaction + "\n" + html.slice(scriptEnd);
}
await writeFile(htmlPath, html);
const inductionTests = `
test("Faraday-Lenz model returns signed average induced emf", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  assert.ok(Math.abs(inducedEmfFromFluxChange(200, 0.01, 0.03, 0.1) + 40) < 1e-10);
  assert.ok(Math.abs(inducedEmfFromFluxChange(200, 0.03, 0.01, 0.1) - 40) < 1e-10);
  const unchangedFluxEmf = inducedEmfFromFluxChange(200, 0.01, 0.01, 0.1);
  assert.equal(unchangedFluxEmf, 0);
  assert.equal(Object.is(unchangedFluxEmf, -0), false);
});
test("Faraday-Lenz emf scales with turns and inverse time", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const baseline = inducedEmfFromFluxChange(100, 0, 0.02, 0.2);
  assert.equal(inducedEmfFromFluxChange(200, 0, 0.02, 0.2), baseline * 2);
  assert.equal(inducedEmfFromFluxChange(100, 0, 0.02, 0.1), baseline * 2);
});
test("Faraday-Lenz model rejects invalid turns and time", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  assert.throws(() => inducedEmfFromFluxChange(0, 0, 0.1, 1), RangeError);
  assert.throws(() => inducedEmfFromFluxChange(2.5, 0, 0.1, 1), RangeError);
  assert.throws(() => inducedEmfFromFluxChange(10, 0, 0.1, 0), RangeError);
  assert.throws(() => inducedEmfFromFluxChange(10, 0, Number.POSITIVE_INFINITY, 1), RangeError);
});
test("Android package exposes live Faraday-Lenz experiment controls", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('id="inductionExperimentPanel"'));
  assert.ok(html.includes('id="inductionTurns"'));
  assert.ok(html.includes('id="inductionFluxStart"'));
  assert.ok(html.includes('id="inductionFluxEnd"'));
  assert.ok(html.includes('id="inductionDeltaTime"'));
  assert.ok(html.includes("updateInductionReadout"));
  assert.ok(html.includes("inducedEmfFromFluxChange"));
  assert.ok(html.includes("楞次定律"));
});
`;
if (!tests.includes("Faraday-Lenz model returns signed average induced emf")) {
  tests += inductionTests;
  await writeFile(testPath, tests);
}

if (!tests.includes("Faraday-Lenz calculation avoids intermediate overflow when the final emf is finite")) {
  tests += `
test("Faraday-Lenz calculation avoids intermediate overflow when the final emf is finite", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const emf = inducedEmfFromFluxChange(10, 0, 1e308, 1e308);
  assert.equal(emf, -10);
  assert.ok(Number.isFinite(emf));
});
`;
  await writeFile(testPath, tests);
}
console.log("Added Faraday-Lenz induction calculator and regression coverage.");


if (!tests.includes("Faraday-Lenz avoids subtraction overflow when the resulting emf is finite")) {
  tests += `

test("Faraday-Lenz avoids subtraction overflow when the resulting emf is finite", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const emf = inducedEmfFromFluxChange(1, -1e308, 1e308, 1e308);
  assert.equal(emf, -2);
  assert.ok(Number.isFinite(emf));
});
`;
  await writeFile(testPath, tests);
}

if (!tests.includes("Faraday-Lenz model rejects unsafe integer turn counts")) {
  tests += `
test("Faraday-Lenz model rejects unsafe integer turn counts", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  assert.throws(() => inducedEmfFromFluxChange(Number.MAX_SAFE_INTEGER + 1, 0, 0.01, 1), RangeError);
  assert.equal(inducedEmfFromFluxChange(Number.MAX_SAFE_INTEGER, 0, 0, 1), 0);
});
`;
  await writeFile(testPath, tests);
}


if (!tests.includes("straight-wire field follows the right-hand rule and scales with current")) {
  tests += `
test("straight-wire field follows the right-hand rule and scales with current", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const forward = straightWireField(0.05, 0, 2);
  const reversed = straightWireField(0.05, 0, -2);
  const doubled = straightWireField(0.05, 0, 4);
  assert.ok(forward.y > 0, "positive current along +Z must produce +Y field at +X");
  assert.ok(reversed.y < 0, "reversing current must reverse the field direction");
  assert.ok(Math.abs(doubled.y - 2 * forward.y) <= Math.abs(forward.y) * 1e-12);
  assert.equal(forward.x, 0);
});

test("straight-wire field remains finite at the regularized conductor axis", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const onAxis = straightWireField(0, 0, 5);
  assert.ok(Number.isFinite(onAxis.x) && Number.isFinite(onAxis.y));
  assert.equal(onAxis.x, 0);
  assert.equal(onAxis.y, 0);
});
`;
  await writeFile(testPath, tests);
}

console.log("Added straight-wire and finite-solenoid axial teaching models with regression tests.");

if (!tests.includes("Faraday-Lenz emf is linear under superposition of independent flux changes")) {
  tests += `

test("Faraday-Lenz emf is linear under superposition of independent flux changes", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const turns = 240;
  const initialA = 0.004;
  const finalA = 0.017;
  const initialB = -0.006;
  const finalB = 0.002;
  const interval = 0.08;
  const separateA = inducedEmfFromFluxChange(turns, initialA, finalA, interval);
  const separateB = inducedEmfFromFluxChange(turns, initialB, finalB, interval);
  const combined = inducedEmfFromFluxChange(turns, initialA + initialB, finalA + finalB, interval);
  assert.ok(Math.abs(combined - (separateA + separateB)) <= Math.abs(combined) * 1e-12 + 1e-12);
});

test("Faraday-Lenz emf reverses sign when the total flux change is reversed", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const forward = inducedEmfFromFluxChange(180, 0.003, 0.019, 0.12);
  const reverse = inducedEmfFromFluxChange(180, 0.019, 0.003, 0.12);
  assert.ok(Math.abs(forward + reverse) <= Math.abs(forward) * 1e-12 + 1e-12);
});
`;
  await writeFile(testPath, tests);
}


if (!tests.includes("straight-wire field is tangent to circles centred on the conductor")) {
  tests += `

test("straight-wire field is tangent to circles centred on the conductor", async () => {
  const { straightWireField } = await import("../src/magnetic-field.js");
  const samples = [[0.3, 0.4], [-0.6, 0.2], [-0.25, -0.75], [0.8, -0.1]];
  for (const [x, y] of samples) {
    const field = straightWireField(x, y, 3, 4 * Math.PI * 1e-7, 1e-3);
    const radialDotField = x * field.x + y * field.y;
    const radius = Math.hypot(x, y);
    const coreRadius = 1e-3;
    const expectedMagnitude = (4 * Math.PI * 1e-7 / (2 * Math.PI)) * (3 * radius / (radius * radius + coreRadius * coreRadius));
    assert.ok(Math.abs(radialDotField) <= expectedMagnitude * radius * 1e-12);
    assert.ok(Math.abs(Math.hypot(field.x, field.y) - expectedMagnitude) <= expectedMagnitude * 1e-12);
  }
});
`;
  await writeFile(testPath, tests);
}



if (!tests.includes("finite-solenoid central field converges to the long-solenoid limit")) {
  tests += `

test("finite-solenoid central field converges to the long-solenoid limit", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  const mu0 = 4 * Math.PI * 1e-7;
  const turnsPerMetre = 1200;
  const current = 1.5;
  const longCoil = finiteSolenoidAxisField(0, 0.01, 100, turnsPerMetre, current);
  const infiniteLimit = mu0 * turnsPerMetre * current;
  assert.ok(longCoil > 0);
  assert.ok(Math.abs(longCoil - infiniteLimit) / infiniteLimit < 1e-6);
});

test("zero turns or zero current produces zero finite-solenoid field", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  assert.equal(finiteSolenoidAxisField(0, 0.02, 0.2, 0, 3), 0);
  assert.equal(finiteSolenoidAxisField(0, 0.02, 0.2, 1000, 0), 0);
});
`;
  await writeFile(testPath, tests);
}


if (!tests.includes("Faraday-Lenz preserves the sign of negative-valued flux changes")) {
  tests += `
test("Faraday-Lenz preserves the sign of negative-valued flux changes", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const increasingNegativeFlux = inducedEmfFromFluxChange(20, -0.03, -0.01, 0.1);
  const decreasingNegativeFlux = inducedEmfFromFluxChange(20, -0.01, -0.03, 0.1);
  assert.ok(Math.abs(increasingNegativeFlux + 4) < 1e-10);
  assert.ok(Math.abs(decreasingNegativeFlux - 4) < 1e-10);
});
`;
  await writeFile(testPath, tests);
}


if (!tests.includes("Faraday-Lenz preserves signed output for extreme opposite-sign flux values")) {
  tests += `
test("Faraday-Lenz preserves signed output for extreme opposite-sign flux values", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const forward = inducedEmfFromFluxChange(3, -1e308, 1e308, 1e308);
  const reverse = inducedEmfFromFluxChange(3, 1e308, -1e308, 1e308);
  assert.equal(forward, -6);
  assert.equal(reverse, 6);
  assert.ok(Number.isFinite(forward) && Number.isFinite(reverse));
});

test("Faraday-Lenz keeps zero emf canonical for equal negative flux", async () => {
  const { inducedEmfFromFluxChange } = await import("../src/magnetic-field.js");
  const emf = inducedEmfFromFluxChange(120, -1e308, -1e308, 0.5);
  assert.equal(emf, 0);
  assert.equal(Object.is(emf, -0), false);
});
`;
  await writeFile(testPath, tests);
}


if (!tests.includes("finite-solenoid rejects negative turn density and non-positive permeability")) {
  tests += `
test("finite-solenoid rejects negative turn density and non-positive permeability", async () => {
  const { finiteSolenoidAxisField } = await import("../src/magnetic-field.js");
  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 0.2, -1, 2), RangeError);
  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 0.2, 1000, 2, 0), RangeError);
  assert.throws(() => finiteSolenoidAxisField(0, 0.02, 0.2, 1000, 2, -1), RangeError);
});
`;
  await writeFile(testPath, tests);
}
