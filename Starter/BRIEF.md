# Kelpwake · Last Beacon
## Candidate brief

Build a medium-difficulty, top-down shooter in Unreal Engine 5.9. At night a skiff defends a reef beacon against three groups of hostile rays. A still skiff can fire six times. Movement charges its gun. The pilot must choose when to leave the beacon, when to aim by hand and when to spend a wide pulse.

Use the independent Chart Room starter or its original art. Keep the whole round in a single fixed overhead view. You can implement the game with native Blueprints or C++. Supply editable project files and a standalone-editor play route on Windows. Keep all player-facing instructions in English. Give a reviewer a way to repeat a run. No login, paid service or external content is required.

## Rules and acceptance targets

Use logical 1280 × 720 coordinates, origin at the top left. The positive y axis points down. Run gameplay at 60 simulation steps per second. The instructions below define one task. Details labeled as presentation choices are flexible.

### R01 · Launch, start and reset

Open to an idle title with the objective and controls. Enter begins Wave 1 with score 0, five hull points, five beacon points, 300 gun charge, a ready pulse and no old projectiles. The skiff starts at (640, 485) facing up, the beacon at (640, 365). Two live scouts start the first wave. Enter on a result screen must restore that initial state without reopening the program. Letterbox as needed so the full field, HUD and prompt fit both 1280 × 720 and 1024 × 768.

### R02 · Swim to recharge

WASD moves the skiff at five logical units per step. Normalize diagonals. Keep the skiff center inside x = 71…1209, y = 118…613. Recharge by the distance actually moved, once per step, capped at 300. Pushing into a wall without moving restores nothing. Charge before checking whether the gun can fire.

### R03 · Fire

Hold Space for automatic fire. A nonzero arrow direction aims and fires independently and takes priority over Space, including diagonals. A shot costs 50 and has a 15-step interval. A bolt starts 21 units down the barrel, travels straight at 12.5 units per step and expires after 90 steps or outside x = 20…1260, y = 76…656. Remove it on the first hit. Shots, pulse and movement must work together.

### R04 · Threats and targeting

| Ray | Appears | HP | Destination | Speed per step | Kill points |
| --- | --- | ---: | --- | ---: | ---: |
| Coral scout | All waves | 2 | Beacon | 1.65 + 0.26 × wave | 100 |
| Purple pursuer | Waves 2–3 | 3 | Skiff | 2.96 | 200 |
| Gold armored ray | Wave 3 | 5 | Beacon | 1.70 | 300 |

Track the nearest live enemy by center distance. Equal distances favor the lower active slot. With no target retain the last aim. Manual aim suppresses the lock indicator. Update heading before each shot. Bolts never home after firing. A bolt does one damage within radius 27, or 37 against armor. A single bolt must never hit two targets. Give each type a distinct shape and show remaining health.

### R05 · Pulse

A fresh press of either Shift sends a visible pulse centered at the skiff. All rays within 210 units inclusive take two damage. A survivor recoils at 1.2 units per step while stunned. Set stun to 30, decrement just before each enemy move, then choose recoil or pursuit. Pulse costs no gun energy and becomes available after 180 active steps. Holding Shift may trigger only once until released. Show a ready state and a cooldown meter.

### R06 · Impacts

Within 43 units of the skiff, consume the enemy. Lose one hull point unless inside a 48-step protection window started by the previous damaging contact. Other enemies in that window also disappear without points. Otherwise, a beacon-seeking ray within 50 units of the beacon consumes one beacon point and disappears. Pursuers pass the beacon. Resolve skiff contact before beacon contact. Award kill points only for weapon damage. Either meter at zero means immediate loss, including the last contact of the last wave.

### R07 · Timing, waves and scoring

Use 8, 12 and 16 rays. Each wave starts with two. Then add one every 60, 49 or 38 steps respectively until the wave quota is exhausted. Use at most six active rays and nine bolts. For entrant number n starting at zero, use angle a = 137.5n + 37w + 5 degrees, where w is the wave number. Spawn at (640 + 543 cos a, 365 + 235 sin a). In waves 2 and 3 every n with remainder 1 on division by three is a pursuer. In wave 3 remainder 2 is armor. Others are scouts. Keep rays within x = 59…1221, y = 107…623. Allow a 17-step destruction flash to finish before reusing its slot.

A wave ends after its entire quota has been removed. Award 200 × wave once, keep gameplay active over a 100-step intermission, then clear old bolts and begin the next wave or show victory. No health restoration between waves. P toggles pause and resume on separate presses. While paused freeze movement, timers, scores, damage and waves. M toggles future sound effects independently.

### R08 · Readable outcomes

Always display hull, beacon, wave, score, remaining gun energy and pulse readiness during play. Signal an empty gun, damage, incoming wave and outcome. Differentiate hull loss, beacon loss and victory. Show the final score and Enter to replay. The run should punish remaining stationary but be beatable without cheats. Supply a repeatable successful route and a contrasting failure. Include a design note, test procedure and provenance of all additions.

## Step order and scope

Read input, apply pause or start, decrement timers, spawn if due, move and recharge, acquire aim, pulse, fire, move enemies, advance bolts, resolve impacts, then test for loss before awarding completion. Enemy slots are filled lowest index first. Timers count simulation steps, independent of display refresh. Art direction and optional replay UI are presentation choices. Single player, one arena and three waves complete the assignment.

Use original or appropriately licensed work suitable for AI training, evaluation and modification. Keep any credits and licenses with your submission. Exclude personal or production information and credentials.
