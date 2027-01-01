import { expect, test } from "bun:test";
import { crc32, deflateSync } from "node:zlib";

import { Image, ImageError } from "../dist/index.js";
import { Jpeg } from "../dist/jpeg.js";
import { Png } from "../dist/png.js";
import { Resizer } from "../dist/resize.js";
import { Webp } from "../dist/webp.js";

import type { Pixels, ResizeOptions } from "../dist/index.js";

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

/** Cuts the pixel data of a PNG into chunks of `size` bytes. */
function split(png: Uint8Array, size: number) {
  let input = Buffer.from(png);
  let output = [input.subarray(0, 8)];
  for (let at = 8; at < input.length;) {
    let end = at + 12 + input.readUInt32BE(at);
    let name = input.subarray(at + 4, at + 8);
    let step = name.toString() === "IDAT" ? size : end;
    for (let from = at + 8; from < end - 4 || from === at + 8; from += step) {
      let body = Buffer.concat([
        name,
        input.subarray(from, Math.min(from + step, end - 4)),
      ]);
      let length = Buffer.alloc(4);
      let sum = Buffer.alloc(4);
      length.writeUInt32BE(body.length - 4);
      sum.writeUInt32BE(crc32(body));
      output.push(length, body, sum);
    }
    at = end;
  }
  return new Uint8Array(Buffer.concat(output));
}

/** The mean difference of the color channels. */
function interlace({ data, width, height }: Pixels) {
  let rows: number[] = [];
  for (let [left, top, across, down] of [
    [0, 0, 8, 8],
    [4, 0, 8, 8],
    [0, 4, 4, 8],
    [2, 0, 4, 4],
    [0, 2, 2, 4],
    [1, 0, 2, 2],
    [0, 1, 1, 2],
  ] as const)
    for (let y = top; y < height && left < width; y += down) {
      rows.push(0);
      for (let x = left; x < width; x += across) {
        let at = (y * width + x) * 4;
        rows.push(...data.subarray(at, at + 4));
      }
    }
  let chunk = (name: string, body: Uint8Array) => {
    let named = Buffer.concat([Buffer.from(name), body]);
    let out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length);
    out.set(named, 4);
    out.writeUInt32BE(crc32(named), body.length + 8);
    return out;
  };
  let head = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0, 8, 6, 0, 0, 1]);
  head.writeUInt32BE(width);
  head.writeUInt32BE(height, 4);
  return new Uint8Array(
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk("IHDR", head),
      chunk("IDAT", deflateSync(Buffer.from(rows))),
      chunk("IEND", new Uint8Array()),
    ]),
  );
}

function drift(a: Pixels, b: Pixels) {
  expect([a.width, a.height]).toEqual([b.width, b.height]);
  let total = 0;
  for (let n = 0; n < a.data.length; n++)
    if (n % 4 < 3) total += Math.abs(a.data[n] - b.data[n]);
  return total / (a.width * a.height * 3);
}

