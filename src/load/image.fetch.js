export default async () => {
  let response = await fetch(new URL("./image.wasm", import.meta.url));
  if (!response.ok)
    throw new Error(`Cannot load image.wasm: ${response.status}`);
  return WebAssembly.compile(await response.arrayBuffer());
};
