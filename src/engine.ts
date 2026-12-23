type Exports = {
  memory: WebAssembly.Memory;
  blood_alloc(size: number, align: number): number;
  blood_free(pointer: number, size: number): void;
};

export type Bytes = Uint8Array<ArrayBuffer>;

const KEEP = 64 * 1024 * 1024;

/**
 * One Wasm instance. It is replaced after a trap, or when its memory has grown
 * past 64 MiB.
 */
export class Engine<T> {
  #module: WebAssembly.Module;
  #exports: (Exports & T) | undefined;
  #output: Bytes[] = [];

  constructor(module: WebAssembly.Module) {
    this.#module = module;
  }

  run(
    input: Uint8Array | Uint8ClampedArray,
    call: (exports: T, pointer: number, length: number) => number,
  ): { code: number; output: Bytes[] } {
    let wasm = (this.#exports ??= this.#start());
    let size = input.length || 1;
    this.#output = [];
    try {
      let pointer = wasm.blood_alloc(size, 16) >>> 0;
      if (!pointer) throw new RangeError("Out of WebAssembly memory");
      new Uint8Array(wasm.memory.buffer).set(input, pointer);
      let code = call(wasm, pointer, input.length);
      wasm.blood_free(pointer, size);
      if (wasm.memory.buffer.byteLength > KEEP) this.#exports = undefined;
      return { code, output: this.#output };
    } catch (error) {
      this.#exports = undefined;
      throw error;
    } finally {
      this.#output = [];
    }
  }

  #start() {
    let instance = new WebAssembly.Instance(this.#module, {
      env: {
        emit: (pointer: number, length: number) => {
          this.#output.push(
            new Uint8Array(
              exports.memory.buffer,
              pointer >>> 0,
              length >>> 0,
            ).slice(),
          );
        },
      },
    });
    let exports = instance.exports as Exports & T;
    return exports;
  }
}
