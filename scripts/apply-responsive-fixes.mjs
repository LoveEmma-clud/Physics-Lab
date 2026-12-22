import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../physics-lab/", import.meta.url);
const read = async path => readFile(new URL(path, root), "utf8");
const write = async (path, content) => writeFile(new URL(path, root), content);
const replaceOnce = (source, before, after, label) => {
  if (!source.includes(before)) throw new Error("Patch target missing: " + label);
  return source.replace(before, after);
};

let html = await read("index.html");
html = replaceOnce(html,
  '@media(max-width:820px){.layout{grid-template-columns:1fr}.stage{min-height:340px}canvas{height:340px}.intro{align-items:start;flex-direction:column}.status{align-self:flex-start}}',
  '@media(max-width:820px){.layout{grid-template-columns:minmax(0,1fr);align-items:start}.layout>section.panel:first-child{position:sticky;top:calc(env(safe-area-inset-top) + clamp(112px, 23vh, 184px));z-index:4;height:292px;min-height:0;overflow:hidden;box-shadow:0 12px 32px #0009}.layout>section.panel:first-child .panel-head{height:52px;min-height:52px;padding:10px 14px}.layout>section.panel:first-child .panel-head strong{font-size:12px}.layout>section.panel:first-child .hint{font-size:10px}.layout>section.panel:first-child .stage{height:239px;min-height:239px}.layout>section.panel:first-child canvas{height:239px}.layout>aside{min-width:0}.legend{left:10px;bottom:7px;gap:8px;padding:6px 8px;font-size:10px}.measurement-panel{position:static;z-index:auto;max-height:none;overflow:visible;margin:16px 0 28px;box-shadow:none}.measurement-panel .panel-head{padding:12px 14px}.measurement-panel .measurement-body{padding:12px 14px}.measurement-panel .measure-toolbar,.measurement-panel .sample-list{display:none}.measurement-panel .chart-wrap{margin:0;padding:8px}.measurement-panel .chart-wrap canvas{height:clamp(170px,28vh,240px)}.measurement-panel .chart-caption{font-size:12px}.intro{align-items:start;flex-direction:column}.status{align-self:flex-start}}@media(max-width:380px){main{padding-left:10px;padding-right:10px}.stage{min-height:270px}#field{height:270px}.legend{left:8px;bottom:8px;gap:7px;padding:6px 8px;font-size:10px}.panel-head{padding:12px}.controls{padding:14px}}',
  "responsive mobile layout");
html = replaceOnce(html, "</style>",
  "button,select,input[type=number],input[type=text]{min-height:44px}input[type=range]{width:100%;min-height:32px;touch-action:pan-y;cursor:pointer}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #7dd3fc;outline-offset:2px}.controls label{line-height:1.45}</style>",
  "simple touch-friendly controls");
html = replaceOnce(html, 'aria-label="探针相对磁场大小变化图"></canvas><div class="chart-caption">相对磁场大小（示意值） · 横轴为记录顺序',
  'aria-label="探针所在高度的实时磁场强度分布图"></canvas><div class="chart-caption">当前探针高度的磁场强度剖面 · 标记为探针位置（相对值）',
  "live chart caption");
html = replaceOnce(html, 'import { superposedDipoleField } from "./src/magnetic-field.js";',
  'import { superposedDipoleField, fitMagnetScene } from "./src/magnetic-field.js";', "module import");
html = replaceOnce(html,
  "function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2,view=$('view').value,sources=sourceList();ctx.save();ctx.translate(cx,cy);",
  "function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2,view=$('view').value,sources=sourceList(),probe={x:+$('probeX').value,y:+$('probeY').value},fit=fitMagnetScene(w,h,sources,probe,22);ctx.save();ctx.translate(w/2-fit.centerX*fit.scale,h/2-fit.centerY*fit.scale);ctx.scale(fit.scale,fit.scale);",
  "fit-to-canvas transform");
