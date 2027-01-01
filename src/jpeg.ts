import load from "#jpeg";

import { decode, inspect, jpeg, jpegHeader } from "./common.js";
import { Engine } from "./engine.js";

import type {
  JpegDecodeOptions,
  Info,
  JpegOptions,
  Pixels,
  Read,
  WriteJpeg,
} from "./common.js";
import type { Bytes } from "./engine.js";

export { ImageError } from "./common.js";
export type {
  JpegDecodeOptions,
  Format,
  Info,
  JpegOptions,
  Pixels,
  Reason,
} from "./common.js";

/**
 * Only JPEG, in a smaller Wasm file than the full build.
 *
 * @example
 *   let jpeg = await Jpeg.init();
 *   let output = jpeg.encode(jpeg.decode(bytes));
 */
export class Jpeg {
  #engine: Engine<Read & WriteJpeg>;

  constructor(module: WebAssembly.Module) {
    this.#engine = new Engine(module);
  }

  static async init(): Promise<Jpeg> {
    return new Jpeg(await load());
  }

  /** Reads the header only. */
  inspect(bytes: Uint8Array): Info {
    return inspect(this.#engine, jpegHeader(bytes));
  }

  /** Decodes the image. It does not apply color profiles. */
  decode(bytes: Uint8Array, options?: JpegDecodeOptions): Pixels {
    return decode(this.#engine, bytes, options);
  }

  /** Writes a baseline JPEG. Alpha is dropped. */
  encode(pixels: Pixels, options?: JpegOptions): Bytes {
    return jpeg(this.#engine, pixels, options);
  }
}
