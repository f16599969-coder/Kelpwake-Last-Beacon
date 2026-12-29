# Design and playtest record

## What the task measures

A short run asks for movement, targeting, projectile simulation and competing priorities. The skiff can survive while the beacon falls. It can also absorb too many hits while protecting a healthy beacon. An evaluator can observe both failure modes in the first two waves. Three kinds of pressure and an optional manual aim keep the single arena readable.

## Iterations

| Observation from development | Revision | Recheck |
| --- | --- | --- |
| In the earliest rule prototype, staying still with automatic fire was too effective. | Limited the reserve to six shots. Recharge uses actual distance, so holding a direction against the wall cannot recharge. | Stationary Space loses on step 521 after six shots. The empty-state prompt tells the player how to recover. |
| One route was hard to evaluate from a winning screenshot alone. | Paired identical circuits with and without pulses. Kept exact inputs and an independently written numeric model. | With pulse the route wins on step 1862. Omitting the pulse loses on step 1777 with one threat remaining. |
| An early Enhanced Input test progressed during a held pause key. | Used rising-edge latches in the player path. Separated the mute toggle in the test sequence because releasing one simulated key flushes the controller's pressed state. | Final controller samples 136, 139 and 144 all report simulation step 21. The next press resumes. |
| A source review found a repeated recharge calculation in the manual-aim branch. | Moved energy recovery into the movement path only. Added a diagonal strafe input to both independent and native tests. | At step 120 the skiff is at rounded (711,414), with seven shots and 50 units remaining. |
| The outcome score was easy to miss behind the end card. | Drew the numeric score again inside the result panel, separated the two loss messages and strengthened the control legend. | Inspected native screenshots for all results and for a 4:3 pause state. |
| Early imports retained absolute workstation references in texture metadata. | Rebuilt from clean folders using the editor's direct texture and sound factories. | Relative source links and a second local folder launch were checked. |
| A reviewer needed a way to see the intended play without controlling the skiff first. | Added V for a live demonstration and Enter to begin a new player run. The demonstration feeds the same movement and combat functions. | The replay matched all 18 measured states. The offline mixer started all six effect types. |
| At some positions ten free diagonal steps summed to just under 50 energy. A fresh gun could wait an extra step. | Snap the charge to the nearest integer only within 0.00000001 units. Leave wall-limited distances intact. | Native cases 20–21 fire at 50 and refuse 49.999. The rule model also checks 35 origins and a partial slide along a wall. |
| A full-width damage flash alone did not identify the lost resource. A smooth gun gauge obscured the exact shot count. | Give each damaged meter a named alert and symbol, show the hull grace ring, mark stunned enemies, split the gun into six cells and count ready shots. | Compared [hull contact](Evidence/hull-hit.png), [beacon contact](Evidence/beacon-hit.png) and [empty charge](Evidence/empty.png) in native captures. |
| Sparse replay records could miss errors that cancel out before the next sample. | Record timers, every enemy's HP, stun and flash, and all nine projectile lifetimes on every audit step. Check exceptional states after the uninterrupted runs. | All 6,347 rows matched. The demo took 931, 1,862 and 3,724 fixed engine frames at 30, 60 and 120 Hz respectively. Each run advanced 1,862 simulation steps. |

## Additional playtest findings

A player does not have to match a single lucky pulse frame. In the independent model, each of five square routes (44 to 48 steps per side) cleared three waves for 18 initial pulse offsets (5 to 175 steps in increments of 10). The pulse repeats every four sides or 180 steps, whichever is longer. These 90 scripted variants demonstrate timing latitude for this strategy. They do not measure human win rates. The separate no-pulse control used the 48-step circuit and lost its beacon.

A review of [fixed-step simulation](https://gafferongames.com/post/fix_your_timestep/) informed the frame-delta checks. [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) informed the decision to pair colors with shapes, labels and sounds. All game logic, glyphs and artwork here were authored for this assignment. The references supply ideas only. No compliance certification is claimed.

## AI-assisted work

An AI coding assistant working for XiaomanMotionAI interpreted the broad Unreal shooter request, authored the new candidate brief, designed the gameplay and wrote the Blueprint graph text, vector drawing and effect generators, tests and documentation. The editor's local graph tools produced the serialized Blueprints. Iteration used real engine output, offscreen captures, control-state inspection and a separate JavaScript model. Original glyphs use drawn line segments and paths. No external generative image service, copied game assets, character likenesses, third-party recordings or external scoring service were used.

These observations come from development checks and scripted playthroughs. No independent human playtest or customer approval is claimed. Different players can find easier or harder routes. A successful replay is evidence that the route is feasible.

## Limits

The arena is a 2D plane drawn through Unreal's native HUD with sprite textures. There is no 3D exploration, online play or bundled engine. The reference targets desktop keyboard play. A console-stimulated input test verifies the engine's input path but cannot evaluate a physical keyboard's ghosting behavior. An external reviewer still needs to judge visual legibility, feel and the audible balance on their own device.
