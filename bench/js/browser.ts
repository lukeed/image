import { own, QUALITY, WASM } from "./codecs";
import { run } from "./suite";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data, Modules } from "./codecs";

// jpeg-js needs Node's `Buffer` to encode.
Object.assign(globalThis, {
  Buffer: { from: (data: number[]) => new Uint8Array(data) },
});

let modules = Object.fromEntries(
  await Promise.all(
    Object.keys(WASM).map(async (name) => [
      name,
      await WebAssembly.compileStreaming(fetch(`/${name}.wasm`)),
    ]),
  ),
) as Modules;

let context = (width: number, height: number) =>
  new OffscreenCanvas(width, height).getContext("2d", {
    willReadFrequently: true,
  })!;

let read = (bitmap: ImageBitmap): Pixels => {
  let { width, height } = bitmap;
  let target = context(width, height);
  target.drawImage(bitmap, 0, 0);
  bitmap.close();
  return own(target.getImageData(0, 0, width, height));
};

let encode = async (pixels: Pixels, type: string, quality?: number) => {
  let { width, height, data } = pixels;
  let target = context(width, height);
  target.putImageData(new ImageData(data, width, height), 0, 0);
  let blob = await target.canvas.convertToBlob({ type, quality });
  return new Uint8Array(await blob.arrayBuffer());
};

let decode = async (data: Data) =>
  read(await createImageBitmap(new Blob([data])));

let canvas: Codec = {
  decode: { jpeg: decode, png: decode, webp: decode },
  resize: async ({ width, height, data }, resizeWidth, resizeHeight) =>
    read(
      await createImageBitmap(new ImageData(data, width, height), {
        resizeWidth,
        resizeHeight,
        resizeQuality: "high",
      }),
    ),
  jpeg: (pixels, quality) => encode(pixels, "image/jpeg", quality / 100),
  png: (pixels) => encode(pixels, "image/png"),
  webp: (pixels, quality) => encode(pixels, "image/webp", quality / 100),
  lossless: (pixels) => encode(pixels, "image/webp", 1),
  async convert(data, { to, width, height }) {
    let bitmap = await createImageBitmap(new Blob([data]), {
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: "high",
    });
    let target = context(bitmap.width, bitmap.height);
    target.drawImage(bitmap, 0, 0);
    bitmap.close();
    let blob = await target.canvas.convertToBlob({
      type: `image/${to}`,
      quality: QUALITY / 100,
    });
    return new Uint8Array(await blob.arrayBuffer());
  },
};

export const rows = await run({
  modules,
  read: async (name) =>
    new Uint8Array(await (await fetch(`/data/${name}`)).arrayBuffer()),
  extra: { "Browser (Canvas)": canvas },
});
