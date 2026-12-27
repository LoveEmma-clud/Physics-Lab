import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const srcDir = new URL("src/", root);
const testDir = new URL("test/", root);
await mkdir(srcDir, { recursive: true });
await mkdir(testDir, { recursive: true });

const model = `/** Ideal projectile motion without air resistance. SI units throughout.
 * Angle is measured from the horizontal; positive y is upward.
 */
export function projectileState(initialSpeedMps, angleDegrees, initialHeightMeters, gravityMps2, timeSeconds) {
  const values = [initialSpeedMps, angleDegrees, initialHeightMeters, gravityMps2, timeSeconds];
  if (!values.every(Number.isFinite) || initialSpeedMps < 0 || angleDegrees < -90 || angleDegrees > 90 ||
      initialHeightMeters < 0 || gravityMps2 <= 0 || timeSeconds < 0) {
    throw new RangeError("Invalid projectile parameters");
  }
  const angle = angleDegrees * Math.PI / 180;
  const vx = initialSpeedMps * Math.cos(angle);
  const vy = initialSpeedMps * Math.sin(angle);
  const x = vx * timeSeconds;
  const y = initialHeightMeters + vy * timeSeconds - 0.5 * gravityMps2 * timeSeconds * timeSeconds;
  if (![x, y, vx, vy].every(Number.isFinite)) throw new RangeError("Projectile state exceeds numeric range");
  return { x, y, vx, vy };
}

export function projectileSummary(initialSpeedMps, angleDegrees, initialHeightMeters = 0, gravityMps2 = 9.81) {
  const values = [initialSpeedMps, angleDegrees, initialHeightMeters, gravityMps2];
  if (!values.every(Number.isFinite) || initialSpeedMps < 0 || angleDegrees < -90 || angleDegrees > 90 ||
      initialHeightMeters < 0 || gravityMps2 <= 0) {
    throw new RangeError("Invalid projectile parameters");
  }
  const angle = angleDegrees * Math.PI / 180;
  const vx = initialSpeedMps * Math.cos(angle);
  const vy = initialSpeedMps * Math.sin(angle);
  const discriminantRoot = Math.hypot(vy, Math.sqrt(2 * gravityMps2 * initialHeightMeters));
  const flightTime = vy < 0 && initialHeightMeters > 0
    ? initialHeightMeters / (discriminantRoot / 2 - vy / 2)
    : vy / gravityMps2 + discriminantRoot / gravityMps2;
  const maxHeight = initialHeightMeters + Math.max(0, vy) ** 2 / (2 * gravityMps2);
  const range = vx * flightTime;
  if (![flightTime, maxHeight, range].every(Number.isFinite)) throw new RangeError("Projectile summary exceeds numeric range");
  return { flightTime, maxHeight, range };
}
`;
await writeFile(new URL("projectile-motion.js", srcDir), model);

