import { expect, test } from "bun:test";

import { Image } from "../dist/index.js";
import { Jpeg } from "../dist/jpeg.js";
import { Resizer } from "../dist/resize.js";

let image = await Image.init();
let source = { width: 2, height: 1, data: new Uint8ClampedArray(8) };
let png = image.png(source);

test("unknown filters don't fall back to Lanczos", async () => {
  let resizer = await Resizer.init();
  for (let filter of ["lanczos3", "constructor"]) {
    let options = { width: 1, filter };
    expect(() => resizer.resize(source, options)).toThrow(RangeError);
    expect(() => image.resize(source, { filter })).toThrow(RangeError);
    expect(() => image.convert(png, { to: "png", ...options })).toThrow(
      RangeError,
    );
  }
});

test("unknown chroma doesn't select 4:4:4", async () => {
  let jpeg = await Jpeg.init();
  let options = { chroma: "4:2:2" };
  expect(() => jpeg.encode(source, options)).toThrow(RangeError);
  expect(() => image.jpeg(source, options)).toThrow(RangeError);
  expect(() => image.convert(png, { to: "jpeg", ...options })).toThrow(
    RangeError,
  );
});