function smooth(width: number, height: number): Pixels {
  let data = new Uint8ClampedArray(width * height * 4);
  for (let n = 0; n < width * height; n++) {
    let x = (n % width) / width;
    let y = Math.floor(n / width) / height;
    data.set([x * 255, y * 255, 255 - x * y * 255, 255], n * 4);
  }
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
      expect(image.decode(image.webp(source, { lossless: true }))).toEqual(
        source,
      );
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
      orientation: 1,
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

test("lossy webp", () => {
  for (let [width, height] of [
    [1, 1],
    [15, 17],
    [200, 120],
  ]) {
    let source = smooth(width, height);
    let bytes = image.webp(source, { quality: 90 });
    expect(image.inspect(bytes)).toMatchObject({
      width,
      height,
      format: "webp",
      alpha: false,
    });
    expect(drift(image.decode(bytes), source)).toBeLessThan(4);
  }
  let source = smooth(200, 120);
  let sizes = [0, 30, 60, 90, 100].map(
    (quality) => image.webp(source, { quality }).length,
  );
  expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  expect(image.webp(source)).toEqual(image.webp(source, { quality: 80 }));
});

test("WebP prediction on solid and varied tiles", () => {
  let source = picture(137, 97, true);
  for (let y = 0; y < source.height; y++)
    for (let x = 0; x < 68; x++)
      source.data.set([31, 63, y, y < 3 ? 0 : 255], (y * source.width + x) * 4);
  let exact = image.webp(source, { lossless: true });
  expect(image.decode(exact)).toEqual(source);
  expect(crc32(exact)).toBe(2469309363);
  expect(crc32(image.webp(source))).toBe(370986933);
});

test("lossy webp keeps alpha exact", () => {
  let source = picture(61, 47, true);
  let bytes = image.webp(source, { quality: 10 });
  expect(image.inspect(bytes).alpha).toBe(true);
  let { data } = image.decode(bytes);
  for (let n = 3; n < data.length; n += 4) expect(data[n]).toBe(source.data[n]);
});

test("convert", () => {
  let source = smooth(400, 300);
  let bytes = image.png(source);
  expect(image.convert(bytes, { to: "png" })).toEqual(bytes);
  expect(image.convert(bytes, { to: "jpeg", quality: 70 })).toEqual(
    image.jpeg(source, { quality: 70 }),
  );
  expect(image.convert(bytes, { to: "webp" })).toEqual(image.webp(source));
  let small = image.resize(source, { width: 130, filter: "bicubic" });
  expect(
    image.convert(bytes, {
      to: "webp",
      lossless: true,
      width: 130,
      filter: "bicubic",
    }),
  ).toEqual(image.webp(small, { lossless: true }));
  let size = (options: { width?: number; height?: number }) => {
    let info = image.inspect(image.convert(bytes, { to: "png", ...options }));
    return [info.width, info.height];
  };
  expect(size({ width: 100 })).toEqual([100, 75]);
  expect(size({ height: 100 })).toEqual([133, 100]);
  expect(size({ width: 9, height: 50 })).toEqual([9, 50]);
  expect(size({ width: 1000 })).toEqual([1000, 750]);
  expect(reason(() => image.convert(bytes, { to: "png", limit: 99 }))).toBe(
    "limit",
  );
  expect(() => image.convert(bytes, { to: "jpeg", quality: 0 })).toThrow(
    RangeError,
  );
});

test("convert a jpeg at a smaller scale", () => {
  let source = smooth(800, 600);
  let bytes = image.jpeg(source, { quality: 95 });
  let output = image.decode(image.convert(bytes, { to: "png", width: 90 }));
  expect(drift(output, image.resize(source, { width: 90 }))).toBeLessThan(2);
});

test("convert gives the same pixels as the separate steps", () => {
  let photo = picture(900, 640);
  let clear = picture(900, 640);
  for (let n = 900 * 400 * 4 + 3; n < clear.data.length; n += 4)
    clear.data[n] = n >> 4;
  let files = [
    split(image.png(photo), 1000),
    split(image.png(clear), 70_000),
    image.jpeg(photo, { quality: 90 }),
    image.jpeg(photo, { quality: 90, chroma: "4:4:4" }),
  ];
  let sizes = [
    { width: 700 },
    { width: 899, height: 450 },
    { width: 890, height: 520 },
  ];
  for (let bytes of files)
    for (let size of sizes)
      for (let filter of ["lanczos", "box"] as const) {
        let steps = image.resize(image.decode(bytes), { ...size, filter });
        expect(image.convert(bytes, { to: "png", ...size, filter })).toEqual(
          image.png(steps),
        );
      }
});

test("a png with many small chunks", async () => {
  let source = picture(200, 200);
  for (let n = 0; n < source.data.length; n++)
    source.data[n] = Math.imul(n, 0x9e3779b1) >>> 24;
  let bytes = split(image.png(source), 4);
  expect(bytes.length).toBeGreaterThan(5000 * 16);
  expect(image.decode(bytes)).toEqual(source);
  expect((await Png.init()).decode(bytes)).toEqual(source);
  expect(image.convert(bytes, { to: "png", width: 90 })).toEqual(
    image.png(image.resize(source, { width: 90 })),
  );
});

test("an interlaced png gives the same pixels", () => {
  for (let [width, height] of [
    [1, 1],
    [3, 5],
    [301, 270],
  ] as const) {
    let source = picture(width, height, true);
    let bytes = interlace(source);
    expect(image.decode(bytes)).toEqual(source);
    expect(image.convert(bytes, { to: "png" })).toEqual(image.png(source));
  }
});

test("a png over 8 MB of pixels converts by rows", () => {
  let source = picture(1700, 1300, true);
  let bytes = split(image.png(source), 40_000);
  expect(image.convert(bytes, { to: "png" })).toEqual(image.png(source));
  expect(image.convert(bytes, { to: "jpeg", width: 900 })).toEqual(
    image.jpeg(image.resize(source, { width: 900 })),
  );
});

test("a png encoder that gets rows can change its mind", () => {
  let width = 640;
  let height = 480;
  let noise = (from: number, to: number, alpha: number) => {
    let source = picture(width, height);
    for (let n = 0; n < source.data.length; n++) {
      let y = Math.floor(n / 4 / width);
      let busy = y >= from && y < to;
      source.data[n] =
        n % 4 < 3 ? (busy ? Math.imul(n, 0x9e3779b1) >>> 24 : 40) : 255;
    }
    if (alpha < height) source.data[alpha * width * 4 + 3] = 9;
    return source;
  };
  for (let [from, to] of [
    [0, height],
    [0, 200],
    [300, height],
    [0, 0],
  ] as const)
    for (let alpha of [0, 250, height - 1, height]) {
      let source = noise(from, to, alpha);
      let whole = image.png(source);
      let rows = image.convert(split(whole, 5000), { to: "png" });
      expect(rows).toEqual(whole);
      expect(image.decode(rows)).toEqual(source);
    }
});

test("a png encoder reads back rows that end just past its input buffer", () => {
  for (let [width, busy] of [
    [1028, 16],
    [1456, 20],
    [2817, 20],
  ] as const) {
    let source = picture(width, 96);
    for (let n = 0; n < source.data.length; n++) {
      let noise = Math.floor(n / 4 / width) < busy;
      source.data[n] =
        n % 4 === 3 ? 255 : noise ? Math.imul(n, 0x9e3779b1) >>> 24 : 40;
    }
    let bytes = image.jpeg(source, { quality: 60 });
    expect(image.convert(bytes, { to: "png" })).toEqual(
      image.png(image.decode(bytes)),
    );
  }
});

test("convert encodes the same bytes as the separate steps", () => {
  let source = picture(330, 270, true);
  let solid = picture(330, 270);
  for (let from of [
    image.png(source),
    image.webp(source),
    image.webp(source, { lossless: true }),
    image.webp(solid),
    image.jpeg(solid),
  ]) {
    let pixels = image.decode(from);
    for (let size of [
      { width: 330, height: 270 },
      { width: 200 },
      { width: 401, height: 500 },
      { width: 330, height: 90 },
      { width: 90, height: 270 },
    ]) {
      let small = image.resize(pixels, size);
      expect(image.convert(from, { to: "png", ...size })).toEqual(
        image.png(small),
      );
      expect(image.convert(from, { to: "webp", ...size })).toEqual(
        image.webp(small),
      );
      for (let chroma of ["4:2:0", "4:4:4"] as const)
        expect(image.convert(from, { to: "jpeg", chroma, ...size })).toEqual(
          image.jpeg(small, { chroma }),
        );
    }
  }
});

test("a progressive jpeg whose restart interval changes between scans", () => {
  let progressive = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wgARCAAmADIDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAMEBQIB/8QAGAEBAQEBAQAAAAAAAAAAAAAAAwIBAAT/3QAEAAT/2gAMAwEAAhADEAAAAboefY2G/wB5aL886FM80S+//9DPvkraNDPsj8bQaMVnsDQFgZ//0WqCNS4GhqQFFAX3/8QAGhABAAMBAQEAAAAAAAAAAAAAAAMSIREBMf/dAAQAB//aAAgBAQABBQLuSubE7krj/9C76o+Lvqj/0e7E5kruxOP/0qo8WyTVUeLP/9Or3FnmqvcXf//EABoRAAIDAQEAAAAAAAAAAAAAAAACAxIhMRH/3QAEAAT/2gAIAQMBAT8BVqDLcVqlz//Ql7hFwk6eH//RXRsFPD//xAAaEQEAAgMBAAAAAAAAAAAAAAABABECEBIh/9oACAECAQE/AXC24Z0VHC29f//QxTmZD1BOdf/RX2B5F91//8QAFBABAAAAAAAAAAAAAAAAAAAAIP/dAAQAB//aAAgBAQAGPwJ//9B//9F//9J//9N//8QAGhAAAgMBAQAAAAAAAAAAAAAAABEBECExIP/aAAgBAQABPyFRocYFGhz/0DFc1xX/AP/RYbEGRhsQ/9LvwR3Z/9NVU7qVVMf/3QAEAAT/2gAMAwEAAgADAAAAELReM//QE9HC/9EGED3/xAAXEQEBAQEAAAAAAAAAAAAAAAABABEh/9oACAEDAQE/EMmNs0iONi//0AsIOorxav/RIOzVyInbF//EABcRAQEBAQAAAAAAAAAAAAAAAAEAERD/2gAIAQIBAT8QWgwWO3//0CYZGiJh5//RQxA6kMc//8QAHRAAAgMBAQADAAAAAAAAAAAAABEBITFREEFxgf/dAAQAB//aAAgBAQABPxCKjNUbEYsmoyF0S7D/0OWfqdrx5ZA/U//RkuD8uqILgyFH/9KZ3RixaM1RE7olVkRWn//T2UczJZ3NhP4+H//Z",
    "base64",
  );
  let baseline = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAmADIDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFBgL/xAAjEAACAAQGAwEAAAAAAAAAAAAAEQECAxMFEhQiIzEEIUFh/8QAGAEBAQADAAAAAAAAAAAAAAAABAMBAgX/xAAdEQACAwADAQEAAAAAAAAAAAABAgADEQQSIRMi/9oADAMBAAIRAxEAPwC7CvLbTIWKb2jjX/GdS8/6Ragu3ab1WfEYZCsTXGi9hexM60H1HE3AMW8KvWRtr+x0S9GvLbTM/ikM7Qa/4zuWF8G1BZu8vVYKhhkCNCZ9AaHQfgF9mfsJnY1ZrpewncmSY+JHO0V8P4kxdTKK8MJygS35mgtS2jP4tsaLGrhbTI+IcrRx7FY2aI3ikBfZAhVmumiwncmRYeJHO0WcPjaTOyjKK8MDyQS3kvwpSoBeHlwXYAZp1MR0kuV+hWvxdABJmIbI2oBh7FNXNmXsbocvYAMVQV2RtJU+RrSS5WJ142ugAGzENkvUAR7FtZMAAWmeon//2Q==",
    "base64",
  );
  for (let scale of [1, 0.5, 0.25, 0.125] as const)
    expect(image.decode(progressive, { scale })).toEqual(
      image.decode(baseline, { scale }),
    );
});

