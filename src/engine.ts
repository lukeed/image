type Exports = {
  memory: WebAssembly.Memory;
  blood_alloc(size: number, align: number): number;
  blood_free(pointer: number, size: number): void;
};

export type Bytes = Uint8Array<ArrayBuffer>;

type Result = { code: number; output: Bytes[] };

const KEEP = 64 * 1024 * 1024;

/**
 * One Wasm instance. It is replaced after a trap, or when its memory has grown
 * past 64 MiB.
 */
export class Engine<T> {
  #module: WebAssembly.Module;
  #exports: (Exports & T) | undefined;
  #output: Bytes[] = [];
  #filled = 0;
  #pixels: Uint8Array | Uint8ClampedArray | undefined;
  #pulled = 0;

  constructor(module: WebAssembly.Module) {
    this.#module = module;
  }

  /** Copies a file into Wasm for the call. */
  read(
    input: Uint8Array,
    call: (exports: T, pointer: number, length: number) => number,
  ): Result {
    let size = input.length || 1;
    return this.#run((wasm) => {
      let pointer = wasm.blood_alloc(size, 16) >>> 0;
      if (!pointer) throw new RangeError("Out of WebAssembly memory");
      new Uint8Array(wasm.memory.buffer).set(input, pointer);
      let code = call(wasm, pointer, input.length);
      wasm.blood_free(pointer, size);
      return code;
    });
  }

  /** Wasm pulls the pixels a few rows at a time. */
  write(
    pixels: Uint8Array | Uint8ClampedArray,
    call: (exports: T) => number,
  ): Result {
    this.#pixels = pixels;
    this.#pulled = 0;
    return this.#run(call);
  }

  #run(call: (exports: Exports & T) => number): Result {
    let wasm = (this.#exports ??= this.#start());
    this.#output = [];
    this.#filled = 0;
    try {
      let code = call(wasm);
      if (wasm.memory.buffer.byteLength > KEEP) this.#exports = undefined;
      return { code, output: this.#output };
    } catch (error) {
      this.#exports = undefined;
      throw error;
    } finally {
      this.#output = [];
      this.#pixels = undefined;
    }
  }

  #start() {
    let instance = new WebAssembly.Instance(this.#module, {
      env: {
        start: (size: bigint) => {
          this.#output = [new Uint8Array(Number(size))];
          this.#filled = 0;
        },
        emit: (pointer: number, length: number) => {
          let bytes = view(pointer, length);
          let [first] = this.#output;
          if (first && this.#filled < first.length) {
            first.set(bytes, this.#filled);
            this.#filled += bytes.length;
          } else this.#output.push(bytes.slice());
        },
        pull: (pointer: number, length: number) => {
          let from = this.#pulled;
          this.#pulled += length >>> 0;
          view(pointer, length).set(
            this.#pixels!.subarray(from, this.#pulled),
          );
        },
      },
    });
    let exports = instance.exports as Exports & T;
    let view = (pointer: number, length: number) =>
      new Uint8Array(exports.memory.buffer, pointer >>> 0, length >>> 0);
    return exports;
  }
}
