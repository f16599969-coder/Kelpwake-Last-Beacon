# Kelpwake · Last Beacon

![A skiff fires during Wave 3 while a stunned armored ray recoils](Evidence/beacon-hit.png)

**One medium-difficulty Unreal Engine game development task.** Move to charge your gun, fire through an approaching shoal and choose when to spend a pulse. Protect both the skiff and the lighthouse through 36 threats. A ship parked over the beacon can run out of charge or lose its own hull.

## Start here

| If you want to… | Open or run |
| --- | --- |
| Play the actual Unreal solution | Open [Reference/Kelpwake.uproject](Reference/Kelpwake.uproject) in UE 5.9, choose Play in New Editor Window, focus the game, then press Enter |
| See how to win | Press V from the title. The game plays a full run using normal movement, shots and the pulse |
| Assign the task without the answer | Supply only [Starter](Starter), or the standalone starter archive |
| Check the evidence offline | Run `node kelpwake.mjs proof` under Node 26.15.0 and inspect [the test record](Evidence/README.md) |
| Try the controls without installing UE | Open [docs/index.html](docs/index.html) locally in a browser. This optional companion uses the JavaScript rules, art and sounds. Use the native project for acceptance |

**Version 1.1.0** keeps the original 40-file exercise intact. The reference adds a six-cell charge meter, distinct damage indicators, an invulnerability shield and a stun signal. Validation now includes individual simulation steps, boundary cases and three fixed engine deltas.

## Separate the exercise from the solution

- **For a candidate**, give them just the [Starter](Starter) folder, including the [assignment](Starter/BRIEF.md). It opens to the Chart Room and includes the art, a game mode and coordinate helpers. It contains no completed combat logic.
- **For the evaluator**, [Reference](Reference) contains the complete native Unreal project. The [test guide and scoring sheet](EVALUATION.md) cover both a manual agent playthrough and machine checks. Keep them separate from the candidate materials.
- **To inspect evidence without Unreal**, open the [title](Evidence/title.png), [Chart Room](Evidence/chart.png), [pause](Evidence/pause.png), [empty gun](Evidence/empty.png), [beacon loss](Evidence/loss.png), [hull loss](Evidence/hull.png) and [win](Evidence/win.png). Read the [actual test output](Evidence/test-output.txt).

## Play on Windows

Use Unreal Editor 5.9.0 for Windows x64. Each folder has its own Kelpwake.uproject. Open the one under Reference and use Play in New Editor Window. The empty editor viewport is normal. The HUD draws the game during play.

The optional Node launcher also opens the game directly. From this folder use PowerShell and set the first line to your local engine installation. No npm install is required for play or tests. If you need an integrity check, run node verify-integrity.mjs on a fresh extraction before the following launch.

```powershell
$UE = 'C:\Epic\UE_5.9'
node kelpwake.mjs play $UE
```

| Key | Action |
| --- | --- |
| Enter | Launch a fresh dive, retry after a result or take over with a new run during a demo |
| V on the title | Watch a complete, live, 31-second winning route |
| WASD | Move and charge. Pushing into a wall gives no energy |
| Space | Fire toward the nearest hostile |
| Arrow keys | Aim and fire independently, including diagonal directions |
| Either Shift | Release a 210-unit pulse. Recharge takes three seconds |
| P and M | Toggle pause and effects, respectively |
| Alt+F4 | Close the standalone window |

**First dive.** Hold Space and steer left, up, right and down around the beacon. Keep the gun meter full by moving. The purple rays follow you. Save a pulse for a pack, or for an armored ray one hit away from the beacon. The pulse centers on your skiff.

## Verify

```powershell
node verify-integrity.mjs
node kelpwake.mjs starter $UE
node kelpwake.mjs demo $UE
node kelpwake.mjs test $UE --capture --show
node kelpwake.mjs proof
```

Check file hashes on a fresh extraction before opening the editor if you need byte-level verification. Launching the starter and demo is optional. Close the starter window after inspecting it. The demo closes on its own unless you take control. The test command runs the starter, two controller sequences, seven deterministic scenarios, 21 isolated boundary checks and, with --show, three clocked replays. The 60 Hz replay uses offline audio. It exits nonzero if a required check fails. Proof mode runs the independent rules and compares archived traces without launching Unreal.

## Review map

| Item | Location |
| --- | --- |
| Original requirements and starting files | [Candidate brief](Starter/BRIEF.md) · [Starter guide](Starter/README.md) |
| Exact environment and project structure | [Setup and rebuild](ENVIRONMENT.md) |
| Automated checks, manual play and rubric | [Evaluation](EVALUATION.md) · [Evidence](Evidence/) |
| AI-assisted development and playtest feedback | [Iteration record](DESIGN.md) |
| Origin, permissions and dependencies | [Source and rights](RIGHTS.md) · [Integrity manifest](SHA256SUMS.txt) |

The starter and reference use editable Unreal Blueprints. Play requires no server, asset downloads, external account or project-specific compiler. The optional single-file [browser companion](Preview/README.md) can be used for orientation. It does not execute Unreal, grade a candidate or replace engine verification. The deliverable is an editor project with its sources. No engine binaries or packaged EXE are distributed.
