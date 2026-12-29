# Reproduce the evidence

The supplied [transcript](test-output.txt) is the console output of a clean test in Windows 11 x64, Unreal Editor 5.9.0 CL 61469031, D3D12 and Node v26.15.0. Set $UE to the local installation as shown in the [environment guide](../ENVIRONMENT.md). Run the commands from the extracted root. No credentials or online services are involved.

```powershell
node verify-integrity.mjs
node kelpwake.mjs test $UE --capture --show
node kelpwake.mjs proof
```

An exit code other than zero is a failure. The live test opens the native projects and emits new records to Reference/Saved/QA. The proof command compares archived records against recomputed rules. It never launches the editor. Test timings can vary. No project or user path is required in the public log. Only the game lines are extracted from each engine log. The [separate companion check](companion.txt) exercises an optional HTML file, not the Unreal solution.

## Read the traces

- [Chart Room](starter.txt) records startup and close for the independent starter. See the [native screenshot](chart.png).
- [Controller](keys.txt) contains the 4:3 pause test, movement, manual fire, pulse and mute toggles. [Edges](probe.txt) contains a demo takeover, a 198-frame Shift hold, a second Shift press, a loss and [a fresh start](restart.png).
- [Combat](audit.txt) includes seven uninterrupted runs. KW/DATA covers 69 sparse checkpoints. KW/TICK has 45 integer fields per row. The first 13 fields follow KW/DATA in [the guide](../EVALUATION.md). Next come shot lockout, hull grace, spawn delay, intermission, number spawned, six HPs, six stun timers, six flash timers and nine bolt lifetimes. Coordinates and charge are rounded here. The boundary probes measure additional fractional quantities. This comparison does not claim bitwise equality for every intermediate float.
- [30 Hz](rate30.txt), [60 Hz](show.txt) and [120 Hz](rate120.txt) use KW/CLOCK to record active frame count, rounded microseconds in the final frame and simulation steps. Fixed deltas exercise the game clock. They are not a frame-rate benchmark.

## Isolated Blueprint checks

The [Limits graph](../Reference/Author/Graphs/Limits.bpd) constructs these conditions only in deep-audit mode after all seven input runs. The [checker](../Reference/Author/check-native.mjs) validates each row in order and fails on a missing, extra or changed value.

| KW/CASE | Brief | Required observation |
| --- | --- | --- |
| 1–2 | R02, R03 | Wall pressure adds zero. A 5-unit step away from the wall raises 45 to 50 and pays for a bolt on that step |
| 3–5 | R03, R04 | A tie locks to slot zero. Diagonal manual aim hides the lock. The shot keeps its velocity after the lock changes |
| 6–7 | R05 | An armored target at 210 takes two damage. A scout at 211 takes none. Surviving armor recoils after the stun timer decrements |
| 8–10 | R03, R04 | One hit at 27 even on overlapping targets. Armor at 37 is hit and at 38 is missed. Check a boundary, an exit and a final lifetime |
| 11–13 | R06, R07 | Two simultaneous hull contacts cost one hull and no beacon. A pursuer ignores the beacon. Fatal contact precedes the final wave bonus |
| 14–15 | R06 | Compare the last protected step with the first vulnerable step |
| 16–17 | R07 | A destroyed slot stays reserved during its flash. It can be reused when the 17-step counter reaches zero |
| 18–19 | R07 | One clear bonus, 100-step transition, old bolts removed, health retained |
| 20–21 | R02, R03 | Ten unobstructed diagonals restore a shot. A truly short charge of 49.999 does not |

## Visual walk-through

| Launch | Pause at 4:3 | Empty gun |
| --- | --- | --- |
| ![Title](title.png) | ![Paused](pause.png) | ![Depleted gun](empty.png) |
| **Hull contact** | **Beacon contact** | **Third wave** |
| ![Hull warning](hull-hit.png) | ![Beacon warning](beacon-hit.png) | ![Wave three](wave3.png) |
| **Hull lost** | **Beacon lost** | **Victory** |
| ![Hull loss](hull.png) | ![Beacon loss](loss.png) | ![Victory](win.png) |

These are engine captures from the native sessions. Review readability and play by hand using the [scorecard](scorecard.md).
