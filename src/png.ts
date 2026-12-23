import load from "#png";

import { decode, inspect, png } from "./common.js";
import { Engine } from "./engine.js";

import type { DecodeOptions, Info, Pixels, Read, WritePng } from "./common.js";
import type { Bytes } from "./engine.js";

export { ImageError } from "./common.js";
export type { DecodeOptions, Format, Info, Pixels, Reason } from "./common.js";

/**
 * Only PNG, in a smaller Wasm file than the full build.
 *
 * @example
 *   let png = await Png.init();
 *   let output = png.encode(png.decode(bytes));
 */
export class Png {
  #engine: Engine<Read & WritePng>;

  constructor(module: WebAssembly.Module) {
    this.#engine = new Engine(module);
  }

  static async init(): Promise<Png> {
    return new Png(await load());
  }

  /** Reads the header only. */
  inspect(bytes: Uint8Array): Info {
    return inspect(this.#engine, bytes);
  }

  /** Decodes the image. It does not apply color profiles. */
  decode(bytes: Uint8Array, options?: DecodeOptions): Pixels {
    return decode(this.#engine, bytes, options);
  }

  /** Writes RGB8 when every pixel is opaque, and RGBA8 otherwise. */
  encode(pixels: Pixels): Bytes {
    return png(this.#engine, pixels);
  }
}
