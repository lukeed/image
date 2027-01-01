let ready;

export default () =>
  (ready ??= compile().catch((error) => {
    ready = undefined;
    throw error;
  }));

async function compile() {
  let response = await fetch(new URL("./NAME.wasm", import.meta.url));
  if (!response.ok)
    throw new Error(`Cannot load NAME.wasm: ${response.status}`);
  return WebAssembly.compile(await response.arrayBuffer());
}
