# Evaluation guide

The [assignment](Starter/BRIEF.md) is the candidate-facing prompt. This guide covers the reference solution, how to replay the checks and how to score a different implementation. Keep the winning route out of blind candidate runs.

## Executable checks

Run the following in PowerShell from the extracted root with Windows x64, Unreal 5.9.0 and Node 26.15.0. Replace the example engine folder. Close any running copy of the same project first.

```powershell
$UE = 'C:\Epic\UE_5.9'
node kelpwake.mjs test $UE --capture --show
```

A pass requires exit code zero. Logs from this run appear under Reference/Saved/QA/run-*. The command does not read archived traces as pass conditions. Removing the two optional flags still runs the starter, controller input and seven scenario replays.

1. **Independent checks.** Reference/Author/logic.test.mjs runs 22 tests on model.mjs including edge distances, duplicate contacts, priority of lethal damage, charge with diagonal movement, manual aiming, 64 seeded input sequences, 35 diagonal starts and 90 different timings for a winning circuit. These are rule-model tests. They do not run Unreal.
2. **Startup.** The unmodified starter must enter Play, draw the Chart Room, request a screenshot and reach its done marker. The harness uses each project's configured mode and map. It never specifies a replacement game mode.
3. **Controller.** At 1024 × 768, -KelpKeys uses Unreal Enhanced Input console key events on the local player. The gameplay controller reads down states normally. The checks cover 13 snapshots and two sound toggle markers. Frames 36, 39 and 44 must have identical state under pause, including score, position, fired shots and cooldown. The first release of P must leave the game paused. The next press must resume. M is tested separately because removing a simulated key in Enhanced Input flushes pressed states. These are synthetic controller inputs, without OS keyboard automation.
4. **Simulation.** At 1280 × 720, -KelpAudit -KelpDeep runs the real Blueprint simulation at 12 fixed steps per drawn frame. Each input stream goes through Controls and StepDive. The test driver supplies movement, aim, fire and pulse only. The verifier compares all 12 measured values at 69 checkpoints against independently calculated values. Timing samples use steps 1, 60, every multiple of 120 and the end. A skipped record, an extra record, a changed value, a script error or a missing completion marker fails verification.
5. **Full trace and boundaries.** For each of the same seven scenarios the Blueprint also emits one KW/TICK per step. The verifier checks all 45 fields at all 6,347 steps. The last 21 isolated KW/CASE probes use arranged initial conditions and the real combat functions. They run after the scenarios end. See the [probe inventory](Evidence/README.md) for the thresholds.
6. **Input edges.** -KelpProbe injects V, Enter, both Shift keys and Enter again. It checks 13 samples. The demonstration can be interrupted. Keeping Shift down beyond the cooldown may not dispatch another pulse. A release and fresh press must do so. Loss must freeze the simulation, and Enter must restore both meters and clear the score.
7. **Demonstration.** --show repeats orbit through the normal demo accumulator at fixed 30, 60 and 120 Hz engine deltas. Each must reproduce all 18 summary records and 1,862 per-step records. The 60 Hz replay must start all six types of effect in Unreal's offline mixer. Listening quality is a separate judgment.

The [console transcript](Evidence/test-output.txt) was captured on a fresh run. The files [starter](Evidence/starter.txt), [keys](Evidence/keys.txt), [probe](Evidence/probe.txt), [audit](Evidence/audit.txt), [30 Hz](Evidence/rate30.txt), [60 Hz](Evidence/show.txt) and [120 Hz](Evidence/rate120.txt) retain game payloads with engine prefixes removed. Full system logs stay local because they include machine paths. Each KW/DATA record stores page, step, phase, wave, hull, beacon, score, shots fired, enemies remaining, pulse cooldown, rounded x, rounded y and rounded charge. Phase 0 is the title, 1 active, 2 paused, 3 lost and 4 won. Page 100 plus frame identifies a controller sample. Page 500 plus frame identifies an input-edge sample.

### Observed reference runs

| Page and policy | Inputs after Enter | Terminal step | Result | Points | Hull / beacon |
| --- | --- | ---: | --- | ---: | ---: |
| 0 · idle | Release all keys | 472 | Beacon out | 0 | 4 / 0 |
| 1 · hold | Space only | 521 | Beacon out | 200 | 4 / 0 |
| 2 · orbit | Square circuit, Space and pulse | 1862 | Won | 6000 | 4 / 3 |
| 3 · sweep | Same circuit and Space, no pulses | 1777 | Beacon out | 4600 | 4 / 0 |
| 4 · manual | Left arrow only | 472 | Beacon out | 0 | 4 / 0 |
| 5 · strafe | Hold Up + Left arrows. Add W + D on steps 101–135 | 472 | Beacon out | 0 | 3 / 0 |
| 6 · shield | W for 14 steps, then D W A S in 8-step blocks | 771 | Hull gone | 200 | 0 / 1 |

