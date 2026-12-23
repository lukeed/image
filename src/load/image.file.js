import { readFile } from "node:fs/promises";

export default async () =>
  WebAssembly.compile(
    await readFile(new URL("./image.wasm", import.meta.url)),
  );
