# Ameagari · Credits and data sources

Original code, shaders, procedural artwork and scene design are covered by the
[MIT license](https://github.com/TensorFace/ameagari-fuji/blob/main/LICENSE).
The following data and libraries retain their own terms.

## Mount Fuji

Created by editing GSI Tiles (elevation tiles (Fundamental Geospatial Data Digital Elevation Model)).

[Geospatial Information Authority of Japan](https://www.gsi.go.jp/ENGLISH/page_e30286.html)
· [Elevation tile catalog](https://maps.gsi.go.jp/development/ichiran.html#dem)

The terrain combines 48 DEM10B PNG tiles at zoom 14. The build data uses
quarter-metre height quantization and delta encoding. The renderer compresses
depth and exaggerates relief to frame the mountain above the storefront.
The shop and street are fictional.

## Sky

Greg Zaal and Jarod Guest, Poly Haven, [CC0](https://polyhaven.com/license).

- [Kloppenheim 06 (Pure Sky)](https://polyhaven.com/a/kloppenheim_06_puresky) provides cloud detail.
- [Qwantani Dusk 2 (Pure Sky)](https://polyhaven.com/a/qwantani_dusk_2_puresky) provides the broad dusk light.

The sky shader combines compressed channels from the two HDR panoramas and
grades them for the scene.

## Runtime libraries

[Three.js](https://github.com/mrdoob/three.js) and [fflate](https://github.com/101arrowz/fflate)
are distributed under the MIT license. The standalone HTML includes both license texts.
