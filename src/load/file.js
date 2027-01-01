import { readFile } from "node:fs/promises";

let ready;

export default () =>
  (ready ??= readFile(new URL("./NAME.wasm", import.meta.url))
    .then((bytes) => WebAssembly.compile(bytes))
    .catch((error) => {
      ready = undefined;
      throw error;
    }));
