import load from "#image";

import { Engine } from "./engine.js";

import type { Bytes } from "./engine.js";

export type Format = "png" | "jpeg" | "gif" | "webp" | "bmp" | "qoi" | "ppm";

export type Info = {
  /** The size after `orientation` is applied, which is what `decode` returns. */
  width: number;
  height: number;
  format: Format;
  /** Channels per pixel in the file. Indexed images have one. */
  channels: number;
  alpha: boolean;
  /**
   * The EXIF orientation, from 1 to 8. 1 is upright, and 6 is a typical
   * portrait phone photo.
   */
  orientation: number;
};

/**
 * RGBA pixels, 8 bits per channel, alpha not premultiplied. An `ImageData` is
 * one.
 */
export type Pixels = {
  width: number;
  height: number;
  data: Uint8ClampedArray<ArrayBuffer>;
};

export type DecodeOptions = {
  /**
   * The most pixels to accept. Checked before any pixel memory is allocated.
   *
   * @default 32_000_000
   */
  limit?: number;
  /**
   * Decodes a JPEG at this fraction of its size, which is faster than a resize.
   * Other formats ignore it.
   *
   * @default 1
   */
  scale?: 1 | 0.5 | 0.25 | 0.125;
  /**
   * Turns the pixels upright, as the EXIF orientation of a JPEG, PNG or WebP
   * asks.
   *
   * @default true
   */
  orient?: boolean;
};

export type Filter = "lanczos" | "bicubic" | "bilinear" | "box" | "nearest";

export type ResizeOptions = {
  /** Leave out one side to keep the aspect ratio. */
  width?: number;
  height?: number;
  /** @default "lanczos" */
  filter?: Filter;
};

export type JpegOptions = {
  /**
   * From 1 to 100.
   *
   * @default 80
   */
  quality?: number;
  /** @default "4:2:0" */
  chroma?: "4:2:0" | "4:4:4";
};

export type WebpOptions = {
  /**
   * From 0 to 100. Lossless files ignore it.
   *
   * @default 80
   */
  quality?: number;
  /**
   * Keeps every pixel. Without it, color under fully transparent pixels is lost.
   *
   * @default false
   */
  lossless?: boolean;
};

export type Reason = "malformed" | "unsupported" | "limit";

export class ImageError extends Error {
  name = "ImageError";
  code: Reason;

  constructor(code: Reason) {
    super(MESSAGES[code]);
    this.code = code;
  }
}

type Encode = (
  pointer: number,
  length: number,
  width: number,
  height: number,
) => number;

type Exports = {
  inspect(pointer: number, length: number): number;
  decode(
    pointer: number,
    length: number,
    limit: number,
    scale: number,
    orient: number,
  ): number;
  resize(
    pointer: number,
    length: number,
    width: number,
    height: number,
    toWidth: number,
    toHeight: number,
    filter: number,
  ): number;
  jpeg(
    pointer: number,
    length: number,
    width: number,
    height: number,
    quality: number,
    chroma: number,
  ): number;
  png: Encode;
  webp(
    pointer: number,
    length: number,
    width: number,
    height: number,
    quality: number,
  ): number;
};

const FORMATS = ["png", "jpeg", "gif", "webp", "bmp", "qoi", "ppm"] as const;
const CODES = ["malformed", "unsupported", "limit"] as const;
const FILTERS = {
  lanczos: 0,
  nearest: 1,
  box: 2,
  bilinear: 3,
  bicubic: 4,
} as const;
const MESSAGES = {
  malformed: "The image is damaged",
  unsupported: "The image format is not supported",
  limit: "The image has too many pixels",
} as const;

/**
 * @example
 *   let image = await Image.init();
 *   let photo = image.decode(bytes);
 *   let thumb = image.resize(photo, { width: 320 });
 *   let output = image.jpeg(thumb, { quality: 80 });
 */
export class Image {
  #engine: Engine<Exports>;

