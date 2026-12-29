# Optional browser companion

Save [the complete HTML file](../docs/index.html) and open it in a current browser. The game, textures and effects are embedded in the file. It works offline and stores no player data.

Press Enter or Start dive. Hold Space to auto-fire while moving with WASD. Arrow keys override auto-aim and shoot. Tap Shift for a pulse, P to pause and M to toggle sound. Press V on the title to see a winning run. Leave a demo with Enter and start from the first wave. On a touch screen, turn the device sideways, drag on the left to move and fire, drag on the right to aim and tap Pulse. A browser may require a gesture to enable sound.

This convenience view shares the independent JavaScript model, PNGs and WAVs. It has its own Canvas drawing, browser input, focus pause and audio scheduling. Use the native Blueprint reference, keyboard and Unreal test runner when grading the assignment. The HTML file is excluded from the candidate-only package.

## Rebuild

Run these commands from the full project root using Node 26.15.0. The first compares the embedded file to source. The second overwrites only the generated HTML in a working copy.

```powershell
node Preview/build.mjs --check
node Preview/build.mjs
```

## Optional browser verification

The separate [script](smoke.cjs) requires playwright-core 1.62.1 on the Node module path and a separately installed Chromium-compatible desktop browser. No Playwright dependency is needed by the Unreal test runner or for normal play. With $Browser set to your browser executable and NODE_PATH set for the optional dependency, run the following from the extracted root.

```powershell
node Preview/smoke.cjs $Browser
```

The [recorded result](../Evidence/companion.txt) came from headless Microsoft Edge with output muted. This test checks browser inputs, including emulated touch controls and a pointer drag, layout at two phone sizes, asset decoding, the final score and absence of HTTP traffic by the page. It cannot certify physical devices or speaker quality.
