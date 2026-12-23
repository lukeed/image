import { expect, test } from "bun:test";

import { Image, ImageError } from "../dist/index.js";

import type { Pixels } from "../dist/index.js";

let image = await Image.init();

function picture(width: number, height: number, alpha = false): Pixels {
  let data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      data.set(
        [x * 3, y * 5, (x * y) >> 3, alpha ? (x + y) * 4 : 255],
        (y * width + x) * 4,
      );
  return { width, height, data };
}

function reason(call: () => unknown) {
  try {
    call();
  } catch (error) {
    if (error instanceof ImageError) return error.code;
    throw error;
  }
}

for (let [width, height] of [
  [1, 1],
  [7, 3],
  [16, 16],
  [65, 31],
  [300, 200],
])
  for (let alpha of [false, true])
    test(`lossless ${width}x${height}${alpha ? " with alpha" : ""}`, () => {
      let source = picture(width, height, alpha);
      expect(image.decode(image.png(source))).toEqual(source);
      expect(image.decode(image.webp(source))).toEqual(source);
    });

test("jpeg", () => {
  let source = picture(120, 80);
  for (let chroma of ["4:2:0", "4:4:4"] as const) {
    let bytes = image.jpeg(source, { quality: 95, chroma });
    expect(image.inspect(bytes)).toEqual({
      width: 120,
      height: 80,
      format: "jpeg",
      channels: 3,
      alpha: false,
    });
    let { data } = image.decode(bytes);
    let total = data.reduce(
      (sum, value, n) => sum + Math.abs(value - source.data[n]),
      0,
    );
    expect(total / data.length).toBeLessThan(5);
  }
  let low = image.jpeg(source, { quality: 20 });
  expect(low.length).toBeLessThan(image.jpeg(source).length);
});

test("jpeg scale", () => {
  let bytes = image.jpeg(picture(121, 80));
  let { width, height, data } = image.decode(bytes, { scale: 0.25 });
  expect([width, height, data.length]).toEqual([31, 20, 31 * 20 * 4]);
});

test("resize keeps the aspect ratio", () => {
  let source = picture(300, 200);
  let size = ({ width, height, data }: Pixels) => {
    expect(data.length).toBe(width * height * 4);
    return [width, height];
  };
  expect(size(image.resize(source, { width: 150 }))).toEqual([150, 100]);
  expect(size(image.resize(source, { height: 50 }))).toEqual([75, 50]);
  expect(size(image.resize(source, { width: 9, height: 9 }))).toEqual([9, 9]);
  expect(size(image.resize(source, { width: 600 }))).toEqual([600, 400]);
  expect(image.resize(source, { width: 300 })).toEqual(source);
});

test("resize ignores the color of clear pixels", () => {
  let source = picture(64, 64);
  for (let n = 0; n < source.data.length; n += 4)
    source.data.set(n % 256 < 128 ? [255, 0, 0, 0] : [0, 0, 255, 255], n);
  let { data } = image.resize(source, { width: 16 });
  for (let n = 0; n < data.length; n += 4)
    if (data[n + 3] > 8) expect(data[n]).toBeLessThan(2);
});

test("errors", () => {
  let png = image.png(picture(40, 40));
  expect(reason(() => image.decode(png, { limit: 1599 }))).toBe("limit");
  expect(reason(() => image.decode(png, { limit: 1600 }))).toBeUndefined();
  expect(reason(() => image.decode(png.subarray(0, 60)))).toBe("malformed");
  expect(reason(() => image.decode(new Uint8Array()))).toBe("unsupported");
  expect(() => image.decode(png, { limit: 0 })).toThrow(RangeError);
  expect(() => image.jpeg(picture(2, 2), { quality: 101 })).toThrow(RangeError);
  expect(() => image.resize(picture(2, 2), { width: 0 })).toThrow(RangeError);
  expect(() =>
    image.png({ width: 3, height: 3, data: new Uint8ClampedArray(4) }),
  ).toThrow(RangeError);
});
