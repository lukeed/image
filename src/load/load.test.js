import { expect, spyOn, test } from "bun:test";

import file from "../../dist/jpeg.file.js";
import load from "./fetch.js";

test("file loads share a compiled module", async () => {
  let [first, second] = await Promise.all([file(), file()]);
  expect(first).toBeInstanceOf(WebAssembly.Module);
  expect(second).toBe(first);
  expect(await file()).toBe(first);
});

test("concurrent fetches share the module and retry a failed load", async () => {
  let fetch = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(
      new Response(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0)),
    );
  try {
    await expect(load()).rejects.toThrow("404");
    let [first, second] = await Promise.all([load(), load()]);
    expect(first).toBeInstanceOf(WebAssembly.Module);
    expect(second).toBe(first);
    expect(await load()).toBe(first);
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally {
    fetch.mockRestore();
  }
});
