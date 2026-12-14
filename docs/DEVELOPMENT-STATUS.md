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
