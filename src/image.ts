import load from "#image";

import {
  check,
  checkLimit,
  decode,
  filterInput,
  FORMATS,
  inspect,
  jpeg,
  jpegHeader,
  jpegInput,
  LIMIT,
  png,
  resize,
  run,
  webp,
  WEBP_SIDE,
  webpInput,
} from "./common.js";
import { Engine } from "./engine.js";

import type {
  DecodeOptions,
  Info,
  JpegDecodeOptions,
  JpegOptions,
  Pixels,
  Read,
  ResizeOptions,
  Scale,
  WebpOptions,
  WriteJpeg,
  WritePng,
  WriteWebp,
} from "./common.js";
import type { Bytes } from "./engine.js";

export type ConvertOptions = DecodeOptions &
  ResizeOptions &
  (
    | ({ to: "jpeg" } & JpegOptions)
    | { to: "png" }
    | ({ to: "webp" } & WebpOptions)
  );

type Convert = {
  convert(
    pointer: number,
    length: number,
    limit: number,
    orient: number,
    width: number,
    height: number,
    filter: number,
    to: number,
    quality: number,
    chroma: number,
    icc: number,
  ): number;
};

type Exports = Read & Scale & WriteJpeg & WritePng & WriteWebp & Convert;

/**
 * @example
 *   let image = await Image.init();
 *   let output = image.convert(bytes, { to: "webp", width: 320 });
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
    return inspect(this.#engine, jpegHeader(bytes));
  }

  /**
   * Turns one file into another. The pixels never leave Wasm, so this needs
   * less memory than `decode`, `resize` and an encoder in turn.
   */
  convert(bytes: Uint8Array, options: ConvertOptions): Bytes {
    let {
      limit = LIMIT,
      orient = true,
      icc = true,
      filter = "lanczos",
    } = options;
    let { width, height } = options;
    checkLimit(limit);
    let kind = filterInput(filter);
    let side = options.to === "webp" ? WEBP_SIDE : 0xffff;
    if (width !== undefined) check("width", width, 1, side);
    if (height !== undefined) check("height", height, 1, side);
    let [quality, chroma] =
      options.to === "jpeg"
        ? jpegInput(options)
        : [options.to === "webp" ? webpInput(options) : 0, 0];
    return run(this.#engine, bytes, (wasm, ...input) =>
      wasm.convert(
        ...input,
        limit,
        orient ? 1 : 0,
        width ?? 0,
        height ?? 0,
        kind,
        FORMATS.indexOf(options.to),
        quality,
        chroma,
        icc ? 1 : 0,
      ),
    )[0];
  }

  /** Decodes the first frame to RGBA. Only a JPEG reads `scale`. */
  decode(bytes: Uint8Array, options?: JpegDecodeOptions): Pixels {
    return decode(this.#engine, bytes, options);
  }

  resize(pixels: Pixels, options: ResizeOptions): Pixels {
    return resize(this.#engine, pixels, options);
  }

  /** Writes a baseline JPEG. Alpha is dropped. */
  jpeg(pixels: Pixels, options?: JpegOptions): Bytes {
    return jpeg(this.#engine, pixels, options);
  }

  /** Writes RGB8 when every pixel is opaque, and RGBA8 otherwise. */
  png(pixels: Pixels): Bytes {
    return png(this.#engine, pixels);
  }

  /** Writes a WebP of up to 16,383 pixels per side. Alpha is always exact. */
  webp(pixels: Pixels, options?: WebpOptions): Bytes {
    return webp(this.#engine, pixels, options);
  }
}
