import { expect, test } from "bun:test";

import { Image } from "../dist/index.js";

let image = await Image.init();
let red = Uint8ClampedArray.of(255, 0, 0, 255);

for (let [format, bytes] of [
  [
    "bmp",
    Buffer.from(
      "424d3a0000000000000036000000280000000100000001000000010018000000000004000000000000000000000000000000000000000000ff00",
      "hex",
    ),
  ],
  [
    "qoi",
    Buffer.from("716f696600000001000000010300feff00000000000000000001", "hex"),
  ],
  ["ppm", Buffer.from("P3\n1 1\n255\n255 0 0\n")],
  ["ppm", Buffer.from("P6\n1 1\n255\n\xff\0\0", "latin1")],
  [
    "gif",
    Buffer.from(
      "474946383961010001008000004c6971ff000021ff0b4e45545343415045322e30030100000021f90405050000002c00000000010001000002024c010021f90405050000002c0000000001000100804c69710000ff02024c01003b",
      "hex",
    ),
  ],
  [
    "webp",
    Buffer.from(
      "524946468400000057454250565038580a00000002000000000000000000414e494d06000000ffffffff0000414e4d4628000000000000000000000000000000320000025650384c0f0000002f000000000710fd8ffe0722a2ff0100414e4d4628000000000000000000000000000000320000005650384c0f0000002f000000000710d1fffe0722a2ff0100",
      "hex",
    ),
  ],
] as const)
  test(`${format} first frame (${bytes.length} bytes)`, () => {
    expect(image.inspect(bytes)).toMatchObject({ format, width: 1, height: 1 });
    expect(image.decode(bytes).data).toEqual(red);
    let png = image.convert(bytes, { to: "png" });
    expect(image.decode(png).data).toEqual(red);
  });
