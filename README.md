# Ameagari · After the Rain

A first-person walk to a Japanese convenience store beneath Mount Fuji, built with Three.js and WebGL 2.

![Sunset on Mount Fuji above AOBA MART, with the shop lights reflected in the wet road](docs/fuji.jpg)

**[Download Fuji.html](https://github.com/TensorFace/ameagari-fuji/releases/latest/download/Fuji.html)** · [Watch the 39-second walk](#the-walk) · [Six views of the scene](docs/views.jpg) · [Build from source](#build-from-source)

Open the downloaded file in a desktop browser and press **T** for a 39-second walk. Everything runs locally, including the terrain, lighting and textures. No server or internet connection is needed.

## The walk

https://github.com/user-attachments/assets/18a6ca9a-e4cf-44a4-82ac-89f720e5dcfb

*39 seconds · Recorded in Three.js · No audio* · [Download the 1080p video (MP4, 39 MB)](https://github.com/TensorFace/ameagari-fuji/releases/download/v1.0.0/Walk.mp4)

Start across the road as the last sunlight reaches the snow on Mount Fuji. Cross at the zebra stripes, pass the vending machines and walk through the sliding doors at AOBA MART. From the drinks aisle, turn around to see the street through the glass.

Try taking the same route twice. On the second pass, look down. The lettering on the storefront breaks up in the rough asphalt, sharpens in deeper puddles and ripples underfoot.

| Control | Action |
| --- | --- |
| **T** | Start or stop the guided walk. Move or look around to take over. |
| **W A S D** · **Shift** | Walk · move faster |
| **Drag** or **arrow keys** | Look around |
| **Click** · **Esc** | Enter or leave free look |
| **Scroll** · **F** | Change field of view · toggle fullscreen |
| **1 – 6** | Jump to the street, crossing, parking lot, vending machines, entrance or aisles |
| **H** or **?** | Open the controls, change quality or save a clean PNG |

On a touchscreen, move with the left thumbstick and swipe to turn. Landscape works best. The controls panel is in Simplified Chinese, and the shop signs are in Japanese.

## Rendering the scene

- **The mountain** uses 48 elevation tiles from Japan’s Geospatial Information Authority. Snow coverage follows height, slope and the folds in the terrain. The mountain’s proportions are adjusted for the view over the shop roof.
- **Indirect light** comes from 65,208 directional probes spaced half a metre apart. A C++ path tracer bakes up to three diffuse bounces for the fixed dusk lighting. The browser samples the result with three 3D textures.
- **Wet asphalt** combines a real-time reflected view with roughness, worn paint, tyre marks and surface normals. Car paint and glazing use local reflection probes captured at startup.
- **The camera** sits 1.6 metres above the ground. A floating-point HDR pipeline meters the image as you walk indoors, then tone-maps it for an sRGB display. Subtle head motion, barrel distortion and grain finish the shot.

![Six in-engine views, from the pedestrian crossing to the view back out through the doors](docs/views.jpg)

## Build from source

Use Node.js 22 or later. The terrain, sky and baked light data are included.

```sh
git clone https://github.com/TensorFace/ameagari-fuji.git
cd ameagari-fuji
npm install
npm run build
```

Open `Fuji.html` in a browser with hardware acceleration, WebGL 2 and floating-point render targets. On slower hardware, press **H** and click the quality button twice to switch from **Auto** to **Performance**.

See the [development guide](docs/development.md) for the scene layout, offline tests, lighting bake and video capture.

## License and credits

[MIT](LICENSE) for the original project. Terrain data comes from the Geospatial Information Authority of Japan. The two HDR skies are by Greg Zaal and Jarod Guest at Poly Haven. See [credits and data sources](NOTICE.md) for attribution and terms.
