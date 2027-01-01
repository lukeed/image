# @lukeed/image

> A prototype. It isn't on npm.

Decodes, resizes and encodes images in WebAssembly. It works in Node, Bun, Deno, browsers and edge runtimes.

```ts
import { Image } from "@lukeed/image";

let image = await Image.init();
let output = image.convert(bytes, { to: "webp", width: 320 });
```

`bytes` and `output` are `Uint8Array`s. Keep `image` around for the next file. `init()` shares the compiled module, but each image processor has its own memory. The work after `init()` is synchronous. For large files in a browser, run it in a worker.

`convert` can resize and encode rows as it decodes them. It doesn't send the pixels back to JavaScript. Some jobs need the whole picture, including GIF, BMP, QOI, PPM, lossless WebP and interlaced PNG input, lossless WebP output and photos that need a turn.

Use the separate steps when you want the pixels:

```ts
let photo = image.decode(bytes);
let thumb = image.resize(photo, { width: 320 });
let output = image.jpeg(thumb, { quality: 80 });
```

- **Reads** PNG, JPEG, WebP, GIF, BMP, QOI and PPM. For GIF and animated WebP, you get the first frame.
- **Writes** JPEG, PNG and WebP. WebP is lossy unless you pass `lossless: true`.
- **Turns** photos upright from their EXIF orientation. Pass `orient: false` to skip it.
- **Converts** JPEG, PNG and WebP to sRGB using their embedded ICC profiles. Pass `icc: false` to skip it.
- **Doesn't do** AVIF or animation playback.

## Options

- `inspect(bytes)` gives you `format`, `width`, `height`, `channels`, `alpha` and `orientation`. The size is upright. This reads metadata, not all the pixels, so it can't tell you if the whole file is valid.
- `decode` returns `{ width, height, data }`. `data` is a `Uint8ClampedArray` of RGBA bytes with straight alpha. You can also pass an `ImageData` to `resize` and the encoders.
- Set `width` or `height` to keep the aspect ratio. Set both for an exact size. The `filter` is `"lanczos"` by default. You can also use `"bicubic"`, `"bilinear"`, `"box"` or `"nearest"`.
- `convert` can decode a JPEG at a smaller scale before the resize, so the result can differ from a full decode. For `decode` you pick the `scale`: `1`, `0.5`, `0.25` or `0.125`.
- JPEG takes `quality` from `1` to `100` (default `80`). Its `chroma` defaults to `"4:2:0"`. You can also pass `"4:4:4"`. JPEG drops alpha, so add a background first if you don't want the hidden colors to show.
- WebP takes `quality` from `0` to `100` (default `80`). Alpha is exact. Use `lossless: true` to keep the color of fully transparent pixels too.

`decode` and `convert` check `limit` against the original pixel count, before scaling. It defaults to 32,000,000 and goes up to 67,108,864. A resize can output up to 32,000,000 pixels. WebP output is limited to 16,383 pixels per side.

Catch `ImageError` and check `error.code` for `"limit"`, `"malformed"` or `"unsupported"`. Invalid option values, such as `quality: 101` or `filter: "lanczos3"`, throw a `RangeError`.

## Color

`decode` and `convert` use the embedded profile by default. The smaller JPEG, PNG and WebP builds do the same. The conversion runs on 8-bit samples before resizing or encoding. It leaves alpha alone. `resize` and the encoders work with the pixels you give them.

```ts
let photo = image.decode(bytes);
let raw = image.decode(bytes, { icc: false });
let png = image.convert(bytes, { to: "png", width: 640 });
```

This covers ICC v2 and v4 profiles with an XYZ connection space: RGB matrices with tone curves (including Adobe RGB and Display P3) and gray curves for grayscale JPEG and PNG. Curves can be linear, gamma, sampled or parametric. Colors outside sRGB clip to its range. Output files don't carry the input profile, even with `icc: false`.

If a profile is missing, damaged, too large or unsupported, you get the same pixels as with `icc: false`. This includes CMYK and multidimensional lookup-table profiles. A damaged image can still raise `ImageError`.

The limits are 1 MiB per profile (also after PNG decompression), 1,024 tags and 65,536 samples per curve. PNG profile decompression stops at 4,096 DEFLATE blocks.

## Smaller builds

The full build is one Wasm file. If you only need part of it, import that part:

```ts
import { Jpeg } from "@lukeed/image/jpeg";
import { Png } from "@lukeed/image/png";
import { Webp } from "@lukeed/image/webp";
import { Resizer } from "@lukeed/image/resize";

let jpeg = await Jpeg.init();
let output = jpeg.encode(pixels, { quality: 80 });
```

| Import                 | Has                           |   Gzip |
| ---------------------- | ----------------------------- | -----: |
| `@lukeed/image`        | everything                    | 382 kB |
| `@lukeed/image/jpeg`   | `inspect`, `decode`, `encode` |  75 kB |
| `@lukeed/image/png`    | `inspect`, `decode`, `encode` | 163 kB |
| `@lukeed/image/webp`   | `inspect`, `decode`, `encode` | 134 kB |
| `@lukeed/image/resize` | `resize`                      |  15 kB |

These are the gzip sizes of the Wasm files. JPEG and resize together are about 90 kB. Use the full build for `convert` and the other input formats.

## Local use

Build with [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19), Clang and the tools in [mise.toml](mise.toml). Rust supplies `wasm-ld`. You can set `BLOOD_WASM_LD` to an LLVM 23 or newer linker instead.

```sh
bun install --frozen-lockfile
bun run build
```

Use `dist` as the local package. The runtime needs Wasm SIMD and bulk memory. Node, Bun and Deno can load the file from the package. The browser build fetches the Wasm file relative to the JavaScript module. Serve it as `application/wasm` with gzip or Brotli. Vite copies it for you. With esbuild, copy the matching `.wasm` next to your ESM bundle. For Workers, use the `workerd` condition and include the Wasm module.

If you already have a `WebAssembly.Module`, pass it to `new Image(module)` instead of calling `Image.init()`. The full build uses `@lukeed/image/image.wasm`.

## Benchmark

On the 16 MP Adobe RGB photo, every decoded RGBA byte matched sharp. On the baseline JPEG without a profile, `convert` made a 320 px wide JPEG in 28.7 ms in Node, 29.6 ms in Bun and 29.1 ms in Chromium. These are warm calls on an AMD EPYC 9V74. See the [benchmark](bench/readme.md) for the files, settings and results.

## License

[MIT](license) © [Luke Edwards](https://lukeed.com)