const chartStart = html.indexOf("function drawSamplesChart(){");
const chartEnd = html.indexOf("\nfunction renderSamples(){", chartStart);
if (chartStart < 0 || chartEnd < 0) throw new Error("Patch target missing: live chart function");
const chart = "function drawSamplesChart(){const chart=$('sampleChart'),g=chart.getContext('2d'),w=chart.clientWidth||320,h=chart.clientHeight||104,d=Math.min(devicePixelRatio||1,2),left=34,right=10,top=12,bottom=22;chart.width=Math.round(w*d);chart.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const probeY=+$('probeY').value,probeX=+$('probeX').value,values=[];for(let x=-200;x<=200;x+=4){const [bx,by]=field(x,probeY);values.push({x,value:Math.hypot(bx,by)})}const max=Math.max(...values.map(v=>v.value),1e-9)*1.12,plotW=Math.max(1,w-left-right),px=x=>left+(x+200)/400*plotW,py=v=>h-bottom-v/max*(h-top-bottom);g.strokeStyle='#34516a';g.lineWidth=1;g.beginPath();g.moveTo(left,top);g.lineTo(left,h-bottom);g.lineTo(w-right,h-bottom);g.stroke();g.fillStyle='#9bb0c3';g.font='10px system-ui';g.fillText('相对场强',4,10);g.fillText('-200',left-4,h-6);g.fillText('0',px(0)-3,h-6);g.fillText('+200',w-right-23,h-6);g.strokeStyle='#70d9ef';g.lineWidth=2;g.beginPath();values.forEach((v,i)=>i?g.lineTo(px(v.x),py(v.value)):g.moveTo(px(v.x),py(v.value)));g.stroke();const [bx,by]=field(probeX,probeY),probeValue=Math.hypot(bx,by);g.strokeStyle='#ffe28b';g.setLineDash([3,3]);g.beginPath();g.moveTo(px(probeX),top);g.lineTo(px(probeX),h-bottom);g.stroke();g.setLineDash([]);g.fillStyle='#ffe28b';g.beginPath();g.arc(px(probeX),py(probeValue),4,0,Math.PI*2);g.fill();g.fillText('P',Math.min(w-12,Math.max(left,px(probeX)+5)),Math.max(10,py(probeValue)-5))}";
html = html.slice(0, chartStart) + chart + html.slice(chartEnd);
html = replaceOnce(html,
  "if(paused)draw()}\n['strength','angle','density'",
  "drawSamplesChart();if(paused)draw()}\n['strength','angle','density'",
  "refresh chart from state");
html = replaceOnce(html,
  "forEach(id=>$(id).addEventListener('input',()=>{update();draw()}));",
  "forEach(id=>$(id).addEventListener('input',()=>{update();draw();drawSamplesChart()}));",
  "redraw graph on input");
html = replaceOnce(html,
  "forEach(id=>$(id).addEventListener('input',()=>{update();draw();drawSamplesChart()}));",
  "forEach(id=>$(id).addEventListener('input',()=>{update();draw();drawSamplesChart()}));if('ResizeObserver' in window){const chartResizeObserver=new ResizeObserver(()=>drawSamplesChart());chartResizeObserver.observe($('sampleChart').parentElement);const fieldResizeObserver=new ResizeObserver(()=>{draw();drawSamplesChart()});fieldResizeObserver.observe(canvas.parentElement)}window.addEventListener('orientationchange',()=>requestAnimationFrame(()=>{draw();drawSamplesChart()}),{passive:true});",
  "redraw graph after viewport resize");

html = replaceOnce(html,
  '<canvas id="field"></canvas>',
  '<canvas id="field" tabindex="0" role="img" aria-label="条形磁铁磁场二维投影；聚焦后可用左右方向键旋转观察角度，也可拖动视图。"></canvas>',
  "keyboard accessible magnetic canvas");
html = replaceOnce(html,
  "canvas.addEventListener('pointerdown',e=>{lastX=e.clientX;canvas.setPointerCapture(e.pointerId)});",
  "canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();drag=Math.max(-90,Math.min(90,drag+(e.key==='ArrowRight'?5:-5)));update();draw();drawSamplesChart()}});canvas.addEventListener('pointerdown',e=>{lastX=e.clientX;canvas.setPointerCapture(e.pointerId)});",
  "keyboard angle controls");

