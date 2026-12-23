# @lukeed/image

> A prototype. It isn't on npm.

Decodes, resizes and encodes images in WebAssembly. It works in Node, Bun, Deno, browsers and edge runtimes.

```ts
import { Image } from "@lukeed/image";

let image = await Image.init();
let output = image.convert(bytes, { to: "webp", width: 320 });
```

`convert` keeps the pixels inside Wasm, so it needs much less memory than the separate steps. When it makes a PNG or JPEG smaller, it reads a few rows at a time and never holds the whole picture. A progressive JPEG or an interlaced PNG still needs more. Use those when you want the pixels:

```ts
let photo = image.decode(bytes);
let thumb = image.resize(photo, { width: 320 });
let output = image.jpeg(thumb, { quality: 80 });
```

- **Reads** PNG, JPEG, WebP, GIF (first frame), BMP, QOI and PPM.
- **Writes** JPEG, PNG and WebP. WebP is lossy unless you pass `lossless: true`.
- **Turns** photos upright from their EXIF orientation. Pass `orient: false` to skip it.
- **Doesn't do** AVIF, animation or color profiles.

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
| `@lukeed/image`        | everything                    | 412 kB |
| `@lukeed/image/jpeg`   | `inspect`, `decode`, `encode` |  71 kB |
| `@lukeed/image/png`    | `inspect`, `decode`, `encode` | 143 kB |
| `@lukeed/image/webp`   | `inspect`, `decode`, `encode` | 130 kB |
| `@lukeed/image/resize` | `resize`                      |  38 kB |

Each one has its own copy of the shared code. If you need three or more, the full build is about the same size.

See the [benchmark](bench/results.md).
