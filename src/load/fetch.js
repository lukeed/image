export default async () => {
  let response = await fetch(new URL("./NAME.wasm", import.meta.url));
  if (!response.ok)
    throw new Error(`Cannot load NAME.wasm: ${response.status}`);
  return WebAssembly.compile(await response.arrayBuffer());
};
