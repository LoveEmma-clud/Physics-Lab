# Physics Lab development status

Updated: 2026-12-14 (JST)
Working branch: `main`

## Current scope

- Keep the magnetism lab readable on narrow Android screens: fit both magnets and the probe into the scene, keep measurement controls in normal document flow, and keep the field-profile graph visible while parameters change.
- The repository stores the Android test project as a ZIP and applies reproducible source patches through `scripts/apply-responsive-fixes.mjs`; the Android workflow runs the patch, unit tests, web build, and debug APK build.
- The magnetic-field visualization is a teaching model using relative values. It must not label relative outputs as measured tesla values.

## 2026-12-14 update — defensive responsive scene geometry

- Hardened `fitMagnetScene` so invalid viewport dimensions, non-finite probe coordinates, malformed source entries, and negative padding cannot propagate NaN/Infinity into the canvas transform.
- Added regression tests for invalid geometry and empty source lists.
- Existing responsive viewport tests continue to cover portrait, landscape, and narrow-screen boundaries.
- GitHub Actions run [49320805917](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49320805917) completed successfully: all 18 tests passed, the web build succeeded, and the Android debug APK was uploaded.
- This is source-level automated validation only; physical Android device checks for magnet clipping and graph visibility are still outstanding.

## Next acceptance checks

1. Confirm both magnet bodies and the probe stay visible on a narrow portrait phone.
2. Confirm the live field-profile graph remains visible and redraws while every relevant slider changes.
3. Check the straight conductor, solenoid, induction, and Lorentz-force experiments against textbook learning objectives.
4. Keep the experiment controls simple for high-school students, with advanced parameters hidden unless needed.
5. Do not claim final acceptance until real-device interaction, accessibility, and regression checks are complete.

## 2026-12-14 update — Android blank-screen regression fixed

- Root cause confirmed in the previously delivered APK: the generated `assets/index.html` had an unclosed injected `<style>` element before `<body>`, causing the browser to parse the page body as stylesheet text and render a blank screen.
- Fixed the Android patch script to preserve the closing `</style>` tag and added a regression assertion that the stylesheet closes before the document body.
- Commit: `ca7b7fc46c457a8d2bca4b8c0849c34a5b4a702f`; Android workflow [49323282622](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49323282622) completed successfully.
- New artifact `16771997858` (`Physics-Lab-Android-Test-APK`, 1,136,376 bytes) was downloaded. Its APK archive was inspected: `assets/index.html` contains `</style>` before `<body>`. APK SHA-256: `8eab70cdf4c97e7d00344c83307911773d3ec9937dd2a4f60e1e3b94663f12bd`.
- This confirms the packaging-level HTML regression is fixed; physical Android launch and interactive magnet/graph acceptance still require device testing.

## 2026-12-14 update — graph follows viewport changes

- Added a `ResizeObserver` on the magnetic field-profile chart container and an orientation-change redraw hook. The chart now recalculates its canvas backing resolution and redraws when the available panel width changes, not only when experiment sliders move.
- Existing slider handlers continue to redraw the field profile immediately as strength, magnet position/angle, probe position, and field-line settings change.
- Regression coverage is injected into the Android source package to require both resize hooks.
- Commits: `ea8f454104e5ff64f9fc4ef5b080d2954ee5eb62` (resize redraw), `c7af91a1956270af30c6e7d1cb926b88c7a5975a` (regression test). GitHub Actions run [49324310317](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49324310317) completed successfully.
- Automated validation is not a substitute for testing the graph while changing parameters on a real phone; that acceptance check remains open.

- Latest verified developer APK artifact `16772542984` was downloaded and inspected. Its packaged `assets/index.html` includes both `ResizeObserver` and `orientationchange` redraw hooks. APK SHA-256: `3702bfbd4045575afb0bbfe6d697c1fa59d18e8b6f4c5aa82203f360a99901f2`.