const htmlPath = new URL("index.html", root);
let html = await readFile(htmlPath, "utf8");
const panel = `
<section class="panel measurement-panel" id="projectileExperimentPanel" aria-labelledby="projectileTitle">
  <div class="panel-head"><strong id="projectileTitle">平抛与斜抛运动 · 轨迹实验</strong><span class="hint">理想模型 · SI 单位</span></div>
  <div class="measurement-body">
    <p class="chart-caption">调节初速度、发射角度和初始高度，观察运动轨迹及落地时间。模型暂不考虑空气阻力和风。</p>
    <div class="controls">
      <div class="control"><div class="control-top"><label for="projectileSpeed">初速度 v₀</label><span class="value" id="projectileSpeedValue">20.0 m/s</span></div><input id="projectileSpeed" type="range" min="0" max="50" step="0.5" value="20"></div>
      <div class="control"><div class="control-top"><label for="projectileAngle">发射角 θ</label><span class="value" id="projectileAngleValue">45°</span></div><input id="projectileAngle" type="range" min="-90" max="90" step="1" value="45"></div>
      <div class="control"><div class="control-top"><label for="projectileHeight">初始高度 h₀</label><span class="value" id="projectileHeightValue">0.0 m</span></div><input id="projectileHeight" type="range" min="0" max="30" step="0.5" value="0"></div>
      <div class="control"><div class="control-top"><label for="projectileGravity">重力加速度 g</label><span class="value" id="projectileGravityValue">9.81 m/s²</span></div><input id="projectileGravity" type="range" min="1" max="20" step="0.01" value="9.81"></div>
      <canvas id="projectileCanvas" role="img" aria-label="抛体运动轨迹图，横轴为水平位移，纵轴为高度" style="display:block;width:100%;height:190px;touch-action:pan-y"></canvas>
      <div class="probe-readout" id="projectileReadout" aria-live="polite" aria-atomic="true">
        <div><span>落地时间</span><strong id="projectileFlightTime">2.88 s</strong></div>
        <div><span>水平射程</span><strong id="projectileRange">40.77 m</strong></div>
        <div><span>最大高度</span><strong id="projectileMaxHeight">10.19 m</strong></div>
      </div>
      <p class="chart-caption">适用范围：经典力学、恒定重力场、无空气阻力。若初速度为零或初始竖直向下且高度为零，飞行时间为零。</p>
    </div>
  </div>
</section>
`;
if (!html.includes('id="projectileExperimentPanel"')) {
  if (!html.includes("</main>")) throw new Error("Expected main closing tag in Android web page");
  html = html.replace("</main>", panel + "\n</main>");
}
const importLine = 'import { projectileState, projectileSummary } from "./src/projectile-motion.js";';
if (!html.includes(importLine)) {
  if (!html.includes('<script type="module">')) throw new Error("Expected module script in Android web page");
  html = html.replace('<script type="module">', '<script type="module">\n' + importLine);
}
const handler = `
const projectileInput = id => Number(document.getElementById("projectile" + id).value);
const projectileCanvas = document.getElementById("projectileCanvas");
const drawProjectile = () => {
  const speed = projectileInput("Speed");
  const angle = projectileInput("Angle");
  const height = projectileInput("Height");
  const gravity = projectileInput("Gravity");
  const summary = projectileSummary(speed, angle, height, gravity);
  document.getElementById("projectileSpeedValue").textContent = speed.toFixed(1) + " m/s";
  document.getElementById("projectileAngleValue").textContent = angle.toFixed(0) + "°";
  document.getElementById("projectileHeightValue").textContent = height.toFixed(1) + " m";
  document.getElementById("projectileGravityValue").textContent = gravity.toFixed(2) + " m/s²";
  document.getElementById("projectileFlightTime").textContent = summary.flightTime.toFixed(2) + " s";
  document.getElementById("projectileRange").textContent = summary.range.toFixed(2) + " m";
  document.getElementById("projectileMaxHeight").textContent = summary.maxHeight.toFixed(2) + " m";
  const rect = projectileCanvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const heightPx = Math.max(1, Math.round(rect.height * ratio));
  if (projectileCanvas.width !== width || projectileCanvas.height !== heightPx) {
    projectileCanvas.width = width;
    projectileCanvas.height = heightPx;
  }
  const ctx = projectileCanvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const w = rect.width, h = rect.height;
  ctx.clearRect(0, 0, w, h);
  const pad = { left: 38, right: 12, top: 12, bottom: 28 };
  const plotW = Math.max(1, w - pad.left - pad.right);
  const plotH = Math.max(1, h - pad.top - pad.bottom);
  const maxX = Math.max(summary.range, 1) * 1.08;
  const maxY = Math.max(summary.maxHeight, height, 1) * 1.12;
  const px = x => pad.left + x / maxX * plotW;
  const py = y => pad.top + plotH - y / maxY * plotH;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#9ca3af";
  ctx.beginPath(); ctx.moveTo(pad.left, pad.top); ctx.lineTo(pad.left, pad.top + plotH); ctx.lineTo(w - pad.right, pad.top + plotH); ctx.stroke();
  ctx.fillStyle = "#64748b"; ctx.font = "11px sans-serif";
  ctx.fillText("高度 (m)", 4, 12); ctx.fillText("水平位移 (m)", Math.max(pad.left, w - 92), h - 5);
  ctx.beginPath();
  const samples = 80;
  for (let i = 0; i <= samples; i++) {
    const t = summary.flightTime * i / samples;
    const state = projectileState(speed, angle, height, gravity, t);
    const x = px(state.x), y = py(Math.max(0, state.y));
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "#d977a8"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#d977a8"; ctx.beginPath(); ctx.arc(px(summary.range), py(0), 3.5, 0, Math.PI * 2); ctx.fill();
};
["Speed", "Angle", "Height", "Gravity"].forEach(key => {
  document.getElementById("projectile" + key).addEventListener("input", drawProjectile);
});
new ResizeObserver(drawProjectile).observe(projectileCanvas);
drawProjectile();
`;
if (!html.includes("const drawProjectile")) {
  const scriptEnd = html.lastIndexOf("</script>");
  if (scriptEnd < 0) throw new Error("Expected module script terminator");
  html = html.slice(0, scriptEnd) + handler + "\n" + html.slice(scriptEnd);
}
await writeFile(htmlPath, html);

