# @lukeed/image

> A prototype. It isn't on npm.

Decodes, resizes and encodes images in WebAssembly. It works in Node, Bun, Deno, browsers and edge runtimes.

```ts
import { Image } from "@lukeed/image";

let image = await Image.init();
let photo = image.decode(bytes);
let thumb = image.resize(photo, { width: 320 });
let output = image.jpeg(thumb, { quality: 80 });
```

- **Reads** PNG, JPEG, WebP, GIF (first frame), BMP, QOI and PPM.
- **Writes** JPEG, PNG and lossless WebP.
- **Turns** photos upright from their EXIF orientation. Pass `orient: false` to skip it.
- **Doesn't do** lossy WebP output, AVIF, or color profiles.

See the [benchmark](bench/results.md).
