import { expect, test } from "bun:test";
import { crc32, deflateSync } from "node:zlib";

import { Image, ImageError } from "../dist/index.js";
import { Jpeg } from "../dist/jpeg.js";
import { Png } from "../dist/png.js";
import { Webp } from "../dist/webp.js";

import type { DecodeOptions } from "../dist/index.js";

let image = await Image.init();
let source = {
  width: 4,
  height: 2,
  data: Uint8ClampedArray.from([
    24, 80, 203, 0, 70, 90, 128, 1, 120, 34, 90, 128, 134, 120, 211, 255, 255,
    255, 255, 180, 0, 0, 0, 42, 140, 222, 50, 111, 27, 31, 35, 66,
  ]),
};
let srgb = {
  ...source,
  data: Uint8ClampedArray.from([
    0, 79, 208, 0, 57, 90, 130, 1, 140, 28, 91, 128, 140, 121, 215, 255, 255,
    255, 255, 180, 0, 0, 0, 42, 80, 223, 0, 111, 18, 25, 30, 66,
  ]),
};

/** The matrix and gamma of the NASA photo in bench, with one shared curve. */
function adobe() {
  let out = Buffer.alloc(312);
  out.writeUInt32BE(out.length);
  out.writeUInt16BE(0x0210, 8);
  out.write("mntrRGB XYZ ", 12);
  out.write("acsp", 36);
  out.writeUInt32BE(7, 128);
  let xyz = [
    [0x9c18, 0x4fa5, 0x04fc],
    [0x348d, 0xa02c, 0x0f95],
    [0x2631, 0x102f, 0xbe9c],
    [0xf6d6, 0x10000, 0xd32d],
  ];
  for (let [i, word] of xyz[3].entries()) out.writeUInt32BE(word, 68 + i * 4);
  let names = ["rXYZ", "gXYZ", "bXYZ", "wtpt", "rTRC", "gTRC", "bTRC"];
  for (let [i, name] of names.entries()) {
    let at = 132 + i * 12;
    let offset = i < 4 ? 216 + i * 20 : 296;
    out.write(name, at);
    out.writeUInt32BE(offset, at + 4);
    out.writeUInt32BE(i < 4 ? 20 : 14, at + 8);
    if (i < 4) {
      out.write("XYZ ", offset);
      for (let [j, word] of xyz[i].entries())
        out.writeUInt32BE(word, offset + 8 + j * 4);
    }
  }
  out.write("curv", 296);
  out.writeUInt32BE(1, 304);
  out.writeUInt16BE(563, 308);
  return out;
}

function png(
  profile: Uint8Array,
  method = 0,
  file: Uint8Array = image.png(source),
) {
  let body = Buffer.concat([
    Buffer.from("iCCPtest\0"),
    Uint8Array.of(method),
    deflateSync(profile),
  ]);
  let chunk = Buffer.alloc(body.length + 8);
  chunk.writeUInt32BE(body.length - 4);
  chunk.set(body, 4);
  chunk.writeUInt32BE(crc32(body), body.length + 4);
  return Buffer.concat([file.subarray(0, 33), chunk, file.subarray(33)]);
}

function part(profile: Uint8Array, index: number, total: number) {
  let head = Buffer.alloc(18);
  head.set([255, 0xe2]);
  head.writeUInt16BE(profile.length + 16, 2);
  head.write("ICC_PROFILE\0", 4);
  head[16] = index;
  head[17] = total;
  return Buffer.concat([head, profile]);
}

function jpeg(...parts: Uint8Array[]) {
  let file = image.jpeg(source, { quality: 95, chroma: "4:4:4" });
  return Buffer.concat([file.subarray(0, 2), ...parts, file.subarray(2)]);
}

function webp(profile: Uint8Array) {
  let body = image.webp(source, { lossless: true }).subarray(12);
  let head = Buffer.alloc(38);
  head.write("RIFF");
  head.writeUInt32LE(head.length - 8 + profile.length + body.length, 4);
  head.write("WEBPVP8X", 8);
  head.writeUInt32LE(10, 16);
  head[20] = 0x30;
  head[24] = source.width - 1;
  head[27] = source.height - 1;
  head.write("ICCP", 30);
  head.writeUInt32LE(profile.length, 34);
  return Buffer.concat([head, profile, body]);
}

test("sRGB conversion keeps alpha and happens before resize and encode", async () => {
  let raw: DecodeOptions = { icc: false };
  for (let [bytes, codec] of [
    [png(adobe()), await Png.init()],
    [webp(adobe()), await Webp.init()],
  ] as const) {
    for (let api of [image, codec]) {
      expect(api.decode(bytes)).toEqual(srgb);
      expect(api.decode(bytes, raw)).toEqual(source);
      expect(api.decode(bytes, { icc: true })).toEqual(srgb);
    }
    let resized = image.resize(srgb, { width: 2 });
    expect(image.decode(image.convert(bytes, { to: "png", width: 2 }))).toEqual(
      resized,
    );
    expect(image.convert(bytes, { to: "jpeg" })).toEqual(image.jpeg(srgb));
    expect(image.convert(bytes, { to: "webp", lossless: true })).toEqual(
      image.webp(srgb, { lossless: true }),
    );
    expect(image.decode(image.convert(bytes, { to: "png", ...raw }))).toEqual(
      source,
    );
    expect(() => image.decode(bytes, { limit: 7 })).toThrow(ImageError);
    expect(() => image.convert(bytes, { to: "png", limit: 7 })).toThrow(
      ImageError,
    );
  }
});

