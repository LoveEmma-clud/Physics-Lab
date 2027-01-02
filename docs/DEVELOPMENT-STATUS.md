## 2027-01-02 — finite-solenoid invalid-parameter regression and Android build verified

- Added generated regression coverage requiring the finite-solenoid axial teaching model to reject negative turn density and zero/negative permeability with `RangeError`.
- Code/test-generator commit: `d52052bc430354da70059190b3e876d8e48c165b` on `feature/electromagnetism-model-build-fix`.
- GitHub Actions Android workflow [#105](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53259167626) completed successfully: generated source patches, Node test/Web build, Gradle `assembleDebug`, and APK artifact upload all passed.
- Android test APK artifact [18450091887](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53259167626/artifacts/18450091887), 1,142,548 bytes; digest `sha256:462e33dbf4409bec24aeb66b73dc93d043ea7267ac9b39469afc8cf3ae95e256`.
- Automated validation and packaging only; no physical-device installation or interaction test was performed. The wire remains an ideal infinitely long 2D cross-section model with softened core; the solenoid remains an axial-only finite-solenoid model, not a full 3D/FEM solver.

## 2027-01-02 — straight-wire input validation regression verified

- Extended `scripts/apply-electromagnetic-scaling-regressions.mjs` with a generated regression covering invalid straight-wire model inputs: non-finite coordinates/current, non-positive permeability, and non-positive softened-core radius must raise `RangeError`.
- Test-generator commit: `964477b38501b77dec5c02b10951ef78f98148e5` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#104](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53214831739) completed successfully on 2027-01-02. The generated project patch, Node test/Web build step, Gradle `assembleDebug`, and APK artifact upload all passed.
- Android test APK artifact [18430893830](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53214831739/artifacts/18430893830), 1,142,549 bytes; digest `sha256:486ac91585477a5af7b9a9acd12e0f7a0efec18115cff52b7a7f8aa9651994db`.
- This is automated model regression/build/package validation only; no physical-device installation or interaction test was performed. The straight-wire model remains an ideal infinitely long wire in a 2D cross-section with a softened core; the finite-solenoid model remains axial-only, not a full 3D/FEM solver.
- No production deployment, database migration, secret change, or paid service was involved.

## 2027-01-01 — softened straight-wire axis continuity regression verified

- Extended `scripts/apply-electromagnetic-scaling-regressions.mjs` with an idempotent generated regression covering the softened conductor-axis limit: the field is finite and canonical zero at the centre, changes sign symmetrically across the axis, and approaches zero continuously near the softened core.
- Test-generator commit: `acf968333a5fab94fbc68269442e7e0aa687fe7d` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#100](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53103226546) completed successfully on 2027-01-01: generated patch application, Node test suite, Web build, Gradle debug APK build, and artifact upload all passed.
- Android test APK artifact [18387297047](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53103226546/artifacts/18387297047), 1,142,463 bytes; digest `sha256:7923a2fdaa26bcc8fa7398b2f19f3311d67d338e68bc6df4e76020168b724287`.
- Automated model regression/build/package validation only; no physical-device installation or interaction test was performed. The straight-wire model remains an ideal infinitely long wire in a 2D cross-section with a softened core; the solenoid model remains axial-only, not a full 3D/FEM solver.
- No production deployment, database migration, secret change, or paid service was involved.

## 2027-01-01 — overflow-safe Faraday-Lenz extreme-flux regression verified

- Added an idempotent generated regression in `scripts/apply-electromagnetic-scaling-regressions.mjs` for opposite-sign finite flux endpoints whose direct subtraction overflows: `inducedEmfFromFluxChange(1, -Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE)` must remain finite and return `-2 V`.
- Test-generator commit: `adad8af8a221f49783afb9e63408c9d72a7d2ad6` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#99](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53053903424) completed successfully on 2026-12-31: generated patch application, `npm test`, Web `npm run build`, Gradle `assembleDebug`, and artifact upload all passed.
- Android test APK artifact [18366221883](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/53053903424/artifacts/18366221883), 1,142,462 bytes; digest `sha256:55b087c5ed246c812bef1e283b999610b6468efdc0033e4f946ce6ed3fddfab4`.
- This verifies automated mathematical regression and build/package only; no physical-device installation or interaction test was performed. The Faraday-Lenz and magnetic-field modules remain idealized teaching models with the documented limits, not full 3D/FEM simulation.
- No production deployment, database migration, secret change, or paid service was involved.

## 2026-12-31 follow-up — Faraday-Lenz scaling CI and APK confirmed

- Android workflow [#98](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52951747660) completed successfully on code/test-generator commit `4bd172b76f43a1151080e63a9a432270b28bc05f`.
- Confirmed workflow steps completed successfully: project patch application, Node test suite, Web build, Gradle `assembleDebug`, and artifact upload.
- Android test APK artifact [18323164546](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52951747660/artifacts/18323164546), 1,142,458 bytes; archive digest `sha256:2e158e92db5d5ba46ba8639589671a546814bbb458a5dece2225362e99eecd0d`.
- Automated mathematical regression/build/package validation only; no physical-device installation or interaction test was performed. The magnetic and induction experiments remain idealized teaching models with documented limits.

## 2026-12-31 — add Faraday-Lenz turns/time scaling regression

- Extended `scripts/apply-electromagnetic-scaling-regressions.mjs` with an idempotent generated test for the SI Faraday-Lenz relationship: doubling turn count doubles induced emf, while doubling the elapsed interval halves it for the same flux change.
- Code/test-generator commit: `4bd172b76f43a1151080e63a9a432270b28bc05f` on `feature/electromagnetism-model-build-fix`.
- GitHub Actions Android build run [#98](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52951747660) was queued after the script change. Do not treat the new regression or APK as validated until this run completes successfully and its artifact is confirmed.
- No production deployment, backend migration, secrets change, or paid service was involved. Models remain idealized teaching models, not full 3D/FEM simulations.

## 2026-12-30 — signed negative-flux Faraday-Lenz regression

- Extended `scripts/apply-electromagnetism-models.mjs` with an idempotent regression for signed flux values below zero: increasing negative flux must produce the same signed Faraday-Lenz response as the equivalent positive flux change, and reversing the change must reverse the emf sign.
- Commit: `7133b957fb04536a504d1f2af379b321060f13be` on `feature/electromagnetism-model-build-fix`.
- GitHub Actions Android workflow [run #96](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52729437236) succeeded on 2026-12-30: 77/77 Node tests passed, `npm run build` passed, Gradle `assembleDebug` passed, and APK artifact upload succeeded.
- Android test APK artifact [18231048904](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52729437236/artifacts/18231048904), 1,142,459 bytes; digest `sha256:977c1f198fec632afd26dc92f72610c3cfb8474617db1ca4daef4ee6a2c1fdc4`.
- Automated test/build/package validation only; no physical-device installation or interaction was performed. Magnetic-field and induction experiments remain explicitly idealized teaching models, not full 3D/FEM simulations.

## 2026-12-29 — Faraday-Lenz superposition and polarity regressions

- Extended `scripts/apply-electromagnetism-models.mjs` with idempotent generated tests for linear superposition of independent flux changes and sign reversal when the total flux change is reversed.
- Generator commit: `bbe9aaa6b2db5a51af8a6bd5c80310e2ee30a9f2` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#91](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52504607098) completed successfully on 2026-12-29: project patch application, Node test suite, Web build, Gradle `assembleDebug`, and artifact upload all passed.
- Android test APK artifact [18138615395](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52504607098/artifacts/18138615395), 1,142,459 bytes; digest `sha256:c67f377113b75a80a2a1e0e20dc490daaf234b97048b0dbcf93a447029087e26`.
- Automated model/build/package validation only; no physical-device installation or interaction was performed. Faraday-Lenz remains an average-emf teaching model using the stated flux/time inputs; magnetic-field models remain idealized, not full 3D/FEM solvers.

## 2026-12-29 — off-centre solenoid field direction regression

- Extended `scripts/apply-magnetic-field-vector-invariants.mjs` with an off-centre finite-solenoid axial-field test. It verifies that reversing signed current reverses the axial field away from the centre and preserves equal magnitude within floating-point tolerance.
- Test-generator commit: `c587d2459746910f6c97ae4c147f77dc5ab07925` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#89](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52406299915) succeeded: patch application, Node test suite, Web build, Gradle `assembleDebug`, and artifact upload.
- Android test APK artifact [18095448410](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52406299915/artifacts/18095448410), 1,142,458 bytes; digest `sha256:cbdd445ecacaf8ac750fb94b82bdee15bb74ae34c2be1500fd0783ab6c4f410a`.
- Automated validation/package evidence only; no physical-device installation or interaction was performed. The finite-solenoid model remains an idealized axial-only teaching model, not a full 3D/FEM solver.

## 2026-12-28 — straight-wire vector geometry regression verification

- Added idempotent generator `scripts/apply-magnetic-field-vector-invariants.mjs` and wired it into the Android build workflow. It adds tests for arbitrary-point radial/field orthogonality and rotational invariance of field magnitude at equal radius.
- Generator commit: `856889995a3382316c16ab681b8ffbfba1cc3fe6`; workflow commit: `827e759cbf70068ebbad7ef15e9d50bb89edd83b`, both on `feature/electromagnetism-model-build-fix`.
- Android workflow [#88](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52274530308) passed: 66/66 Node tests, Web `npm run build`, Gradle `assembleDebug`, and artifact upload.
- Android test APK artifact [18040932807](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52274530308/artifacts/18040932807), 1,142,458 bytes; digest `sha256:8306037751afe9ae9ffe5ecc54d2679e02fc94e17c72aff4746f669d47e9c7f5`.
- Model scope remains idealized: the straight-wire experiment is an infinite-wire 2D cross-section with a softened core; the solenoid calculation is an axial-only model, not a full 3D/FEM solver. Automated validation only; no physical-device installation or interaction was performed.

## 2026-12-27 — finite-solenoid limiting-case regressions

- Extended `scripts/apply-electromagnetism-models.mjs` with generated regression checks that the finite-solenoid central-axis field converges to the long-solenoid limit in SI units, and that zero turn density or zero current yields zero field.
- Test-generator commit: `f6c6d7f278d6fccbee0edf4cb800f20748b6ade6` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#80](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52071344970) completed successfully: patch application, Node tests, Web build, Gradle debug APK build, and artifact upload all passed.
- Android test APK artifact [17960512671](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52071344970/artifacts/17960512671), 1,142,324 bytes; uploaded artifact digest `sha256:fc336b72a32a7c351045e2c270ffcbb6a95703bbf4626372dd18a5b85284a822`.
- Automated mathematical/build/package validation only; no physical-device install or interaction was performed. The straight-wire model remains an ideal infinite-wire 2D cross-section with a softened core; the finite-solenoid model is axial-only, not a full 3D/FEM simulation.

## 2026-12-27 — straight-wire magnetic-field geometry invariants

- Added `scripts/apply-magnetic-field-geometry-regressions.mjs` and wired it into the Android build workflow.
- Added generated tests asserting that the ideal straight-wire field is perpendicular to the radial displacement in all four quadrants and that its magnitude is rotationally invariant at equal radius.
- Android workflow [#79](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52023943635) completed successfully: generated test patch, Node tests, Web build, Gradle debug APK build, and artifact upload all passed.
- Android test APK artifact [17942065859](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52023943635/artifacts/17942065859), 1,142,321 bytes.
- Automated mathematical/build validation only. No physical-device install or interaction was performed. The straight-wire and finite-solenoid calculations remain idealized teaching models with the limitations documented in the experiment UI.

## 2026-12-26 — Lorentz-force signed-component and scaling regressions

- Added `scripts/apply-lorentz-force-regressions.mjs`, an idempotent generated-test patch that adds exact signed-component coverage for a non-axis-aligned vector, zero-charge/zero-field behavior, and linear velocity scaling.
- Wired the regression patch into `.github/workflows/build-apk.yml` after the Lorentz model/test generator and before the remaining magnetic-field regressions.
- Validation run [#51933068459](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51933068459) completed successfully on workflow commit `d5da8f0fcc39c87b82818a969f82354e2d150fac`: 59/59 Node tests passed, `npm run build` passed, Gradle `assembleDebug` passed, and artifact upload succeeded.
- Android APK artifact [17905064658](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51933068459/artifacts/17905064658), 1,142,326 bytes; uploaded archive SHA-256 `640e66e751682e461ea73ffc89bbf3852f6a25613a4c50b00809440cfb4e1fbb`.
- This is automated model/build/package validation only. No physical-device install or interaction test was performed. The Lorentz model remains the classical magnetic component `q(v × B)` for a point charge in a uniform field; electric force and relativistic effects are omitted.

## 2026-12-26 — workflow-triggered APK rebuild confirmation

- After wiring the generated magnetic-field regression patch into the workflow, the workflow-file push also triggered Android workflow [#51867045892](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51867045892), which completed successfully.
- The workflow again passed patch application, npm tests, Web build, Gradle debug APK build, and artifact upload. APK artifact [17880431833](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51867045892/artifacts/17880431833), 1,142,322 bytes; uploaded ZIP SHA-256 `99c207e0c76ed056b7cb4c1fba66254caa2dd0cce0c0a32026900294227db81d`.
- Automated build/artifact verification only; no physical-device install or interaction was performed.

## 2026-12-26 — magnetic-field scaling and symmetry regression coverage

- Added an idempotent generated-test patch, `scripts/apply-magnetic-field-regressions.mjs`, and wired it into the Android build workflow.
- Added three regression checks: straight-wire field scales linearly and reverses with signed current; finite-solenoid axial field scales linearly with signed current; and the axial field is even about the solenoid centre.
- GitHub Actions run [#51867043682](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51867043682) succeeded. The generated project reported 51/51 passing tests, Web build passed, Gradle `assembleDebug` passed, and APK artifact upload succeeded.
- Android test APK artifact [17879849445](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51867043682/artifacts/17879849445), 1,142,324 bytes; uploaded ZIP SHA-256 `b5ee7ad3cc2e79ead31fb5fe18052f800dd1fb98368913e97a5f2be836694437`. Code commit triggering the run: `b2194370843711f121183c349ee55d71c919e903`; workflow wiring commit: `1089d0506c31a71c457c2cacf30deb9c0aaf2ca4`.
- Automated tests/build/artifact verification only; no physical-device install or interaction was performed. Models remain idealised 2D teaching models, not full 3D/FEM simulation.

## 2026-12-25 — straight-wire field vector regression and APK rebuild

- Added generated regression coverage in `scripts/apply-electromagnetism-models.mjs` for the straight-wire field being tangent to circles around the conductor at four arbitrary points, including the regularized-core magnitude.
- The first run (#68) correctly caught an incorrect expected-magnitude expression in the new test: the ideal formula had omitted the configured 1 mm softened core. Corrected the analytic expectation to include the regularization; no production model behavior was changed for this test correction.
- Android workflow [#69](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51773887034) passed: 51/51 tests, web build, Gradle debug APK build, and artifact upload.
- APK artifact [17843418726](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51773887034/artifacts/17843418726), 1,142,327 bytes. Working branch commit: `ee034a186dd53d890d16aa661c4a963098aece12`.
- Automated test/build/package verification only; no physical-device install or interaction was performed. Straight-wire remains an ideal infinite-wire 2D cross-section with a regularized core; the solenoid remains an on-axis approximation, not a full 3D solver.

## 2026-12-25 — straight-wire signed-zero regression and Android rebuild

- Added generated regression coverage for the straight-wire right-hand rule, current reversal, linear current scaling, and the regularized conductor-axis limit in `scripts/apply-electromagnetism-models.mjs`. Initial workflow #66 exposed JavaScript negative zero (`-0`) in the mathematically zero x-component; the strict test correctly failed rather than masking the result.
- Fixed the generated model to canonicalize zero-valued vector components to positive zero after finite-value validation. Fix commit: `055673867463d179154af6885803bf5ba01be825`; preceding test commit: `2ff4eae1c20c4037514d9a5b375704c9e691fa67`.
- Android workflow [#67](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51740631337) passed: 50/50 tests, static Web build, Gradle Android debug APK build, and artifact upload. Artifact [17830504012](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51740631337/artifacts/17830504012), 1,142,325 bytes; archive SHA-256 `854aac3a212f12c6524566b535b55e07f20317e2cfb33d0a19582956eb460bdb`.
- The preceding run [#66](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51740499350) failed 2 newly added strict-zero assertions (48/50 passed); this failure led directly to the model correction above. The follow-up #67 is green.
- Automated model/build verification only. No physical-device install/interaction was performed. The straight-wire model remains an ideal infinite-wire 2D cross-section with a regularized core; the solenoid remains an on-axis approximation, not a full 3D solver.

# Physics Lab development status

Updated: 2026-12-24 (JST)

## 2026-12-24 — Lorentz-force orthogonality regression

- Added a generated regression test in scripts/apply-lorentz-force-experiment.mjs asserting the classical magnetic force q(v × B) is perpendicular to both velocity and magnetic flux density, within floating-point tolerance.
- Commit: 9b1f9b72a72d818f756e2e6da8de57ccdb7b72b9 on feature/electromagnetism-model-build-fix.
- Android workflow [51568234244](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51568234244) completed successfully: patch application, npm test (47 passing checks), npm run build, Android debug APK build, and artifact upload all passed. The artifact is listed as [17759743235](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51568234244/artifacts/17759743235), 1,142,226 bytes, archive SHA-256 ecf760ceee898ef8530923aef98306b30688e707a2fdb95d7794c1a5ec1a4a2c. No physical-device installation or interaction test was performed.
- No physical-device installation or interactive test was performed. The model remains a classical point-charge, uniform-field calculation and omits electric force and relativistic effects.

# Physics Lab development status

Updated: 2026-12-24 (JST)

## 2026-12-24 — Lorentz-force numeric-range guard

- Hardened the generated vectorMagnitude3 helper in scripts/apply-lorentz-force-experiment.mjs: it now rejects a non-finite Math.hypot result with RangeError rather than allowing an infinite magnitude to reach the experiment readout when finite components have an unrepresentable norm.
- Added a regression test using finite components near Number.MAX_VALUE.
- Commit: 83b457057fe3ffb47d12cd7c6e219d65f9603672 on feature/electromagnetism-model-build-fix.
- GitHub Actions run [51567914073](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51567914073) completed successfully: patch application, npm test (46 passing checks), npm run build, Android debug APK build, and artifact upload all passed.
- Artifact [17759443653](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51567914073/artifacts/17759443653) (Physics-Lab-Android-Test-APK) is 1,142,226 bytes; archive SHA-256 52fef56702da1cce483eb90fcd77a895c66fb9b7a3bb36d9bac3cf4461535af4.
- Automated source/build/package verification only; no physical-device installation or interaction test was performed. The Lorentz model calculates classical magnetic force q(v × B) for a point charge in a uniform field; electric-field force and relativistic effects are omitted.

Updated: 2026-12-24 (JST)

## 2026-12-22 — straight-wire model regression coverage

- Extended `scripts/apply-electromagnetism-models.mjs` with two idempotent tests for the existing ideal infinite straight-wire model: inverse-distance scaling outside its softened core and zero field at zero current.
- Commit: `0f0a5d4c5b55a0ab3f924e1319037e9798011288` on `feature/electromagnetism-model-build-fix`.
- GitHub Actions run [50927193275](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50927193275) completed successfully. The source-project unpack/patch step, `npm test` (27/27 passed), `npm run build`, Android debug APK build, and artifact upload all passed.
- Artifact `17491257877` (`Physics-Lab-Android-Test-APK`, 1,137,474 bytes) was downloaded. The contained `app-debug.apk` is 1,168,763 bytes; its packaged `assets/src/magnetic-field.js` was inspected and contains both `straightWireField` and `finiteSolenoidAxisField`.
- APK SHA-256: `6e08da18ab71333c31045610e84fd2d467cb55f31f3c4985a71d656bd4f5b5ae`.
- Automated build/package verification only; no physical-device installation or interaction test was performed. The wire remains an ideal infinite-wire 2D cross-section with core softening, and the solenoid remains an on-axis approximation, not a full 3D finite-element model.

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

## 2026-12-16 update — complete multi-topic experiment scope recorded

- Added docs/EXPERIMENT-CATALOG.md as the product-wide scope: mechanics, electricity/circuits, magnetism/electromagnetism, optics, and thermal physics.
- The catalogue explicitly distinguishes planned scope from implemented work. The current delivered prototype remains focused on magnetism; straight-wire, solenoid, induction, Lorentz-force, mechanics, circuits, optics, and thermal experiments are not yet accepted as implemented.
- Delivery order is now: stabilise magnetism and Android packaging; add a shared experiment catalogue/navigation shell; then build mechanics, electricity/circuits, the remaining electromagnetism experiments, optics, and thermal physics.
- This is a scope/documentation commit, not a new experiment implementation or APK. The Android workflow currently unpacks a root-level Physics-Lab-Android-Test-Project ZIP and patches the embedded physics-lab project. New experiment implementation must be made against that source package and wired into the build; do not mistake this catalogue for working modules.
- Scope commit: f27bf4505bb1e9456cc99be2308e7aebd296b9dc.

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

## 2026-12-14 update — high-DPI canvas and stage resize handling

- The field canvas now sizes its backing bitmap to the displayed CSS size multiplied by a capped device-pixel ratio (maximum 2), then resets the 2D transform before drawing. This avoids a low-resolution or incorrectly scaled backing surface on high-density phone screens.
- A `ResizeObserver` on the field stage redraws both the fitted magnet scene and field-profile graph; orientation changes redraw both as well. The fitted draw routine retains explicit viewport center coordinates for its coordinate-grid/scene drawing.
- Added regression coverage for DPR-backed canvas dimensions, context transform reset, stage observer, and center-coordinate preservation. Android workflow [49329669133](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49329669133) completed successfully; 17 tests passed and the APK built successfully.
- Artifact `16776842114` was downloaded and inspected. Its packaged `assets/index.html` contains the DPR sizing, field-stage observer, orientation redraw, and closed stylesheet. APK SHA-256: `191e515711dcbcf17073f2da25d58e44bf0af415cb532e247d5bb1f4df29ba14`.
- Device acceptance remains open: verify both magnets stay fully visible and the graph stays on screen while changing sliders and rotating the phone.


## 2026-12-15 update — prevent Android WebView blank-screen regression

- The user's latest device screenshot showed the full app content area black. Inspection of the exact delivered APK confirmed assets/index.html had no closing </style> before </head>; the browser therefore consumed the document body as CSS and rendered no experiment UI.
- Added a final HTML-boundary normalization and hard validation to scripts/apply-responsive-fixes.mjs. The build now repairs a missing stylesheet terminator and fails immediately if </style> is absent or appears after <body>.
- This is a regression against the earlier packaging fix, so the previously delivered APK must be treated as invalid. A fresh Android build is required; do not install or accept the old APK.
- Fix commit: 217dc243ed00148d90e512f33f7d7b8bd895882f.


## 2026-12-15 update — rebuilt APK verified after blank-screen fix

- Android workflow [49570071713](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49570071713) completed successfully on `main` at fix commit `217dc243ed00148d90e512f33f7d7b8bd895882f`; all 18 tests passed and the debug APK was built.
- Artifact `16895302415` was downloaded. The APK's packaged `assets/index.html` was extracted and inspected: `</style>` occurs before `<body>`; the mobile magnet-fit transform, chart redraw function, field/chart ResizeObservers, and orientation redraw hook are present.
- APK SHA-256: `e54c51d660d30820e62f4eabca75840e89bba1b06e2bcd04a665d7cedecfcaf5`.
- This verifies the packaged HTML structure and build artifact, not actual launch on the user's phone. Device acceptance remains open for black-screen-free startup, complete magnet visibility, and graph persistence while changing parameters.


## 2026-12-16 update — keep the live preview clear of the sticky app header

- The fixed mobile magnet preview previously used a 76px sticky offset. On taller app headers this could slide the preview underneath the header while the user scrolls the experiment controls.
- Updated `scripts/apply-responsive-fixes.mjs` to use a safe-area-aware responsive offset: `clamp(112px, 23vh, 184px)`. This reserves room for the app header on phone-sized viewports while keeping the preview pinned during parameter scrolling.
- Commit: `3f188806c014d9a02a4e4d32b7f164f5931daf19`.
- Android workflow [49670105461](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/49670105461) completed successfully: patch application, automated tests, Web build, Android debug APK build, and artifact upload all succeeded.
- Artifact `16940232648` was downloaded. Packaged `assets/index.html` was inspected and contains the responsive sticky offset. APK SHA-256: `bbc8f214d5973373e032109aac40de58dc1100e45ce4711d29ff23f2d9eaafe6`.
- Automated packaging verification is complete; physical phone validation of header overlap, magnet visibility, and live graph while dragging sliders remains outstanding.


## 2026-12-18 — restore electromagnetism models to reproducible Android build

- Created isolated branch `feature/electromagnetism-model-build-fix` from `main`; no default-branch changes were made.
- The Android workflow had stopped invoking `scripts/apply-electromagnetism-models.mjs`, so the straight-wire and finite-solenoid model patch was not included in the packaged source. Restored that patch step.
- Fixed the patch generator's escaped-newline defect in the generated test source, which otherwise emitted a literal backslash-n and could make the test file unparsable.
- Hardened the straight-wire model against non-finite coordinates/current/permeability and non-positive permeability/core radius. Solenoid validation now also rejects non-finite permeability.
- Regression tests are generated for current reversal/right-hand rule, finite-solenoid symmetry/limit, and invalid parameters.
- Commits: `e95712f08107650aa5e2ae5c45d9cb55f9a987d5`, `bae90bbc762bebcbce323cb0d09b173dcfb53930`, `fad3486afe3219560f9afc196b4dea346111ed76`.
- GitHub Actions must validate patch execution, test count, Web build, and APK packaging before this change is accepted. No Android APK from this branch is claimed yet; physical-device validation remains outstanding.


## 2026-12-18 — Android build verification for electromagnetism model patch

- Android workflow run [#50241674045](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50241674045) completed its patch, automated test, Web build, Android debug APK build, and artifact upload steps successfully on branch `feature/electromagnetism-model-build-fix`, code commit `fad3486afe3219560f9afc196b4dea346111ed76`.
- Artifact `17201772703` (`Physics-Lab-Android-Test-APK`, 1,137,268 bytes) was downloaded. The archive contains `app-debug.apk` (1,168,559 bytes); the APK ZIP was inspected and contains both `assets/index.html` and `assets/src/magnetic-field.js`. The packaged module contains `straightWireField` and `finiteSolenoidAxisField`.
- APK SHA-256: `69e14ede9f48f93b20e6fbe588a5c23efd54cba9625082583abec6fa315b22a9`; artifact archive SHA-256: `fe1d8e7886da5bfbb430e507b445bf7f54b7dd983afab15d0d78cf38b3f3df86`.
- This is automated build and package-content verification, not physical-device installation or interactive validation. The solenoid model is central-axis only; the straight-wire model is an ideal infinite-wire 2D cross-section with a finite core regularization. Neither is a complete 3D finite-element solver.


## 2026-12-19 — numerical stability for wire and finite-solenoid models

- Updated the reproducible Android patch script to use `Math.hypot` and normalized direction components for the ideal infinite straight-wire model, avoiding overflow from squaring very large finite coordinates.
- Normalized finite-solenoid axial geometry before combining axial distances, preventing overflow in the end-angle terms for extreme finite coordinates. The model remains an on-axis thin-solenoid approximation, not an off-axis 3D solution.
- Added a regression test for extreme finite geometry in both models. Existing tests continue to cover right-hand-rule reversal, finite-solenoid axial symmetry, and invalid dimensions.
- Commit: `f7b13678466a956d187612d88810ff5cff4a9899` on `feature/electromagnetism-model-build-fix`.
- Android workflow [run #35](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50478803916) was queued/running when this entry was prepared. Test, Web build, APK build and artifact status must be confirmed from that run before acceptance.
- No physical-device installation test was performed.


## 2026-12-20 mobile regression follow-up

- Rechecked the dedicated feature branch at the start of this run; the current branch remains `feature/electromagnetism-model-build-fix` and the earlier Android artifact is from a prior commit, not the current mobile-preview patch.
- Updated `scripts/apply-responsive-fixes.mjs` so the original source ZIP's mobile-fit assertion is migrated from the old 0.38 scale floor to the current 0.12 floor and matching viewport padding. This prevents a stale regression assertion from failing after the clipping fix is applied.
- Reconstructed the source project from the checked-in base ZIP plus the current mobile-preview files. The first test run exposed the stale assertion (16/17 passed); after updating the assertion to match the new renderer, `npm test` passed 17/17, `npm run build` passed, and `node --check src/magnetic-field.js` passed.
- The responsive scene now fits both magnet extents and the probe against the viewport; the live field-profile chart redraws on parameter changes and resize. This is still automated source-level validation, not a physical-device screenshot or touch test.
- GitHub Actions was triggered by the script update. APK artifact availability and Android installation remain pending until the workflow completes.
- No paid service, production deployment, production database change, or secret configuration was performed.


## 2026-12-22 — Android wire and solenoid experiment controls integrated

- Extended `scripts/apply-electromagnetism-models.mjs` so the Android build now injects an interactive SI calculator into the packaged WebView page for an ideal infinite straight-wire cross-section and a finite thin air-core solenoid's axial field.
- Added current, probe-position, turns-per-metre, coil-length, coil-radius, and axial-position controls; live mT readouts; current-direction readouts; and explicit model-limit explanations. The readout is a polite live region.
- Added regression checks for the UI controls, model imports, and model-limit text. The model remains idealized: no finite wire geometry, off-axis solenoid field, discrete winding, or core saturation.
- Patch/build correction history: run [#40](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50989463946) exposed nested-template syntax; run [#42](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50989912171) verified the template fix but found the old import-contract assertion; run [#43](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50989937238) exposed that assertion mismatch. Both were corrected before the final build.
- Final commit: `1ecef5ba01fc492844f25e15a97327b953104217`. Actions [#44](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50990069677) passed all 31/31 tests, Web build, Android debug APK build, and artifact upload.
- Artifact `17516959184` was downloaded and inspected. The packaged `assets/index.html` contains the interactive wire/solenoid controls and `assets/src/magnetic-field.js` contains both model exports. APK SHA-256: `f08f5bf688c7dea1d4ac4adeae71b10c8b262039ff5c88676bc8f26601d860d2`.
- Packaging and source-level checks only; no physical-device installation/interaction was performed. The full local prototype's keyboard navigation/accessibility enhancement remains a separate local ZIP and is not yet synchronized to this Android workflow source.


## 2026-12-22 — keyboard accessibility packaged in Android test APK

- Updated `scripts/apply-responsive-fixes.mjs`: the magnetic-field canvas is now keyboard-focusable, has an accessible description, and supports Left/Right arrow keys to rotate the view in five-degree steps; pointer dragging remains available.
- Added a regression test for the focusable canvas, accessible role, arrow-key handlers, and graph refresh.
- Commit: `055dac36a9a50cf73085e868fa843b4360648a65`.
- The first workflow attempt on the intermediate commit [#45](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50990302661) did not complete the patch stage because the generated test template still contained an escaping issue; corrected before the final run.
- Final Android workflow [#46](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/50990314047) passed 32/32 tests, Web build, Android debug APK build, and artifact upload.
- Artifact `17518905533` was downloaded and inspected. The APK contains the keyboard-focusable canvas, ArrowLeft/ArrowRight handler, interactive wire/solenoid panel, and both electromagnetic model exports. APK SHA-256: `71b14bbf788586efe23293c38722c1d53f2d7f36ca56aa0f6f5b2716c4c80b61`.
- This verifies source, automated tests, and packaged assets only; physical-device installation and hands-on keyboard/touch testing remain outstanding.


## 2026-12-23 — Faraday–Lenz patch generator correction

- Fixed the induction patch generator's double-escaped newline output, which had appended a literal backslash-n token to the generated `src/magnetic-field.js` and caused a JavaScript syntax error in Android workflow run [#50](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194023360).
- The next run exposed a strict floating-point equality in the signed-emf test (`-39.99999999999999` versus `-40`). Updated the generated test to use a 1e-10 absolute tolerance rather than exact equality.
- Fix commits: `639fd8d7f7b74ca222c4abeeece0b56ecea21e49` and `bd02f6313c3e07808d7c1ac2ee098b316d4ded15` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#51](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194149996) was running after the tolerance correction; test/build/APK artifact results remain pending. The previous failed run did not produce an APK.
- No default-branch change, production deployment, paid service, or device installation was performed.


## 2026-12-23 — signed-zero regression follow-up

- Run [#51](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194149996) passed the patch step and all preceding straight-wire/solenoid checks, but the induction zero-flux case exposed JavaScript negative zero (`-0`) under strict equality. Updated the generated test to compare the absolute value against a small tolerance.
- Follow-up commit: `fba55e970a0d5a8c17a28e6e5c19ce62cf76e288` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#52](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194270808) was queued after the correction. Test/build/APK status is pending; no new APK is claimed yet.


## 2026-12-23 — induction tests and zero-emf semantics

- Android workflow [#52](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194270808) completed successfully on commit `fba55e970a0d5a8c17a28e6e5c19ce62cf76e288`: all 37 tests passed, the Web build passed, the Android debug APK built, and the artifact uploaded. Artifact `17603049178`, 1,140,523 bytes; archive digest SHA-256 `e55dd88d2af5f54db2d7d7e949d031add0f5747d4e5cd0e6430216fc7a32d5f0`.
- Follow-up model commit `c20b307b04f528ed8b38072a0daf55681f0821d2` canonicalizes unchanged-flux induced emf to positive zero and rejects overflow in the flux difference as well as the final emf. Its Android workflow [#53](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51194426459) was still running at this status update; no artifact from #53 is claimed.
- The induction calculation is an average emf from per-turn flux change over a finite interval, with SI units (Wb, s, V); it does not model circuit resistance, inductance, or load response.


## 2026-12-24 — Lorentz-force experiment integrated into Android build

- Added `scripts/apply-lorentz-force-experiment.mjs` on `feature/electromagnetism-model-build-fix`. The Android source-patch workflow now injects a separate three-dimensional SI module `src/lorentz-force.js`, a live Lorentz-force calculator panel, labelled charge/velocity/magnetic-field controls, and force-vector/magnitude readouts.
- The model computes only the classical magnetic term `F = q(v × B)`; it explicitly does not claim electric-field force, relativistic dynamics, radiation, or particle trajectory integration. The panel displays q in nC, velocity in 10⁶ m/s, B in mT, and force in μN.
- Updated `.github/workflows/build-apk.yml` to run the new patcher and package `dist/src/lorentz-force.js` into Android WebView assets.
- Two early CI attempts exposed nested-template quoting defects in the patcher (run #59, 5af37bc...) and generated UI test (run #60, 264ac97...). Corrected the generator and reran. Fix commits: `264ac97e563e523bdc6638644798ab16830fe079` and `157522f60332a3db9b5b62047bf1d74ce73cf374`; final quote correction: `187cbcf8292294903d01930db4c85a67d91e1b4d`.
- Android workflow [#62](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51524933193) completed successfully on `187cbcf8292294903d01930db4c85a67d91e1b4d`: source patching, `npm test` (45/45 passed), `npm run build`, Android debug APK build, and artifact upload all passed.
- Artifact `17742967955` (1,142,190 bytes; archive digest `b459c69a3bf7587390a4add2ee59a62ed29ed14328a1a1a23163bd8d2706302d`) was downloaded and inspected. The APK contains `assets/index.html`, `assets/src/magnetic-field.js`, and `assets/src/lorentz-force.js`; the packaged HTML contains the Lorentz calculator panel and controls. APK SHA-256: `a075728a146700be0cdb818a72d31e7342fee908f91ce957f392304c37fab8b1`.
- This confirms automated tests, Web build, Android compilation, artifact upload, and packaged asset presence only. No physical-device installation or touch interaction was performed. The magnetic dipole visualization remains a dimensionless 2D teaching projection; the straight-wire, finite-solenoid, Faraday–Lenz, and Lorentz models retain their documented idealizations.


## 2026-12-25 — validate safe integer turn counts in Faraday–Lenz model

- Tightened the generated average induced-emf model to require `Number.isSafeInteger(turns)`, preventing imprecise integer turn counts from entering the calculation.
- Added an injected regression test that accepts the largest safe integer and rejects the next representable unsafe integer.
- Code commit: `1da2702c9de4b4bddff7ad81b911ea72cb24a0cc` on `feature/electromagnetism-model-build-fix`.
- Android workflow [51686492263](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51686492263) completed successfully: patch application, `npm test` (48/48 checks), `npm run build`, Android debug APK build, and artifact upload passed. Artifact [17809630488](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51686492263/artifacts/17809630488), 1,142,230 bytes; archive SHA-256 `d7a3532b0fbbb9e3410d2ee54b633d8a90303f8813f4e7188be73263c341da50`.
- Model remains an average Faraday–Lenz teaching calculation with uniform per-turn flux assumption; no full circuit response or 3D field simulation is implied. No physical-device test was performed.


## 2026-12-26 — Lorentz-force reversal and scaling regression verification

- Added generated regression checks for magnetic-field reversal (all three force components reverse) and linear magnitude scaling with charge and magnetic-field strength.
- Initial test-script edit omitted the closing template-literal delimiter; the first Actions run [#74](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51907099147) correctly failed during the patch step before any Web build or APK was produced. Corrected the template boundary in commit `9806247a0ba3c0a096b82b44cdfa4cc7c42ffdc2`.
- Corrected Android workflow [#75](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51907200057) completed successfully: patch application, Node regression tests, static Web build, Gradle `assembleDebug`, and artifact upload all passed. APK artifact [17895908543](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/51907200057/artifacts/17895908543), 1,142,324 bytes; uploaded artifact ZIP SHA-256 `eed853cae01d415d7737891a82306c970e7f8b77cab90cf4c540d247fb5ad931`.
- Automated build/package validation only; no physical-device installation or interactive test was performed. The Lorentz model remains the classical magnetic term `q(v × B)` in a uniform field, omitting electric-force and relativistic effects.

## 2026-12-28 update — numerically stable Faraday-Lenz calculation

- Hardened the average induced-emf calculation against an intermediate subtraction overflow: opposite-sign finite flux inputs can now be normalized before division by elapsed time when the final voltage remains representable.
- Added a regression case using finite extreme flux/time values that previously overflowed before the time normalization.
- Verified on branch `feature/electromagnetism-model-build-fix`, code commit `e0951017e2fae88de1901fe556d56faa4485bb60`: Android workflow [52237311837](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52237311837) passed all 64 Node tests, completed the Web build, built the Android debug APK, and uploaded artifact [18026761269](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52237311837).
- APK artifact is a CI build only; no physical-device installation or interaction test was performed. No production deployment or backend changes were made.


## 2026-12-29 — finite-solenoid axial symmetry and far-field regressions

- Extended `scripts/apply-magnetic-field-vector-invariants.mjs` with generated regression tests across seven axial positions. The tests verify the finite-solenoid axial field is even under position reflection, odd under current reversal, finite across the sampled domain, and monotonically decreases away from the centre in the tested positive-current configuration.
- Commit: `d6400a98ad8b97a640892bd71d4734ae20919cea` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#90](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52466010527) had completed patch application, Node tests, and Web build successfully; Gradle `assembleDebug` and artifact upload were still running at the time of this update.
- The finite-solenoid model remains axial-only and idealized; this test expansion does not make it a full 3D/FEM simulation. No physical-device install/interaction test or production deployment was performed.


## 2026-12-29 — finite-solenoid regression build completed

- Android workflow [#90](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52466010527) completed successfully on `d6400a98ad8b97a640892bd71d4734ae20919cea`. Patch application, generated Node regression tests, Web build, Gradle `assembleDebug`, and artifact upload all passed.
- APK artifact [18120339082](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52466010527/artifacts/18120339082), 1,142,459 bytes; uploaded artifact digest `sha256:395058fc34ee94a874166ccfcbb9c782e006d49fecc3de2c523a422708f50d52`.
- CI/package validation only; no physical-device install or interaction was performed.


## 2026-12-30 — Faraday-Lenz baseline-offset and polarity regressions

- Extended `scripts/apply-electromagnetic-scaling-regressions.mjs` with generated regression tests for invariance under a constant baseline flux offset and antisymmetry when the initial/final flux endpoints are reversed.
- Code commit: `8acdca63f1afba538cd49f352fac75239510dba6` on `feature/electromagnetism-model-build-fix`.
- Android workflow [#95](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52693432766) completed successfully on 2026-12-30: patch application, Node test suite, Web build, Gradle `assembleDebug`, and artifact upload all passed.
- Android test APK artifact [18217330804](https://github.com/LoveEmma-clud/Physics-Lab/actions/runs/52693432766/artifacts/18217330804), 1,142,459 bytes; digest `sha256:5594d3d5fcfea699e0bc2b49d9c5d17237727d25bae4a3b738c63a79254e0a79`.
- Automated mathematical/build/package validation only; no physical-device installation or interaction was performed. Faraday-Lenz remains an average-emf teaching model using the stated flux/time inputs; magnetic-field models remain idealized, not full 3D/FEM solvers.
