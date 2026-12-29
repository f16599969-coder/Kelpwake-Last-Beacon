# Chart Room · Unreal Engine 5.9 starter

Start with [the candidate brief](BRIEF.md). This project opens to an intentionally static skiff on a reef so you can verify that the art, canvas and game mode load. Gameplay is your task.

On a Windows x64 PC with Unreal Editor 5.9.0 installed, for example in C:\Epic\UE_5.9, open PowerShell in this folder and run the following command. Adjust the installation path if necessary.

```powershell
& 'C:\Epic\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe' "$PWD\Kelpwake.uproject" -game -windowed -ResX=1280 -ResY=720 -culture=en
```

Open Kelpwake.uproject in the editor to work. Use Play in New Editor Window or Standalone Game. The editor viewport before play contains an empty engine level. The HUD draws the game during play. Close the play window with Alt+F4.

- Content/Shallows/BP_Watch sets the HUD class and removes the default pawn.
- Content/Shallows/BP_Kelpwake provides PlaceCanvas, Stamp, Plate and the event graph. The board fits a 1280 × 720 logical rectangle. Stamp takes a texture, center position, width, height, clockwise angle and opacity.
- SourceArt provides 13 original PNGs and Content/Tide the corresponding editable textures. Skiff, Scout, Gale and Armor point right at zero degrees. Use transparency padding consistently when sizing them.
- Author contains editable text for the starting graphs and optional editor scripts. The project opens with the native assets already present. Edit the Blueprints directly or edit the text and rebuild in a separate working copy. Rebuilding replaces listed graph definitions.

Begin by replacing the fixed skiff position in the Draw HUD event with two state variables. Bind keyboard input to a controller. Keep simulation outside of drawing, then implement movement before adding waves.

Keep this directory separate from any other project named Kelpwake. Do not merge their Content folders. See LICENSE.md for the supplied materials.