test("convert turns a photo upright", () => {
  let bytes = EXIF.jpeg(smooth(96, 64), tiff(6, true));
  let upright = image.resize(image.decode(bytes), { width: 32 });
  let output = image.decode(image.convert(bytes, { to: "png", width: 32 }));
  expect(drift(output, upright)).toBeLessThan(1);
  let raw = image.convert(bytes, { to: "png", orient: false });
  expect(image.inspect(raw)).toMatchObject({ width: 96, height: 64 });
});

test("the small builds match the full one", async () => {
  let source = picture(90, 70, true);
  let jpeg = await Jpeg.init();
  let png = await Png.init();
  let webp = await Webp.init();
  let resizer = await Resizer.init();
  let options = { quality: 60, chroma: "4:4:4" } as const;

  expect(jpeg.encode(source, options)).toEqual(image.jpeg(source, options));
  expect(png.encode(source)).toEqual(image.png(source));
  expect(webp.encode(source, options)).toEqual(image.webp(source, options));
  expect(webp.encode(source, { lossless: true })).toEqual(
    image.webp(source, { lossless: true }),
  );
  expect(resizer.resize(source, { width: 31 })).toEqual(
    image.resize(source, { width: 31 }),
  );

  let files = {
    jpeg: EXIF.jpeg(source, tiff(6, true)),
    png: EXIF.png(source, tiff(3, false)),
    webp: image.webp(source),
  };
  for (let [name, codec] of Object.entries({ jpeg, png, webp }))
    for (let [format, bytes] of Object.entries(files))
      if (name === format) {
        expect(codec.inspect(bytes)).toEqual(image.inspect(bytes));
        expect(codec.decode(bytes)).toEqual(image.decode(bytes));
      } else {
        expect(reason(() => codec.inspect(bytes))).toBe("unsupported");
        expect(reason(() => codec.decode(bytes))).toBe("unsupported");
      }
  expect(jpeg.decode(files.jpeg, { scale: 0.5 })).toEqual(
    image.decode(files.jpeg, { scale: 0.5 }),
  );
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

test("an unchanged size copies only the pixel view", async () => {
  let data = new Uint8ClampedArray(24);
  data.set([25, 34, 78, 0, 80, 32, 10, 255], 5);
  let source = { width: 2, height: 1, data: data.subarray(5, 13) };
  for (let api of [image, await Resizer.init()]) {
    let copy = api.resize(source, {});
    expect(copy).toEqual(source);
    expect(copy.data.buffer).not.toBe(data.buffer);
    expect(copy.data.byteLength).toBe(copy.data.buffer.byteLength);
    expect(() => api.resize({ ...source, width: 3 }, {})).toThrow(RangeError);
  }
});

test("blending rows matches one column at a time", async () => {
  let resizer = await Resizer.init();
  for (let width of [7, 8, 9, 15, 16, 17, 33]) {
    let source = picture(width, 101);
    for (let n = 0; n < source.data.length; n++)
      source.data[n] = Math.imul(n, 0x9e3779b1) >>> 24;
    for (let height of [7, 117]) {
      let data = new Uint8ClampedArray(width * height * 4);
      for (let x = 0; x < width; x++) {
        let column = picture(1, source.height);
        for (let y = 0; y < source.height; y++) {
          let at = (y * width + x) * 4;
          column.data.set(source.data.subarray(at, at + 4), y * 4);
        }
        let strip = image.resize(column, { width: 1, height });
        for (let y = 0; y < height; y++)
          data.set(strip.data.subarray(y * 4, y * 4 + 4), (y * width + x) * 4);
      }
      expect(image.resize(source, { width, height }).data).toEqual(data);
      expect(resizer.resize(source, { width, height }).data).toEqual(data);
    }
  }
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

/** A TIFF block with one entry: the orientation. */
function tiff(orientation: number, little: boolean): Uint8Array {
  let data = new Uint8Array(26);
  let view = new DataView(data.buffer);
  data.set(little ? [73, 73] : [77, 77]);
  view.setUint16(2, 42, little);
  view.setUint32(4, 8, little);
  view.setUint16(8, 1, little);
  view.setUint16(10, 0x0112, little);
  view.setUint16(12, 3, little);
  view.setUint32(14, 1, little);
  view.setUint16(18, orientation, little);
  return data;
}

let text = (value: string) => new TextEncoder().encode(value);

function join(...parts: Uint8Array[]): Uint8Array {
  return new Uint8Array(Buffer.concat(parts));
}

function number(value: number, little = false): Uint8Array {
  let data = new Uint8Array(4);
  new DataView(data.buffer).setUint32(0, value, little);
  return data;
}

const EXIF = {
  jpeg(source: Pixels, exif: Uint8Array) {
    let bytes = image.jpeg(source, { quality: 100, chroma: "4:4:4" });
    let head = new Uint8Array([255, 0xe1, 0, exif.length + 8]);
    let block = join(head, text("Exif\0\0"), exif);
    return join(bytes.subarray(0, 2), block, bytes.subarray(2));
  },
  png(source: Pixels, exif: Uint8Array) {
    let bytes = image.png(source);
    let chunk = join(text("eXIf"), exif);
    let block = join(number(exif.length), chunk, number(Bun.hash.crc32(chunk)));
    return join(bytes.subarray(0, 33), block, bytes.subarray(33));
  },
  webp(source: Pixels, exif: Uint8Array) {
    let bytes = image.webp(source, { lossless: true });
    let size = new Uint8Array(10);
    size.set([8, 0, 0, 0, source.width - 1, 0, 0, source.height - 1]);
    let body = join(
      text("WEBPVP8X"),
      number(10, true),
      size,
      bytes.subarray(12),
      text("EXIF"),
      number(exif.length, true),
      exif,
    );
    return join(text("RIFF"), number(body.length, true), body);
  },
};

const TURNS: Record<number, (x: number, y: number) => [number, number]> = {
  1: (x, y) => [x, y],
  2: (x, y) => [47 - x, y],
  3: (x, y) => [47 - x, 34 - y],
  4: (x, y) => [x, 34 - y],
  5: (x, y) => [y, x],
  6: (x, y) => [34 - y, x],
  7: (x, y) => [34 - y, 47 - x],
  8: (x, y) => [y, 47 - x],
};

for (let [format, write] of Object.entries(EXIF))
  test(`${format} orientation`, () => {
    let source = picture(48, 35);
    for (let [name, turn] of Object.entries(TURNS)) {
      let orientation = Number(name);
      let bytes = write(source, tiff(orientation, orientation % 2 === 0));
      let raw = image.decode(bytes, { orient: false });
      let { width, height, data } = image.decode(bytes);
      expect(image.inspect(bytes)).toMatchObject({
        width,
        height,
        orientation,
      });
      expect([raw.width, raw.height]).toEqual([48, 35]);
      expect([width, height]).toEqual(orientation < 5 ? [48, 35] : [35, 48]);
      for (let y = 0; y < 35; y++)
        for (let x = 0; x < 48; x++) {
          let [toX, toY] = turn(x, y);
          let from = (y * 48 + x) * 4;
          let to = (toY * width + toX) * 4;
          if (
            data[to] !== raw.data[from] ||
            data[to + 1] !== raw.data[from + 1]
          )
            throw new Error(`Orientation ${orientation} moved ${x},${y}`);
        }
    }
  });

test("a png with spare data or a missing palette color", () => {
  let head = Buffer.from([0, 0, 0, 2, 0, 0, 0, 1, 8, 3, 0, 0, 0]);
  let body = deflateSync(Buffer.from([0, 0, 1]));
  let file = join(
    Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10),
    piece("IHDR", head),
    piece("PLTE", Uint8Array.of(1, 2, 3)),
    piece("IDAT", join(body, text("spare"))),
    piece("IEND", new Uint8Array()),
  );
  expect([...image.decode(file).data]).toEqual([1, 2, 3, 255, 0, 0, 0, 255]);
});

function piece(name: string, body: Uint8Array): Uint8Array {
  let named = join(text(name), body);
  return join(number(body.length), named, number(crc32(named)));
}

test("png of any height", () => {
  for (let height = 1; height < 300; height++) {
    let source = picture(9, height, height % 2 === 0);
    expect(image.decode(image.png(source))).toEqual(source);
  }
});

test("convert a turned picture", () => {
  let bytes = EXIF.jpeg(picture(48, 35), tiff(6, true));
  let pixels = image.decode(bytes);
  expect(image.convert(bytes, { to: "webp" })).toEqual(image.webp(pixels));
  expect(image.convert(bytes, { to: "webp", lossless: true })).toEqual(
    image.webp(pixels, { lossless: true }),
  );
  expect(image.convert(bytes, { to: "jpeg" })).toEqual(image.jpeg(pixels));
});

test("turned bands reach each encoder in order", () => {
  let source = picture(79, 65, true);
  for (let turn = 2; turn <= 8; turn++) {
    let bytes = EXIF.png(source, tiff(turn, true));
    let pixels = image.decode(bytes);
    expect(image.convert(bytes, { to: "png" })).toEqual(image.png(pixels));
    expect(image.convert(bytes, { to: "jpeg" })).toEqual(image.jpeg(pixels));
    for (let lossless of [false, true])
      expect(image.convert(bytes, { to: "webp", lossless })).toEqual(
        image.webp(pixels, { lossless }),
      );
  }
});

test("convert samples upright pixels for every orientation", () => {
  for (let [w, h, width, height] of [
    [2, 1, 1, 1],
    [1, 2, 1, 1],
    [48, 36, 24, 18],
    [47, 26, 21, 12],
    [24, 19, 50, 37],
  ]) {
    let source = picture(w, h, true);
    for (let turn = 1; turn <= 8; turn++) {
      let bytes = EXIF.png(source, tiff(turn, true));
      let upright = image.decode(bytes);
      for (let filter of [
        "nearest",
        "box",
        "bilinear",
        "bicubic",
        "lanczos",
      ] as const) {
        let size =
          turn < 5 ? { width, height } : { width: height, height: width };
        let options = { ...size, filter };
        let output = image.convert(bytes, { to: "png", ...options });
        expect(image.decode(output)).toEqual(image.resize(upright, options));
        let raw = image.convert(bytes, {
          to: "png",
          ...options,
          orient: false,
        });
        expect(image.decode(raw)).toEqual(image.resize(source, options));
      }
    }
  }
});

test("scaled JPEGs resize in upright coordinates", () => {
  for (let turn = 1; turn <= 8; turn++) {
    let bytes = EXIF.jpeg(picture(144, 96), tiff(turn, true));
    let pixels = image.decode(bytes, { scale: 0.25 });
    let width = turn < 5 ? 18 : 12;
    for (let filter of ["nearest", "lanczos"] as const) {
      let output = image.convert(bytes, { to: "png", width, filter });
      expect(image.decode(output)).toEqual(
        image.resize(pixels, { width, filter }),
      );
    }
  }
});

test("nearest samples whole pixels across row batches", async () => {
  let resizer = await Resizer.init();
  for (let [w, h, width, height] of [
    [50, 38, 25, 19],
    [50, 38, 100, 76],
    [50, 38, 50, 91],
    [50, 38, 7, 11],
    [50, 38, 61, 34],
    [2, 93, 7, 3],
    [1024, 93, 7, 3],
  ]) {
    let source = picture(w, h, true);
    for (let n = 0; n < source.data.length; n++)
      source.data[n] = Math.imul(n, 0x9e3779b1) >>> 24;
    let bytes = image.png(source);
    let options: ResizeOptions = { width, height, filter: "nearest" };
    let data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
      let row = Math.floor(((y + 0.5) * source.height) / height);
      for (let x = 0; x < width; x++) {
        let col = Math.floor(((x + 0.5) * source.width) / width);
        let at = (row * source.width + col) * 4;
        data.set(source.data.subarray(at, at + 4), (y * width + x) * 4);
      }
    }
    expect(image.resize(source, options).data).toEqual(data);
    expect(resizer.resize(source, options).data).toEqual(data);
    let out = image.convert(bytes, { to: "png", ...options });
    expect(image.decode(out).data).toEqual(data);
  }
});

test("inspect skips whole JPEG segments, not embedded markers", async () => {
  let bytes = EXIF.jpeg(picture(61, 45), tiff(6, true));
  let block = new Uint8Array(8194);
  block.set([0xff, 0xe2, 0x20, 0, 0xff, 0xda]);
  let scan = Buffer.from(bytes).indexOf(Uint8Array.of(0xff, 0xda));
  let exif = bytes.subarray(2, 38);
  let file = join(
    bytes.subarray(0, 2),
    block,
    bytes.subarray(38, scan),
    exif,
    bytes.subarray(scan),
  );
  let expected = image.inspect(bytes);
  expect(image.inspect(file)).toEqual(expected);
  expect((await Jpeg.init()).inspect(file)).toEqual(expected);
  expect(image.decode(file)).toEqual(image.decode(bytes));
});

test("orientation needs one SHORT value", () => {
  for (let little of [false, true]) {
    for (let count of [0, 2, 65537]) {
      let exif = tiff(6, little);
      new DataView(exif.buffer).setUint32(14, count, little);
      for (let write of Object.values(EXIF)) {
        let bytes = write(picture(17, 23), exif);
        expect(image.inspect(bytes).orientation).toBe(1);
        expect(image.decode(bytes)).toEqual(
          image.decode(bytes, { orient: false }),
        );
        expect(image.inspect(image.convert(bytes, { to: "png" })).width).toBe(
          17,
        );
      }
    }
  }
});

test("a damaged orientation is ignored", () => {
  let source = picture(48, 35);
  for (let exif of [
    tiff(0, true),
    tiff(9, false),
    tiff(6, true).subarray(0, 15),
    new Uint8Array(26),
    new Uint8Array(3),
  ])
    expect(image.inspect(EXIF.jpeg(source, exif)).orientation).toBe(1);
});
