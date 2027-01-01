import type { Bytes, Engine } from "./engine.js";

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
   * Turns the pixels upright, as the EXIF orientation of a JPEG, PNG or WebP
   * asks.
   *
   * @default true
   */
  orient?: boolean;
  /**
   * Converts supported embedded ICC profiles to sRGB before resizing.
   *
   * @default true
   */
  icc?: boolean;
};

export type JpegDecodeOptions = DecodeOptions & {
  /**
   * Decodes a JPEG at this fraction of its size, which is faster than a resize.
   *
   * @default 1
   */
  scale?: 1 | 0.5 | 0.25 | 0.125;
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
   * Keeps every pixel. Without it, color under fully transparent pixels is
   * lost.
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

type Input = [pointer: number, length: number];
type Source = [width: number, height: number];

export type Read = {
  inspect(...input: Input): number;
  decode(
    ...input: [
      ...Input,
      limit: number,
      scale: number,
      orient: number,
      icc: number,
    ]
  ): number;
};
export type WriteJpeg = {
  jpeg(...input: [...Source, quality: number, chroma: number]): number;
};
export type WritePng = { png(...input: Source): number };
export type WriteWebp = {
  webp(...input: [...Source, quality: number]): number;
};
export type Scale = {
  resize(
    ...input: [...Source, toWidth: number, toHeight: number, filter: number]
  ): number;
};

export const FORMATS = [
  "png",
  "jpeg",
  "gif",
  "webp",
  "bmp",
  "qoi",
  "ppm",
] as const;
const FILTERS = {
  lanczos: 0,
  nearest: 1,
  box: 2,
  bilinear: 3,
  bicubic: 4,
} as const;
const CODES = ["malformed", "unsupported", "limit"] as const;
const MESSAGES = {
  malformed: "The image is damaged",
  unsupported: "The image format is not supported",
  limit: "The image has too many pixels",
} as const;
export const LIMIT = 32_000_000;
export const WEBP_SIDE = 16_383;

export function inspect(engine: Engine<Read>, bytes: Uint8Array): Info {
  let [head] = run(engine, bytes, (wasm, ...input) => wasm.inspect(...input));
  return info(head);
}

/** Stop at the first JPEG scan, as the Wasm inspector does. */
export function jpegHeader(bytes: Uint8Array) {
  if (bytes.length <= 4096 || bytes[0] !== 0xff || bytes[1] !== 0xd8)
    return bytes;
  for (let at = 2; at + 4 <= bytes.length && bytes[at] === 0xff;) {
    let marker = bytes[at + 1];
    if (marker === 0xda) return bytes.subarray(0, at + 4);
    if (marker < 0xc0 || marker === 0xff || (marker >= 0xd0 && marker <= 0xd9))
      break;
    let size = (bytes[at + 2] << 8) | bytes[at + 3];
    if (size < 2) break;
    at += 2 + size;
  }
  return bytes;
}

export function decode(
  engine: Engine<Read>,
  bytes: Uint8Array,
  options: JpegDecodeOptions = {},
): Pixels {
  let { limit = LIMIT, scale = 1, orient = true, icc = true } = options;
  checkLimit(limit);
  if (![1, 0.5, 0.25, 0.125].includes(scale))
    throw new RangeError(`Invalid scale: ${scale}`);
  let [data, head] = run(engine, bytes, (wasm, ...input) =>
    wasm.decode(...input, limit, scale * 8, orient ? 1 : 0, icc ? 1 : 0),
  );
  let { width, height } = info(head);
  return { width, height, data: new Uint8ClampedArray(data.buffer) };
}

export function filterInput(filter: Filter) {
  let value = FILTERS[filter];
  if (!Number.isInteger(value))
    throw new RangeError(`Invalid filter: ${filter}`);
  return value;
}

export function resize(
  engine: Engine<Scale>,
  pixels: Pixels,
  options: ResizeOptions,
): Pixels {
  let { filter = "lanczos" } = options;
  let kind = filterInput(filter);
  let { width, height } = options;
  let follow = (side: number, to: number, from: number) =>
    Math.max(1, Math.round((side * to) / from));
  width ??= height ? follow(pixels.width, height, pixels.height) : pixels.width;
  height ??= follow(pixels.height, width, pixels.width);
  check("width", width, 1, 0xffff);
  check("height", height, 1, 0xffff);
  if (width === pixels.width && height === pixels.height) {
    checkPixels(pixels);
    if (width * height > LIMIT) throw new ImageError("limit");
    return { width, height, data: new Uint8ClampedArray(pixels.data) };
  }
  let [data] = encode(engine, pixels, (wasm, ...input) =>
    wasm.resize(...input, width, height, kind),
  );
  return { width, height, data: new Uint8ClampedArray(data.buffer) };
}

export function jpeg(
  engine: Engine<WriteJpeg>,
  pixels: Pixels,
  options: JpegOptions = {},
): Bytes {
  let input = jpegInput(options);
  return encode(engine, pixels, (wasm, ...source) =>
    wasm.jpeg(...source, ...input),
  )[0];
}

export function png(engine: Engine<WritePng>, pixels: Pixels): Bytes {
  return encode(engine, pixels, (wasm, ...source) => wasm.png(...source))[0];
}

export function webp(
  engine: Engine<WriteWebp>,
  pixels: Pixels,
  options: WebpOptions = {},
): Bytes {
  let quality = webpInput(options);
  check("width", pixels.width, 1, WEBP_SIDE);
  check("height", pixels.height, 1, WEBP_SIDE);
  return encode(engine, pixels, (wasm, ...source) =>
    wasm.webp(...source, quality),
  )[0];
}

export function jpegInput({
  quality = 80,
  chroma = "4:2:0",
}: JpegOptions): [quality: number, chroma: number] {
  check("quality", quality, 1, 100);
  if (chroma !== "4:2:0" && chroma !== "4:4:4")
    throw new RangeError(`Invalid chroma: ${chroma}`);
  return [quality, chroma === "4:2:0" ? 420 : 444];
}

/** The Wasm side reads 101 as lossless. */
export function webpInput({ quality = 80, lossless }: WebpOptions): number {
  check("quality", quality, 0, 100);
  return lossless ? 101 : quality;
}

export function run<T>(
  engine: Engine<T>,
  input: Uint8Array,
  call: (wasm: T, ...input: Input) => number,
): Bytes[] {
  return settle(engine.read(input, call));
}

export function check(name: string, value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new RangeError(`Invalid ${name}: ${value}`);
}

export function checkLimit(limit: number) {
  check("limit", limit, 1, 67_108_864);
}

function checkPixels({ width, height, data }: Pixels) {
  check("width", width, 1, 0xffffff);
  check("height", height, 1, 0xffffff);
  if (data.length !== width * height * 4)
    throw new RangeError(
      `Expected ${width * height * 4} bytes of pixels, not ${data.length}`,
    );
}

function encode<T>(
  engine: Engine<T>,
  pixels: Pixels,
  call: (wasm: T, ...source: Source) => number,
): Bytes[] {
  checkPixels(pixels);
  let { width, height, data } = pixels;
  return settle(engine.write(data, (wasm) => call(wasm, width, height)));
}

function settle({ code, output }: { code: number; output: Bytes[] }): Bytes[] {
  if (code < 0) throw new ImageError(CODES[-code - 1]);
  return output;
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