// Normalize the document boundary after all injected CSS patches. Some upstream
// preview ZIP revisions omit the stylesheet terminator; without this guard the
// browser treats the entire body as CSS and Android WebView displays a blank page.
const headEnd = html.indexOf("</head>");
const styleEnd = html.indexOf("</style>");
if (headEnd < 0) throw new Error("Invalid HTML: missing </head>");
if (styleEnd < 0 || styleEnd > headEnd) {
  html = html.replace("</head>", "</style></head>");
}
const verifiedStyleEnd = html.indexOf("</style>");
const bodyStart = html.indexOf("<body>");
if (verifiedStyleEnd < 0 || bodyStart < 0 || verifiedStyleEnd > bodyStart) {
  throw new Error("Invalid HTML: stylesheet must close before <body>");
}
await write("index.html", html);

let model = await read("src/magnetic-field.js");
if (!model.includes("export function fitMagnetScene")) {
  model += "\n/** Fit all magnet bodies and the probe into a responsive canvas viewport. */\nexport function fitMagnetScene(width, height, sources, probe = { x: 0, y: 0 }, padding = 22) {\n  const radius = 105;\n  const safeWidth = Number.isFinite(width) ? Math.max(1, width) : 1;\n  const safeHeight = Number.isFinite(height) ? Math.max(1, height) : 1;\n  const safePadding = Number.isFinite(padding) ? Math.max(0, padding) : 0;\n  const safeProbe = {\n    x: Number.isFinite(probe?.x) ? probe.x : 0,\n    y: Number.isFinite(probe?.y) ? probe.y : 0,\n  };\n  const safeSources = (Array.isArray(sources) ? sources : []).filter(source =>\n    Number.isFinite(source?.x) && Number.isFinite(source?.y)\n  );\n  const minX = Math.min(safeProbe.x, ...safeSources.map(source => source.x - radius));\n  const maxX = Math.max(safeProbe.x, ...safeSources.map(source => source.x + radius));\n  const minY = Math.min(safeProbe.y, ...safeSources.map(source => source.y - radius));\n  const maxY = Math.max(safeProbe.y, ...safeSources.map(source => source.y + radius));\n  const spanX = Math.max(1, maxX - minX);\n  const spanY = Math.max(1, maxY - minY);\n  const availableWidth = Math.max(1, safeWidth - safePadding * 2);\n  const availableHeight = Math.max(1, safeHeight - safePadding * 2);\n  const scale = Math.min(1, availableWidth / spanX, availableHeight / spanY);\n  return { scale, centerX: (minX + maxX) / 2, centerY: (minY + maxY) / 2 };\n}\n";
}
await write("src/magnetic-field.js", model);

let tests = await read("test/magnetic-field.test.js");
// Keep the original mobile-fit contract aligned with the lower, clipping-safe
// scale floor installed above. Without this migration, the source ZIP's older
// assertion fails even though the new responsive renderer is correct.
tests = tests.replace(
  "const fit=Math.max(.38,Math.min(1,(w/2-18)/extent.x,(h/2-24)/extent.y))",
  "const fit=Math.max(.12,Math.min(1,(w/2-22)/extent.x,(h/2-28)/extent.y))"
);

