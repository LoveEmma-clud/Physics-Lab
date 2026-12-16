# Physics Lab — complete experiment catalogue

This catalogue defines the product scope. Physics Lab is a multi-topic high-school physics virtual laboratory, not a single magnetism demo. An experiment is not considered implemented merely because it appears in the catalogue: each one must have an interactive model, adjustable apparatus/parameters, live visualisation, numerical output, guided procedure, explanation, and automated tests.

## Learning areas and experiments

### Mechanics
- Uniform and accelerated motion: position/time, velocity/time, and acceleration/time graphs.
- Newton's second law: vary mass and net force; compare measured-model acceleration with F = ma.
- Projectile motion: vary launch speed and angle; show trajectory, flight time, range, and height.
- Work and energy: compare work, kinetic energy, gravitational potential energy, and energy conversion.
- Momentum and collisions: elastic/inelastic collisions, momentum conservation, and energy change.
- Simple harmonic motion: spring oscillator and pendulum, including period and energy exchange.
- Mechanical waves: frequency, wavelength, amplitude, wave speed, superposition, and standing waves.

### Electricity and circuits
- Series and parallel circuits: switchable circuit, adjustable resistance/voltage, live current and voltage.
- Ohm's law: voltage-current data, fitted line, and resistance calculation.
- Measuring resistance: ammeter/voltmeter connection and common wiring-error feedback.
- EMF and internal resistance: terminal voltage versus current, fitted gradient/intercept.
- Capacitor charge/discharge: voltage-time curve and time constant.
- Electric field and potential: point charges, field vectors/lines, equipotentials, and test-charge motion.

### Magnetism and electromagnetism
- Bar magnets and magnetic-field superposition (existing prototype; complete mobile/device acceptance).
- Current-carrying straight conductor: current direction, magnetic-field direction, and distance dependence.
- Circular coil and solenoid: turns/current/core settings and field distribution.
- Electromagnetic induction: magnet/coil motion, flux change, induced EMF, and Lenz's law.
- Lorentz force: charge, velocity, magnetic-field strength, and particle trajectory.

### Optics
- Reflection and refraction: ray tracing, incidence/refraction angles, and Snell's law.
- Thin lenses: ray diagrams, focal length, object/image distance, and magnification.
- Interference and diffraction: double-slit spacing, wavelength, slit width, and fringe pattern.

### Thermal physics
- Heating and cooling: mass, specific heat capacity, supplied energy, and temperature-time response.
- Gas laws: pressure-volume-temperature relationships with one variable controlled at a time.

## Shared requirements for every experiment

1. Clearly labelled apparatus and controls with touch-friendly targets.
2. Parameters have units, sensible ranges, and immediate feedback.
3. The visual model and graph update together when a control changes.
4. Display calculated values and explain whether values are idealised, relative, or physical-unit outputs.
5. Include a concise objective, apparatus, procedure, observation, and principle.
6. Provide reset, pause/play where meaningful, and reproducible initial conditions.
7. Keep layouts usable on narrow Android screens and desktop.
8. Add unit/regression tests for the physics model and interaction/update path.
9. Avoid presenting an unvalidated approximation as an exact measurement.
10. Do not mark an experiment complete until automated checks and real-device interaction checks pass.

## Delivery order

1. Stabilise the current magnetism prototype and Android packaging.
2. Build the shared experiment catalogue/navigation and common experiment shell.
3. Deliver mechanics fundamentals and graphing.
4. Deliver circuit/electric-field experiments.
5. Deliver straight-wire, coil/solenoid, induction, and Lorentz-force experiments.
6. Deliver optics and thermal experiments.
7. Run cross-experiment accessibility, mobile, physics-model, and APK regression acceptance.

The list is the intended product scope, not a claim that all listed experiments already exist.