const test = `import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { projectileState, projectileSummary } from "../src/projectile-motion.js";

test("projectile starts at the configured position with horizontal and vertical velocity", () => {
  const state = projectileState(10, 0, 3, 9.81, 0);
  assert.equal(state.x, 0);
  assert.equal(state.y, 3);
  assert.ok(Math.abs(state.vx - 10) < 1e-12);
  assert.ok(Math.abs(state.vy) < 1e-12);
});

test("horizontal launch from zero height has zero flight time", () => {
  const summary = projectileSummary(12, 0, 0, 9.81);
  assert.equal(summary.flightTime, 0);
  assert.equal(summary.range, 0);
});

test("45 degree launch matches the ideal same-height range formula", () => {
  const speed = 20, gravity = 9.81;
  const summary = projectileSummary(speed, 45, 0, gravity);
  const expectedRange = speed * speed / gravity;
  assert.ok(Math.abs(summary.range - expectedRange) < 1e-10);
  assert.ok(Math.abs(summary.maxHeight - speed * speed / (4 * gravity)) < 1e-10);
});

test("vertical launch has no horizontal range and reaches the expected height", () => {
  const summary = projectileSummary(10, 90, 2, 10);
  assert.ok(Math.abs(summary.range) < 1e-10);
  assert.ok(Math.abs(summary.maxHeight - 7) < 1e-10);
  assert.ok(Math.abs(summary.flightTime - (10 + Math.sqrt(140)) / 10) < 1e-10);
});

test("downward launch from positive height uses a stable positive landing time", () => {
  const summary = projectileSummary(100, -80, 30, 9.81);
  assert.ok(summary.flightTime > 0 && Number.isFinite(summary.flightTime));
  assert.ok(summary.range >= 0 && Number.isFinite(summary.range));
});

test("projectile model rejects invalid parameters and non-finite time", () => {
  assert.throws(() => projectileState(-1, 30, 0, 9.81, 1), RangeError);
  assert.throws(() => projectileState(10, 91, 0, 9.81, 1), RangeError);
  assert.throws(() => projectileSummary(10, 30, -1, 9.81), RangeError);
  assert.throws(() => projectileSummary(10, 30, 0, 0), RangeError);
  assert.throws(() => projectileState(10, 30, 0, 9.81, Infinity), RangeError);
});

test("projectile model rejects finite inputs whose derived state overflows", () => {
  assert.throws(() => projectileState(1e308, 0, 0, 9.81, 2), RangeError);
  assert.throws(() => projectileSummary(1e308, 45, 0, 9.81), RangeError);
});

test("downward landing-time calculation remains stable for a very small positive height", () => {
  const summary = projectileSummary(100, -89, 1e-8, 9.81);
  const expected = (2 * 1e-8) / (Math.hypot(100 * Math.sin(-89 * Math.PI / 180), Math.sqrt(2 * 9.81 * 1e-8)) - 100 * Math.sin(-89 * Math.PI / 180));
  assert.ok(Number.isFinite(summary.flightTime) && summary.flightTime > 0);
  assert.ok(Math.abs(summary.flightTime - expected) <= expected * 1e-12);
});

test("extreme downward launch retains a nonzero landing time without denominator overflow", () => {
  const summary = projectileSummary(1e308, -90, 1, 9.81);
  assert.ok(summary.flightTime > 0 && Number.isFinite(summary.flightTime));
  assert.ok(Math.abs(summary.flightTime / 1e-308 - 1) < 1e-12);
});

test("Android page exposes accessible live projectile controls and graph", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["projectileExperimentPanel", "projectileSpeed", "projectileAngle", "projectileHeight", "projectileGravity", "projectileCanvas", "projectileFlightTime", "projectileRange", "projectileMaxHeight"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing " + id);
  }
  assert.ok(html.includes("projectileSummary"));
  assert.ok(html.includes("drawProjectile"));
  assert.ok(html.includes('aria-live="polite"'));
});
`;
const testPath = new URL("projectile-motion.test.js", testDir);
try { await readFile(testPath, "utf8"); } catch { await writeFile(testPath, test); }
console.log("Applied projectile-motion model, live trajectory graph, and regression tests.");
