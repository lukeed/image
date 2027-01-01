import { copyFile } from "node:fs/promises";
import { join } from "node:path";

import { WASM } from "../js/codecs";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out/js");

for (let [name, target] of [
  ["server", "node"],
  ["server", "bun"],
  ["browser", "browser"],
] as const) {
  let result = await Bun.build({
    entrypoints: [join(ROOT, `js/${name}.ts`)],
    outdir: OUT,
    naming: `${target}.js`,
    target,
    external: ["*.wasm", "sharp"],
  });
  if (!result.success) throw new AggregateError(result.logs);
}

for (let [name, path] of Object.entries(WASM)) {
  let file =
    name === "image"
      ? join(ROOT, "../dist/image.wasm")
      : join(ROOT, "node_modules", path);
  await copyFile(file, join(OUT, `${name}.wasm`));
}
