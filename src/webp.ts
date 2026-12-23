import load from "#webp";

import { decode, inspect, webp } from "./common.js";
import { Engine } from "./engine.js";

import type {
  DecodeOptions,
  Info,
  Pixels,
  Read,
  WebpOptions,
  WriteWebp,
} from "./common.js";
import type { Bytes } from "./engine.js";

export { ImageError } from "./common.js";
export type {
  DecodeOptions,
  Format,
  Info,
  Pixels,
  Reason,
  WebpOptions,
} from "./common.js";

/**
 * Only WebP, in a smaller Wasm file than the full build.
 *
 * @example
 *   let webp = await Webp.init();
 *   let output = webp.encode(webp.decode(bytes));
 */
export class Webp {
  #engine: Engine<Read & WriteWebp>;

  constructor(module: WebAssembly.Module) {
    this.#engine = new Engine(module);
  }

  static async init(): Promise<Webp> {
    return new Webp(await load());
  }

  /** Reads the header only. */
  inspect(bytes: Uint8Array): Info {
    return inspect(this.#engine, bytes);
  }

  /** Decodes the first frame. It does not apply color profiles. */
  decode(bytes: Uint8Array, options?: DecodeOptions): Pixels {
    return decode(this.#engine, bytes, options);
  }

  /** Writes a WebP of up to 16,383 pixels per side. Alpha is always exact. */
  encode(pixels: Pixels, options?: WebpOptions): Bytes {
    return webp(this.#engine, pixels, options);
  }
}