test("JPEG ICC fragments use their sequence numbers", async () => {
  let profile = adobe();
  let a = part(profile.subarray(0, 151), 1, 2);
  let b = part(profile.subarray(151), 2, 2);
  let plain = image.decode(jpeg());
  let expected = image.decode(jpeg(part(profile, 1, 1)));
  expect(expected).not.toEqual(plain);
  for (let api of [image, await Jpeg.init()]) {
    expect(api.decode(jpeg(b, a))).toEqual(expected);
    expect(api.decode(jpeg(a, b), { icc: false })).toEqual(plain);
    for (let parts of [
      [a],
      [b],
      [a, a, b],
      [part(profile, 0, 1)],
      [a, part(profile, 2, 3)],
    ])
      expect(api.decode(jpeg(...parts))).toEqual(plain);
  }
});

test("linear, sampled and parametric curves", () => {
  let linear = adobe();
  linear.writeUInt32BE(0, 304);
  let expected = image.decode(png(linear));
  expect(expected).not.toEqual(source);
  let sampled = Buffer.from(linear);
  sampled.writeUInt32BE(2, 304);
  sampled.writeUInt32BE(65535, 308);
  for (let i of [188, 200, 212]) sampled.writeUInt32BE(16, i);
  expect(image.decode(png(sampled))).toEqual(expected);
  sampled.writeUInt32BE(0xffff0000, 308);
  expect(image.decode(png(sampled))).toEqual(source);
  for (let kind of [0, 1, 2, 3, 4]) {
    let bytes = Buffer.concat([linear, Buffer.alloc(24)]);
    bytes.writeUInt32BE(bytes.length);
    bytes[8] = 4;
    for (let i of [188, 200, 212]) bytes.writeUInt32BE(40, i);
    bytes.write("para", 296);
    bytes.writeUInt16BE(kind, 304);
    bytes.writeUInt32BE(65536, 308);
    bytes.writeUInt32BE(65536, 312);
    if (kind >= 3) bytes.writeUInt32BE(65536, 320);
    bytes.writeUInt32BE(32768, 324);
    expect(image.decode(png(bytes))).toEqual(expected);
  }
});

test("a gray profile only applies to gray samples", () => {
  let profile = adobe();
  profile.write("GRAY", 16);
  profile.write("kTRC", 180);
  profile.writeUInt16BE(256, 308);
  let gray = Buffer.from(
    "89504e470d0a1a0a0000000d4948445200000004000000010800000000dc5750110000000970485973000003e8000003e801b57b526b0000000d49444154089963607068f80f0002c401c01ae96a050000000049454e44ae426082",
    "hex",
  );
  let output = image.decode(png(profile, 0, gray));
  expect([...output.data]).toEqual([
    0, 0, 0, 255, 137, 137, 137, 255, 188, 188, 188, 255, 255, 255, 255, 255,
  ]);
  expect(image.decode(png(profile))).toEqual(source);
  expect(image.decode(png(adobe(), 0, gray))).toEqual(image.decode(gray));
});

test("unusable profiles leave valid pixels alone", () => {
  let invalid = [new Uint8Array(), adobe().subarray(0, 130)];
  for (let [at, value] of [
    [0, 200],
    [36, 0],
    [128, 0xffffffff],
    [136, 0xffffffff],
    [140, 0xffffffff],
    [304, 0xffffffff],
  ]) {
    let bytes = adobe();
    bytes.writeUInt32BE(value, at);
    invalid.push(bytes);
  }
  for (let [at, text] of [
    [16, "CMYK"],
    [20, "Lab "],
    [132, "A2B0"],
    [296, "other"],
  ] as const) {
    let bytes = adobe();
    bytes.write(text, at);
    invalid.push(bytes);
  }
  for (let profile of invalid) {
    expect(image.decode(png(profile))).toEqual(source);
    expect(image.decode(webp(profile))).toEqual(source);
  }
  let large = Buffer.alloc(1024 * 1024 + 4);
  large.set(adobe());
  large.writeUInt32BE(large.length);
  expect(image.decode(png(large))).toEqual(source);
  expect(image.decode(png(adobe(), 1))).toEqual(source);
  let damaged = png(adobe());
  damaged[49] ^= 1;
  expect(image.decode(damaged)).toEqual(source);
  let end = 41 + damaged.readUInt32BE(33);
  damaged.writeUInt32BE(crc32(damaged.subarray(37, end)), end);
  expect(image.decode(damaged)).toEqual(source);
  expect(image.decode(png(adobe()))).toEqual(srgb);
  expect(image.decode(image.png(source))).toEqual(source);
});
