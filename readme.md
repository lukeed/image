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
- **Doesn't do** AVIF, animation playback or color profiles.

## Options

- `inspect(bytes)` gives you `format`, `width`, `height`, `channels`, `alpha` and `orientation`. The size is upright. This reads metadata, not all the pixels, so it can't tell you if the whole file is valid.
- `decode` returns `{ width, height, data }`. `data` is a `Uint8ClampedArray` of RGBA bytes with straight alpha. You can also pass an `ImageData` to `resize` and the encoders.
- Set `width` or `height` to keep the aspect ratio. Set both for an exact size. The `filter` is `"lanczos"` by default. You can also use `"bicubic"`, `"bilinear"`, `"box"` or `"nearest"`.
- `convert` can decode a JPEG at a smaller scale before the resize, so the result can differ from a full decode. For `decode` you pick the `scale`: `1`, `0.5`, `0.25` or `0.125`.
- JPEG takes `quality` from `1` to `100` (default `80`). Its `chroma` defaults to `"4:2:0"`. You can also pass `"4:4:4"`. JPEG drops alpha, so add a background first if you don't want the hidden colors to show.
- WebP takes `quality` from `0` to `100` (default `80`). Alpha is exact. Use `lossless: true` to keep the color of fully transparent pixels too.

`decode` and `convert` check `limit` against the original pixel count, before scaling. It defaults to 32,000,000 and goes up to 67,108,864. A resize can output up to 32,000,000 pixels. WebP output is limited to 16,383 pixels per side.

Catch `ImageError` and check `error.code` for `"limit"`, `"malformed"` or `"unsupported"`. Invalid option values, such as `quality: 101` or `filter: "lanczos3"`, throw a `RangeError`.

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
| `@lukeed/image`        | everything                    | 377 kB |
| `@lukeed/image/jpeg`   | `inspect`, `decode`, `encode` |  65 kB |
| `@lukeed/image/png`    | `inspect`, `decode`, `encode` | 152 kB |
| `@lukeed/image/webp`   | `inspect`, `decode`, `encode` | 131 kB |
| `@lukeed/image/resize` | `resize`                      |  15 kB |

These are the gzip sizes of the Wasm files. JPEG and resize together are about 80 kB. Use the full build for `convert` and the other input formats.

## Local use

Build with [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19), Clang and the tools in [mise.toml](mise.toml). Rust supplies `wasm-ld`. You can set `BLOOD_WASM_LD` to an LLVM 23 or newer linker instead.

```sh
bun install --frozen-lockfile
bun run build
```

Use `dist` as the local package. The runtime needs Wasm SIMD and bulk memory. Node, Bun and Deno can load the file from the package. The browser build fetches the Wasm file relative to the JavaScript module. Serve it as `application/wasm` with gzip or Brotli. Vite copies it for you. With esbuild, copy the matching `.wasm` next to your ESM bundle. For Workers, use the `workerd` condition and include the Wasm module.

If you already have a `WebAssembly.Module`, pass it to `new Image(module)` instead of calling `Image.init()`. The full build uses `@lukeed/image/image.wasm`.

## Benchmark

On a 16 MP JPEG, `convert` made a 320 px wide JPEG in 28.9 ms in Node, 29.8 ms in Bun and 29.4 ms in Chromium. These are warm calls on an AMD EPYC 9V74. See the [benchmark](bench/readme.md) for the files, settings and results.

## License

[MIT](license) © [Luke Edwards](https://lukeed.com)
