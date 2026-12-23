import load from "#resize";

import { resize } from "./common.js";
import { Engine } from "./engine.js";

import type { Pixels, ResizeOptions, Scale } from "./common.js";

export { ImageError } from "./common.js";
export type { Filter, Pixels, Reason, ResizeOptions } from "./common.js";

/**
 * Only the resize, in a smaller Wasm file than the full build.
 *
 * @example
 *   let resizer = await Resizer.init();
 *   let thumb = resizer.resize(pixels, { width: 320 });
 */
export class Resizer {
  #engine: Engine<Scale>;

  constructor(module: WebAssembly.Module) {
    this.#engine = new Engine(module);
  }

  static async init(): Promise<Resizer> {
    return new Resizer(await load());
  }

  resize(pixels: Pixels, options: ResizeOptions): Pixels {
    return resize(this.#engine, pixels, options);
  }
}