  constructor(module: WebAssembly.Module) {
    this.#engine = new Engine(module);
  }

  static async init(): Promise<Image> {
    return new Image(await load());
  }

  /** Reads the size and format from the header only. */
  inspect(bytes: Uint8Array): Info {
    let [head] = this.#run(bytes, (wasm, pointer, length) =>
      wasm.inspect(pointer, length),
    );
    return info(head);
  }

  /** Decodes the first frame. It does not apply color profiles. */
  decode(bytes: Uint8Array, options: DecodeOptions = {}): Pixels {
    let { limit = 32_000_000, scale = 1, orient = true } = options;
    check("limit", limit, 1, 67_108_864);
    if (![1, 0.5, 0.25, 0.125].includes(scale))
      throw new RangeError(`Invalid scale: ${scale}`);
    let [head, data] = this.#run(bytes, (wasm, pointer, length) =>
      wasm.decode(pointer, length, limit, scale * 8, orient ? 1 : 0),
    );
    let { width, height } = info(head);
    return { width, height, data: new Uint8ClampedArray(data.buffer) };
  }

  resize(pixels: Pixels, options: ResizeOptions): Pixels {
    let { filter = "lanczos" } = options;
    let ratio = pixels.height / pixels.width;
    let width =
      options.width ??
      Math.max(1, Math.round((options.height ?? pixels.height) / ratio));
    let height = options.height ?? Math.max(1, Math.round(width * ratio));
    check("width", width, 1, 0xffff);
    check("height", height, 1, 0xffff);
    let [data] = this.#encode(pixels, (wasm, ...input) =>
      wasm.resize(...input, width, height, FILTERS[filter]),
    );
    return { width, height, data: new Uint8ClampedArray(data.buffer) };
  }

  /** Writes a baseline JPEG. Alpha is dropped. */
  jpeg(pixels: Pixels, options: JpegOptions = {}): Bytes {
    let { quality = 80, chroma = "4:2:0" } = options;
    check("quality", quality, 1, 100);
    return this.#encode(pixels, (wasm, ...input) =>
      wasm.jpeg(...input, quality, chroma === "4:2:0" ? 420 : 444),
    )[0];
  }

  png(pixels: Pixels): Bytes {
    return this.#encode(pixels, (wasm, ...input) => wasm.png(...input))[0];
  }

  /** Writes a WebP of up to 16,383 pixels per side. Alpha is always exact. */
  webp(pixels: Pixels, options: WebpOptions = {}): Bytes {
    let { quality = 80, lossless = false } = options;
    check("quality", quality, 0, 100);
    return this.#encode(pixels, (wasm, ...input) =>
      wasm.webp(...input, lossless ? 101 : quality),
    )[0];
  }

  #encode(
    { width, height, data }: Pixels,
    call: (wasm: Exports, ...input: Parameters<Encode>) => number,
  ) {
    check("width", width, 1, 0xffffff);
    check("height", height, 1, 0xffffff);
    if (data.length !== width * height * 4)
      throw new RangeError(
        `Expected ${width * height * 4} bytes of pixels, not ${data.length}`,
      );
    return this.#run(data, (wasm, pointer, length) =>
      call(wasm, pointer, length, width, height),
    );
  }

  #run(
    input: Uint8Array | Uint8ClampedArray,
    call: (wasm: Exports, pointer: number, length: number) => number,
  ) {
    let { code, output } = this.#engine.run(input, call);
    if (code < 0) throw new ImageError(CODES[-code - 1]);
    return output;
  }
}

function info(head: Bytes): Info {
  let view = new DataView(head.buffer);
  return {
    width: view.getUint32(0, true),
    height: view.getUint32(4, true),
    format: FORMATS[head[8]],
    channels: head[9],
    alpha: head[10] === 1,
    orientation: head[11],
  };
}

function check(name: string, value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new RangeError(`Invalid ${name}: ${value}`);
}
