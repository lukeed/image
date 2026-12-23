import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "dist");
const FILE = join(OUT, "image.wasm");

process.env.BLOOD_WASM_LD ??= await rust();

$.cwd(ROOT);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
await $`blood build pixels --opt s --emit cdylib --target wasm32-unknown-unknown -o ${FILE}`;
await $`wasm-opt -O3 --mvp-features --enable-simd --enable-bulk-memory --enable-bulk-memory-opt --enable-sign-ext --enable-nontrapping-float-to-int --enable-mutable-globals --strip-debug --strip-producers ${FILE} -o ${FILE}`;

await $`bun --bun tsc -p tsconfig.json`;
for (let kind of ["source", "file", "node", "fetch"])
  await copyFile(
    join(ROOT, `src/load/image.${kind}.js`),
    join(OUT, `image.${kind}.js`),
  );
await copyFile(join(ROOT, "src/wasm.d.ts"), join(OUT, "wasm.d.ts"));
await writeFile(
  join(OUT, "package.json"),
  await Bun.file(join(ROOT, "src/package.json")).text(),
);

/** Blood needs `wasm-ld` from LLVM 22 or later, and Rust ships one. */
async function rust() {
  let sysroot = (await $`rustc --print sysroot`.text()).trim();
  let glob = new Bun.Glob("lib/rustlib/*/bin/gcc-ld/wasm-ld");
  for await (let file of glob.scan(sysroot)) return join(sysroot, file);
  throw new Error("Install Rust, or set BLOOD_WASM_LD");
}
