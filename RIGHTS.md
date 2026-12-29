# Rights for original Kelpwake materials

Created for this exercise by XiaomanMotionAI with AI assistance. The following permission applies to original materials supplied by the provider to the extent the provider controls those rights.

Upon paid fulfillment of this order the commissioning client receives a non-exclusive license to reproduce, store, annotate, modify, adapt, translate and create derivative works of the original project and its parts for the commissioned use. This expressly covers dataset preparation, commercial and noncommercial AI model training, fine-tuning, benchmarking, testing, evaluation, and use of adaptations for those purposes. The commissioning client and those processing the materials on its behalf may exercise these rights within that scope. The client and designated reviewers may run, inspect, copy and test the submission during evaluation before settlement.

This grant covers original task text, gameplay designs and implementation, Blueprint graph definitions, authored Unreal project content, original generated textures, original synthesized effects, custom glyphs, tests, documentation, screenshots and measured data where supplied. No exclusivity or guarantee of copyright subsistence in AI-generated elements is asserted.

The Unreal Engine editor, engine code, built-in tools, engine map and third-party software remain under their respective licenses and are outside this grant. Obtain those separately from their publishers. This project includes no engine installer, source distribution or copied engine example. For model training, use the original task, graphs, generators, art, audio, logic, traces and documentation. Keep any third-party tools and their code out of training inputs.

The starter contains only the setup and a subset of the original material. Its editor scripts call APIs provided by your separately installed Unreal Editor. See the [Epic Unreal Engine Agreement](https://www.unrealengine.com/eula/unreal?lang=en-US).

## Provenance

| Component | Origin and permission |
| --- | --- |
| Brief, evaluator rubric, playtest notes and launch/check scripts | Original to this exercise. Covered by the client grant above |
| Starter and Reference Unreal assets | Created for this project from the supplied source data. The graph assembly uses the built-in Blueprint Toolsets of a locally installed UE 5.9.0. Project payloads contain references to engine classes. The engine installation and /Engine/Maps/Entry are not in the package |
| All T_ textures, icons and custom lettering | Drawn with authored paths, primitives, gradients and seed-based placement in Reference/Author/paint.cjs. The Starter receives its subset directly. No imported art packs, font files, game screenshots from other titles or stock content |
| Six S_ effects | Reference/Author/foley.py generates 48 kHz 24-bit mono PCM using deterministic noise, envelopes and oscillators in the Python standard library. The WAV files are provided. No recorded samples or music |
| Screenshots and numeric evidence | Produced in this project's local Unreal sessions. Only program outputs and filtered game records are provided. No customer production inputs or unfiltered machine logs |
| Optional PNG authoring tool | [@napi-rs/canvas 0.1.100](https://www.npmjs.com/package/@napi-rs/canvas/v/0.1.100) uses the [MIT license](https://github.com/Brooooooklyn/canvas/blob/main/LICENSE). Its npm package includes the upstream notice in LICENSE. The lockfile pins it. No package code or binary is redistributed |
| Optional companion and build/check scripts | Original HTML, CSS and JavaScript. The single file embeds only our 34 gameplay PNGs, 6 sound effects and rule model, all under the same client grant. The separate browser smoke test uses a locally installed [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE) (Apache-2.0) and browser. Neither is redistributed |
| Other external prerequisites | [Node.js license](https://github.com/nodejs/node/blob/main/LICENSE) for optional tests and launch. [Python license](https://docs.python.org/3/license.html) for optional source regeneration. Both runtimes are obtained separately |

The original assignment concerns a fictional marine setting. Projects, tests and the presentation use no live credentials, customer records or private images. The independent model and media sources are plain files and can be evaluated without copying an engine installation. See SHA256SUMS.txt for a file-by-file source inventory.
