import { readFile } from "node:fs/promises";

export default async () =>
  WebAssembly.compile(await readFile(new URL("./NAME.wasm", import.meta.url)));
