import { copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "dist");
const BUILDS = {
  image: "pixels",
  jpeg: "jpeg_build",
  png: "png_build",
  webp: "webp_build",
  resize: "resize_build",
};

process.env.BLOOD_WASM_LD ??= await rust();

$.cwd(ROOT);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
let work: Promise<unknown>[] = [$`bun --bun tsc -p tsconfig.json`.then()];
// Blood cancels a build when another one starts in the same workspace.
for (let [name, target] of Object.entries(BUILDS)) {
  await $`blood build ${target} --opt s --emit cdylib --target wasm32-unknown-unknown -o ${file(name)}`;
  work.push(finish(name));
}
await Promise.all(work);
for (let name of ["wasm.d.ts", "package.json"])
  await copyFile(join(ROOT, "src", name), join(OUT, name));
for (let name of ["license", "notices.md"])
  await copyFile(join(ROOT, name), join(OUT, name));

function file(name: string) {
  return join(OUT, `${name}.wasm`);
}

/**
 * The inline limit keeps functions small, so that V8 needs less memory to
 * optimize them.
 */
async function finish(name: string) {
  await $`wasm-opt -O3 --one-caller-inline-max-function-size 1000 --mvp-features --enable-simd --enable-bulk-memory --enable-bulk-memory-opt --enable-sign-ext --enable-nontrapping-float-to-int --enable-mutable-globals --strip-debug --strip-producers ${file(name)} -o ${file(name)}`;
  for (let kind of ["source", "file", "node", "fetch"]) {
    let code = await Bun.file(join(ROOT, `src/load/${kind}.js`)).text();
    await Bun.write(
      join(OUT, `${name}.${kind}.js`),
      code.replaceAll("NAME", name),
    );
  }
}

/** Blood needs `wasm-ld` from LLVM 23 or later, and Rust ships one. */
async function rust() {
  let sysroot = (await $`rustc --print sysroot`.text()).trim();
  let glob = new Bun.Glob("lib/rustlib/*/bin/gcc-ld/wasm-ld");
  for await (let file of glob.scan(sysroot)) return join(sysroot, file);
  throw new Error("Install Rust, or set BLOOD_WASM_LD");
}
