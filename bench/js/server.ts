import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { create, WASM } from "./codecs";
import { native } from "./native";
import { measure } from "./quality";
import { run } from "./suite";

import type { Modules } from "./codecs";

globalThis.ImageData ??= class {
  colorSpace = "srgb" as const;
  constructor(
    public data: Uint8ClampedArray<ArrayBuffer>,
    public width: number,
    public height: number,
  ) {}
} as typeof ImageData;

let root = join(import.meta.dirname, "..");
let read = async (path: string) =>
  new Uint8Array(await readFile(join(root, path)));

let modules = Object.fromEntries(
  await Promise.all(
    Object.keys(WASM).map(async (name) => [
      name,
      await WebAssembly.compile(await read(`js/${name}.wasm`)),
    ]),
  ),
) as Modules;

if (process.argv[2] === "quality") {
  let codecs = { ...(await create(modules)), ...native };
  console.log(JSON.stringify(await measure(codecs, root)));
} else {
  let extra = process.versions.bun ? {} : native;
  let rows = await run({
    modules,
    extra,
    read: (name) => read(`data/${name}`),
  });
  console.log(JSON.stringify(rows));
}
