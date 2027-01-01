import { expect, test } from "bun:test";

import * as quality from "./quality";

test("one different byte isn't identical, even above 99 dB", async () => {
  let data = new Uint8ClampedArray(256 * 256 * 4).fill(255);
  let source = { width: 256, height: 256, data };
  let other = { ...source, data: data.slice() };
  other.data[0]--;
  let { decode } = await quality.measure(
    {
      "sharp (native)": { decode: { png: () => source } },
      exact: { decode: { png: () => source } },
      changed: { decode: { png: () => other } },
    },
    async () => new Uint8Array(),
  );
  expect(decode[0].png).toBe("identical");
  expect(decode[1].png).toBeGreaterThan(99);
});
