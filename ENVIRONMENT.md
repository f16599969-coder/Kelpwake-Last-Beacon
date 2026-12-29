# Running and editing Kelpwake

## Recorded environment

| Component | Verified configuration |
| --- | --- |
| Operating system | Windows 11 Pro for Workstations x64, build 26100 |
| Engine | Epic installed Unreal Editor 5.9.0, changelist 61469031, Release-5.9 |
| Rendering | Direct3D 12, NVIDIA RTX 5070 Ti, driver 610.74 |
| Host | AMD Ryzen 7 9800X3D, 32 GB installed memory |
| Test runner | Node.js v26.15.0 x64, built-in modules only |
| Optional authoring | Engine Python for asset builds, Python 3.12.10 standard library for effects, npm 11.21.3 with @napi-rs/canvas 0.1.100 for PNG regeneration |

These are the tested versions and hardware. Other engine versions, mobile, Linux and packaged builds have not been certified. A 5.9 content package may fail to load in an earlier editor. Use a local installation of UE with the included Enhanced Input, Python Editor Script, Editor Scripting Utilities and Blueprint Toolsets plugins available. Play uses the serialized Blueprints and installed engine. The Python and graph toolsets are editor-side authoring dependencies. The project has no C++ module to compile.

Extract into a writable folder with a short path, for example C:\Games\Kelpwake. Keep Starter and Reference as separate projects. They use the same virtual Unreal asset names. Windows may hide file extensions.

## Minimal launch

From the root folder in PowerShell, set the actual engine path and use one of these two routes.

```powershell
$UE = 'C:\Epic\UE_5.9'
node kelpwake.mjs play $UE
```

Or use the engine directly, with no Node requirement.

```powershell
& "$UE\Engine\Binaries\Win64\UnrealEditor.exe" "$PWD\Reference\Kelpwake.uproject" -game -windowed -ResX=1280 -ResY=720 -d3d12 -culture=en
```

Substitute Starter for Reference to open the initial exercise. For the full project, focus the play window, press Enter once, then move and shoot. Press V on the title to watch a run. To show the demo from startup, add -KelpDemo to the full project command. A demo started from the command line closes the game after the end card. A demo launched by V returns to the title. Pressing Enter during either starts a new human-controlled round.

The launcher sets UE_SKIP_UBT_SDK_SETUP=1 only for its own editor child, since this route runs an installed, content-only game. It does not install toolchains, compile an engine or package an executable. The plain editor may report unavailable platform packaging SDKs on a machine without those tools. Play and the recorded checks use no packaged target.

## Layout

Both DefaultEngine.ini files resolve the entry level from the installed engine at /Engine/Maps/Entry. The project game mode is /Game/Shallows/BP_Watch. Its HUD is BP_Kelpwake and the default pawn is unset. See the Event Graph during play. No map copy or engine binaries are distributed.

| Editable group under Reference/Author/Graphs | Role |
| --- | --- |
| ShipEvents, Pilot, Showcase | Engine events, input, pause latch, simulation accumulator and demonstration |
| Rounds, Movement, Ballistics | Setup, enemy pool, wave schedule, motion, aim, bullets, pulse, contacts and scoring |
| Brush, World, Sonic | Canvas scale, sprite drawing, numbers, HUD, effects and sound dispatch |
| TestFlight, KeyTest, Edges, Limits | Input replays, controller injection, detailed logging and isolated boundary checks |

Starter has its own Lab graph. Reference includes 45 gameplay, presentation and test functions plus the event graph. Normal play uses an accumulator at 60 Hz, limiting a single frame contribution to 0.1 seconds to avoid an unbounded backlog after a stall. Simulation uses a six-enemy pool and a nine-shot ring. Visual animation uses a separate clock. The audit advances discrete steps independently of draw rate.

## Fresh verification

```powershell
node kelpwake.mjs test $UE --capture --show
```

The launcher runs projects one at a time in separate offscreen processes and allows up to eight minutes each for cold startup. It uses the engine defaults selected by the project. It runs with Direct3D 12. The controller and accelerated checks operate silently with 60 Hz fixed engine deltas. With --show, the live accumulator is exercised at fixed engine deltas of 60, 30 and 120 Hz. A 30 FPS wall-clock cap limits resource usage. These are simulation cadence tests, independent of the physical monitor refresh rate. Only the 60 Hz replay uses -DeterministicAudio through the non-realtime mixer. It checks voice creation without playing on speakers. The --capture flag requests reference screenshots. The starter always takes one. Look under each project's Saved/Screenshots/WindowsEditor. A fresh QA directory contains raw logs and filtered traces. Do not share the raw logs because Unreal can include local paths.

A first launch may take longer while shaders and caches initialize. Tests use the installed engine data pack and a local cache. With the local FileSystem cache the installed editor reported a deprecation warning recommending Zen. No Blueprint compiler warnings or runtime script errors were logged. This is an editor cache choice and can be revisited for future engine versions. For very long home paths, set KELP_DDC to a writable, short, absolute path before running. Use the same engine installation for all commands. If the proof check passes but a live check fails, inspect the fresh run's failing command and log. The proof check does not open the projects.

## Optional regeneration

Native Blueprints are ready to edit. For text-first changes, work in a **separate copy**. A graph build replaces the functions declared in Author/recipe.json, retaining unrelated definitions already in the asset. Change inputs in the text or in the editor and decide which copy is authoritative before rebuilding.

To recreate the art from the supplied drawing code in the Reference project, run npm ci --ignore-scripts from its Author directory and then node paint.cjs. This optional step needs the npm packages or an existing local cache. The scripts draw their own letterforms and do not require system fonts. To generate the six source effects run python foley.py with Python 3.12 in the same directory. The PNG and WAV files are already included. The starter reuses its listed subset of PNG files.

For a clean text-to-asset rebuild make a new project copy containing Kelpwake.uproject, Config, Author, SourceArt, and SourceFX when present. Create empty Content and Saved folders in that new copy. From the copy's project directory run the following commands. Use fresh copies rather than overwriting edited graphs.

```powershell
$Editor = "$UE\Engine\Binaries\Win64\UnrealEditor-Cmd.exe"
$Project = "$PWD\Kelpwake.uproject"
$Common = @('-run=pythonscript','-Unattended','-NoP4','-NullRHI','-NoSound','-NoLiveCoding','-NoShaderCompile','-NoAnalytics','-NoAutoReimport','-NoAsyncTextureCompilation','-NoAsyncAssetCompilation','-culture=en')
& $Editor $Project @Common "-script=$PWD\Author\import_art.py"
if ($LASTEXITCODE) { throw 'Import failed' }
& $Editor $Project @Common "-script=$PWD\Author\build.py"
if ($LASTEXITCODE) { throw 'Graph build failed' }
```

The importer selects the built-in PNG and WAV factories to preserve relative source paths, avoiding machine-specific Interchange metadata. The reference art script also draws the starter label as a source file. The reference HUD never uses it. Reimporting the whole PNG source directory can add this unused label to a regenerated Reference asset set. Script output goes to Saved/Assembly. Verify the warnings list and re-run the tests after any change. Serialization GUIDs, cache contents and timestamps can differ between editor builds. Check behavior rather than expecting serialized packages to hash identically.