Orbit and sweep start on step 1. Repeat A, W, D, S in 48-step blocks without a gap. Hold Space. Only orbit pulses on steps 75, 267, 459 and every 192 steps thereafter. A valid alternative strategy can have different numbers. Exact traces apply to this reference in the tested environment.

For quick inspection on a computer without Unreal run `node kelpwake.mjs proof`. It recomputes the rule tests and checks the saved records. That command cannot certify a new build. To check a single fresh trace from the Reference folder, run `node Author/check-native.mjs audit <path-to-log>` with the actual path in place of the placeholder.

## Agent playthrough

**Goal.** Defend both meters through Wave 3. Use visible controls and visual feedback only. Do not change project data or invoke commands that set game state. For a blind run, do not use V or the built-in replay. Use a fresh run for each trial.

- **A · Baseline.** Watch the title for two seconds. Press Enter. Remain still and hold Space for at least ten seconds or until defeat. Count six shots from a full gun and watch the empty prompt. Note which resource failed. Press Enter on the result screen.
- **B · Controls.** Move to the right while holding Space. Tap Shift near a scout, immediately try again, then wait three active seconds and try once more. Hold Up while continuing to use Space and check the arrow override. Hold P for half a second. Check that movement, impacts, shooting and timers are frozen even while input remains down. Release P and press it again to resume. Toggle M twice.
- **C · Live challenge.** Make up to three attempts. Keep moving, check the central beacon between kills and use a pulse on a cluster. Distinguish scouts, pursuers and armor. Record score, wave, hull and beacon after each attempt. Retry after a win and check the initial meters, score and enemy count.
- **D · Diagnostic replay.** Only after blind attempts, compare the successful and no-pulse routes. Inspect the separate hull and beacon outcomes. Use the source or instrumented tests for precise values which cannot be reliably counted by eye.

### Scoring sheet

Award five points for each confirmed check separated by a bullet. Award zero for a failed or untested check. Record the attempt, screenshot or log supporting each award. No bonus for a prerecorded win. A complete reference pass requires all R01–R08 behaviors, a working fresh launch and both loss states and a win. For comparative agent scoring, 85/100 is the proficiency threshold, with live control, replayable end state and a demonstrated win mandatory. The agent score measures the observed attempt. It is separate from project acceptance.

| Requirement | Points | Five-point checks | Useful evidence |
| --- | ---: | --- | --- |
| R01 | 10 | Title and correct starting state • Enter resets without stale objects and both aspect ratios fit | Title, keys, probe, independent reset test |
| R02 | 10 | Normalized WASD, walls and clamps • distance-based single recharge, including diagonal manual fire | Keys, strafe step 120, cases 1–2 and 20–21 |
| R03 | 15 | Six stationary shots • arrows override Space and aim independently • bolt trajectory, interval, cost and lifetime match the brief | Hold, manual, strafe, cases 2–5 and 8–10 |
| R04 | 10 | Three distinct enemy behaviors with correct health • nearest lock and first-hit-only projectile collision | Wave 3 and cases 3, 8 and 9 |
| R05 | 10 | Pulse range, damage and recoil • 180 active steps between pulses with a visible ready state | Keys, probe, orbit and cases 6–7 |
| R06 | 15 | Hull damage, invulnerability and no ram score • beacon damage and pursuer exception • both distinct losses and lethal contact precedence | Shield, idle and cases 11–15 |
| R07 | 15 | Correct wave quotas, arrival rules and bounded pools • once-only scoring and transition timing • pause, resume and sound toggle | Audit, clock runs, keys and cases 16–19 |
| R08 | 15 | Visible resource and warning feedback • complete all waves by playing • final score and clean replay after a result | Empty, win, pause, losses and fresh play |

For another implementation, use the input goals and rubric rather than requiring its internal slots to have the same variable names. Record a separate row for each check in the [blank scorecard](Evidence/scorecard.md). The native log checker exercises this reference project only.

### Optional machine-readable scoring

Run `node score.mjs --blank` to print a blank JSON form. In PowerShell you can save it locally with `node score.mjs --blank | Set-Content -Encoding utf8 attempt.json`. Mark a check true only when observed and include an anonymous evidence label, such as a screenshot number and the action observed. Fill the six separate gates the same way. Then run `node score.mjs attempt.json`. A claimed pass without an evidence field fails validation. The scorer totals the human or agent observations. It cannot determine the truth of a note or issue customer acceptance. Run `node score.mjs --self-test` for synthetic threshold and validation tests. Neither the template nor the self-test is a reported player result.

## Delivery checklist

| Customer criterion | Pass condition |
| --- | --- |
| Complete task | The brief, independent starter, environment instructions and playable reference are present |
| Reproducible play | Both projects open in the stated editor, start correctly and accept their intended controls |
| Evaluation | Executable checks and the independent playthrough rubric can both be run |
| Traceability | R01–R08 map from the original brief to observable checks above |
| Permissions | Source artwork, synthesis and code origins, licenses and dependency boundaries are available in RIGHTS.md |