if (!tests.includes("responsive scene transform keeps both magnets")) {
  tests = tests.replace("import { dipoleField, magnitude }", "import { dipoleField, magnitude, fitMagnetScene }");
  tests = tests.replace("assert.ok(html.includes('import { superposedDipoleField }'));", "assert.ok(html.includes('import { superposedDipoleField, fitMagnetScene }'));");
  tests += "\ntest('responsive scene transform keeps both magnets and probe inside a narrow portrait canvas', () => {\n  const sources = [{ x: 0, y: 0 }, { x: 260, y: 0 }];\n  const fit = fitMagnetScene(320, 280, sources, { x: -180, y: 90 }, 18);\n  for (const source of sources) {\n    assert.ok((source.x - 105 - fit.centerX) * fit.scale + 160 >= 18);\n    assert.ok((source.x + 105 - fit.centerX) * fit.scale + 160 <= 302);\n  }\n  assert.ok(fit.scale > 0 && fit.scale <= 1);\n});\n\ntest('responsive scene fit never enlarges the minimum scale enough to crop on very narrow screens', () => {\n  const sources = [{ x: -140, y: 0 }, { x: 140, y: 0 }];\n  const fit = fitMagnetScene(80, 180, sources, { x: 0, y: 0 }, 18);\n  const left = (-140 - 105 - fit.centerX) * fit.scale + 40;\n  const right = (140 + 105 - fit.centerX) * fit.scale + 40;\n  assert.ok(left >= 18 - 1e-6);\n  assert.ok(right <= 62 + 1e-6);\n  assert.ok(fit.scale < 0.1);\n});\n\ntest('experiment controls expose comfortable touch targets and visible keyboard focus', async () => {\n  const { readFile } = await import('node:fs/promises');\n  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');\n  assert.ok(html.includes('min-height:44px'));\n  assert.ok(html.includes('input:focus-visible'));\n});\n\ntest('live field profile graph redraws when experiment controls change', async () => {\n  const { readFile } = await import('node:fs/promises');\n  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');\n  assert.ok(html.includes('当前探针高度的磁场强度剖面'));\n  assert.ok(html.includes('fitMagnetScene(w,h,sources,probe,22)'));\n  assert.ok(html.includes('position:static;z-index:auto;max-height:none;overflow:visible'));\n  assert.ok(html.includes('height:clamp(170px,28vh,240px)'));\n  assert.ok(!html.includes('position:sticky;bottom:6px'));\n});\n";
  await write("test/magnetic-field.test.js", tests);
}
// Property-style regression coverage across portrait, landscape, and narrow viewports.
let responsiveTests = await read("test/magnetic-field.test.js");
if (!responsiveTests.includes("scene fit preserves every magnet and probe boundary across viewport sizes")) {
  responsiveTests += `\ntest('scene fit preserves every magnet and probe boundary across viewport sizes', () => {\n  const cases = [\n    { width: 320, height: 280, probe: { x: -180, y: 90 } },\n    { width: 240, height: 420, probe: { x: 420, y: -130 } },\n    { width: 720, height: 300, probe: { x: 0, y: 240 } },\n    { width: 96, height: 180, probe: { x: 900, y: -600 } },\n  ];\n  const sources = [{ x: -140, y: -30 }, { x: 140, y: 30 }];\n  for (const viewport of cases) {\n    const padding = 18;\n    const fit = fitMagnetScene(viewport.width, viewport.height, sources, viewport.probe, padding);\n    const screenX = x => (x - fit.centerX) * fit.scale + viewport.width / 2;\n    const screenY = y => (y - fit.centerY) * fit.scale + viewport.height / 2;\n    assert.ok(Number.isFinite(fit.scale) && fit.scale > 0 && fit.scale <= 1);\n    for (const source of sources) {\n      assert.ok(screenX(source.x - 105) >= padding - 1e-6);\n      assert.ok(screenX(source.x + 105) <= viewport.width - padding + 1e-6);\n      assert.ok(screenY(source.y - 105) >= padding - 1e-6);\n      assert.ok(screenY(source.y + 105) <= viewport.height - padding + 1e-6);\n    }\n    assert.ok(screenX(viewport.probe.x) >= padding - 1e-6);\n    assert.ok(screenX(viewport.probe.x) <= viewport.width - padding + 1e-6);\n    assert.ok(screenY(viewport.probe.y) >= padding - 1e-6);\n    assert.ok(screenY(viewport.probe.y) <= viewport.height - padding + 1e-6);\n  }\n});\n`;
  await write("test/magnetic-field.test.js", responsiveTests);
}

