# Working on Ameagari

The scene uses metres and a Y-up coordinate system. The entrance is centred at X = 0, Z = 0. Positive Z points toward the road. Negative Z leads into the shop. The player can explore the shop, both sides of the road and the alleys around the building.

## Where to make changes

| Module | Responsibility |
| --- | --- |
| [main.js](../src/main.js) and [template.html](../src/template.html) | Startup, quality settings, interface and PNG export |
| [world.js](../src/world.js) | Near and far cameras, mirrored view and local reflection probes |
| [distance.js](../src/distance.js) and [town.js](../src/town.js) | Elevation mesh, snow, haze, HDR sky, houses and trees |
| [light.js](../src/light.js) and [trace.cpp](../tools/trace.cpp) | Spherical harmonics, probe sampling and offline light transport |
| [ground.js](../src/ground.js), [groundShader.js](../src/groundShader.js) and [groundTextures.js](../src/groundTextures.js) | Road geometry, wear masks, puddles and reflections |
| [store.js](../src/store.js), [store-interior.js](../src/store-interior.js) and [store-art.js](../src/store-art.js) | Shop shell, automatic doors, merchandise and printed artwork |
| [props.js](../src/props.js) and [conductors.js](../src/conductors.js) | Vehicles, vending machines, bikes, poles and overhead lines |
| [lens.js](../src/lens.js) | HDR exposure, contact shadows, bloom, lens distortion and grain |
| [walk.js](../src/walk.js) and [tour.js](../src/tour.js) | Player motion, collisions, controls, viewpoints and the guided route |

Run commands from the repository root. If you prefer Bun, use `bun install --frozen-lockfile` followed by `node build.mjs`. Rebuild after editing and refresh the local file. The generated HTML and test outputs are ignored by Git.

## Verify a build

```sh
npx playwright install chromium
npm run build
npm test
```

The test opens the built file in an offline Chromium context. It checks for external requests and runtime errors, samples 4,693 points along the guided route, walks through the doors, tests shelf collisions and exposure, switches quality modes and checks PNG export. Six screenshots are written to `checks/`. The artwork uses system fonts, so text may vary slightly across operating systems.

To inspect a local build, append `#inspect` to its file URL and run `app.stats()` in the browser console. It reports the camera position, exposure, frame rate, render size and draw calls. Move while measuring performance. The renderer reduces its refresh rate after 6.5 seconds of inactivity.

## Rebuild the lighting

The checked-in probe volume covers the shop and forecourt at a fixed time of day. Moving doors, flags and clouds do not trigger a new bake. Recompute the probes after significant changes to geometry, emissive surfaces or the sky.

With Playwright Chromium and a C++17 compiler installed, run the following on macOS or Linux.

```sh
npm run bake
npm run build
```

The baker writes temporary geometry and a compiled tracer to `.light/` and replaces `src/irradiance.js`. The default is 1,024 paths per probe, doubled near the shop. For a faster iteration, run `SAMPLES=96 npm run bake`. Use the default settings for the final bake.

## Regenerate terrain and sky data

Normal builds use the compressed files in `src/`. To recreate them, install curl and download the 4K Radiance HDR versions of [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06_puresky) and [Qwantani Dusk 2](https://polyhaven.com/a/qwantani_dusk_2_puresky) to the repository root.

```sh
node tools/terrain.mjs elevation src/elevation.js
node tools/sky.mjs kloppenheim_06_puresky_4k.hdr qwantani_dusk_2_puresky_4k.hdr src/sky-data.js
```

The terrain tool downloads and caches 48 elevation tiles. The sky tool extracts cloud detail and low-frequency illumination from the panoramas. Run the lighting bake and build again after changing either dataset. See [data sources and credits](../NOTICE.md).

## Record a walkthrough

With the built HTML, Playwright Chromium and FFmpeg with libx264 available, run the following.

```sh
node tools/record.mjs Fuji.html Walk.mp4
```

The script advances the same route in fixed time steps, captures the canvas at 2560 × 1440 and writes a silent 1920 × 1080 H.264 video at 30 fps. Choose a new output name if the file already exists.
