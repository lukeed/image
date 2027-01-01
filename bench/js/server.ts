import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { native as extra } from "#native";

import { create, WASM } from "./codecs";
import { native } from "./native";
import { measure } from "./quality";
import { plan, run } from "./suite";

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

let input = {
  modules,
  extra,
  read: (name: string) => read(`data/${name}`),
};
let [mode = "time", library, task] = process.argv.slice(2);
let modes: Record<string, () => Promise<unknown>> = {
  time: () => run(input),
  list: async () =>
    (await plan(input)).map(({ library, task }) => ({ library, task })),
  memory: async () => {
    let found = (await plan(input)).find(
      (item) => item.library === library && item.task === task,
    );
    if (!found) throw new Error(`Unknown task: ${library} ${task}`);
    return peak(await found.load());
  },
  // Bun runs this one, because it can load every library.
  quality: async () =>
    measure({ ...(await create(modules)), ...native, ...extra }, input.read),
};
console.log(JSON.stringify(await modes[mode]()));

/** The most memory that one call adds to the process, in bytes. Linux only. */
async function peak(call: () => Promise<number>): Promise<number> {
  let field = async (name: string) => {
    let status = await readFile("/proc/self/status", "utf8");
    return Number(new RegExp(`${name}:\\s+(\\d+)`).exec(status)?.[1]) * 1024;
  };
  // The engine gives memory back some time after a collection.
  let start = Infinity;
  while (true) {
    globalThis.gc?.();
    await new Promise((done) => setTimeout(done, 100));
    let now = await field("VmRSS");
    if (now >= start) break;
    start = now;
  }
  await writeFile("/proc/self/clear_refs", "5");
  start = await field("VmRSS");
  await call();
  return (await field("VmHWM")) - start;
}