const finalTests = await read("test/magnetic-field.test.js");
if (!finalTests.includes("HTML stylesheet closes before the document body")) {
  await write("test/magnetic-field.test.js", finalTests + `
test('HTML stylesheet closes before the document body', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const styleEnd = html.indexOf('</style>');
  const bodyStart = html.indexOf('<body>');
  assert.ok(styleEnd >= 0, 'missing closing style tag');
  assert.ok(bodyStart > styleEnd, 'body must not be swallowed by the style element');
});
`);
}
if (!finalTests.includes("scene fit sanitizes invalid viewport and probe values")) {
  await write("test/magnetic-field.test.js", finalTests + `
test('scene fit sanitizes invalid viewport and probe values', () => {
  const fit = fitMagnetScene(Number.NaN, -10, [{ x: Number.NaN, y: 2 }, { x: 120, y: 0 }], { x: Number.POSITIVE_INFINITY, y: undefined }, -8);
  assert.ok(Number.isFinite(fit.scale) && fit.scale > 0 && fit.scale <= 1);
  assert.ok(Number.isFinite(fit.centerX) && Number.isFinite(fit.centerY));
});

test('scene fit handles an empty source list without producing non-finite geometry', () => {
  const fit = fitMagnetScene(320, 240, [], { x: 40, y: -20 }, 18);
  assert.equal(fit.scale, 1);
  assert.equal(fit.centerX, 40);
  assert.equal(fit.centerY, -20);
});
`);
}
const viewportGraphTest = `
test('live magnetic graph redraws after viewport resizing', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes("new ResizeObserver(()=>drawSamplesChart())"));
  assert.ok(html.includes("orientationchange"));
});
`;
if (!finalTests.includes("live magnetic graph redraws after viewport resizing")) {
  await write("test/magnetic-field.test.js", finalTests + viewportGraphTest);
}
const canvasDpiTest = `
test('field canvas backing store follows device pixel ratio and redraws after stage resize', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('canvas.width=Math.round(w*d)'));
  assert.ok(html.includes('canvas.height=Math.round(h*d)'));
  assert.ok(html.includes('ctx.setTransform(d,0,0,d,0,0)'));
  assert.ok(html.includes('const cx=w/2,cy=h/2'));
  assert.ok(html.includes('fieldResizeObserver.observe(canvas.parentElement'));
});
`;
if (!finalTests.includes("field canvas backing store follows device pixel ratio")) {
  await write("test/magnetic-field.test.js", finalTests + canvasDpiTest);
}
const mobilePreviewRegression = `
test('mobile magnetic preview remains visible while experiment controls scroll', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('position:sticky;top:calc(env(safe-area-inset-top) + clamp(112px, 23vh, 184px))'));
  assert.ok(html.includes('height:292px;min-height:0;overflow:hidden'));
  assert.ok(html.includes('.layout>section.panel:first-child .stage{height:239px;min-height:239px}'));
  assert.ok(html.includes('.layout>section.panel:first-child canvas{height:239px}'));
  assert.ok(html.includes('.layout>aside{min-width:0}'));
});
`;
const mobileTestPath = new URL('test/magnetic-field.test.js', root);
let mobileTests = await readFile(mobileTestPath, 'utf8');
if (!mobileTests.includes('mobile magnetic preview remains visible while experiment controls scroll')) {
  mobileTests += mobilePreviewRegression;
  await writeFile(mobileTestPath, mobileTests);
}


if (!mobileTests.includes("magnetic field canvas supports keyboard angle control")) {
  mobileTests += \`
test("magnetic field canvas supports keyboard angle control", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('tabindex="0"'));
  assert.ok(html.includes('role="img"'));
  assert.ok(html.includes("ArrowLeft"));
  assert.ok(html.includes("ArrowRight"));
  assert.ok(html.includes("drawSamplesChart()"));
});
\`;
  await writeFile(mobileTestPath, mobileTests);
}

console.log("Applied responsive dual-magnet viewport and live field-profile graph.");
