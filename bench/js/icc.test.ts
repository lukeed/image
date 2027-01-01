import { expect, test } from "bun:test";
import sharp from "sharp";

import { Image } from "../../dist/index.js";
import { Jpeg } from "../../dist/jpeg.js";
import { Png } from "../../dist/png.js";
import { Webp } from "../../dist/webp.js";

let image = await Image.init();
let codecs = {
  jpeg: await Jpeg.init(),
  png: await Png.init(),
  webp: await Webp.init(),
};
let width = 99;
let height = 73;
let data = Buffer.alloc(width * height * 4);
for (let i = 0; i < data.length; i++)
  data[i] = Math.imul(i * i + i, 0x9e3779b1) >>> 24;

for (let format of ["jpeg", "png", "webp"] as const)
  for (let profile of ["p3", "srgb"] as const)
    test(`${format} with ${profile} matches sharp`, async () => {
      let input = sharp(data, { raw: { width, height, channels: 4 } })
        .withMetadata({ orientation: 6 })
        .withIccProfile(profile);
      let bytes = await input[format]().toBuffer();
      let expected = await sharp(bytes)
        .autoOrient()
        .ensureAlpha()
        .raw()
        .toBuffer();
      let unturned = await sharp(bytes).ensureAlpha().raw().toBuffer();
      let raw = await sharp(bytes, { ignoreIcc: true })
        .autoOrient()
        .ensureAlpha()
        .raw()
        .toBuffer();
      expect(expected.equals(raw)).toBe(profile === "srgb");
      for (let codec of [image, codecs[format]]) {
        let managed = codec.decode(bytes);
        expect([managed.width, managed.height]).toEqual([height, width]);
        expect(Buffer.from(managed.data.buffer)).toEqual(expected);
        expect(
          Buffer.from(codec.decode(bytes, { orient: false }).data.buffer),
        ).toEqual(unturned);
        expect(
          Buffer.from(codec.decode(bytes, { icc: false }).data.buffer),
        ).toEqual(raw);
      }
      let output = image.convert(bytes, { to: "png" });
      expect((await sharp(output).metadata()).hasProfile).toBe(false);
      expect(await sharp(output).ensureAlpha().raw().toBuffer()).toEqual(
        expected,
      );
      let thumb = image.convert(bytes, { to: "png", width: 52 });
      expect(image.decode(thumb)).toEqual(
        image.resize(image.decode(bytes), { width: 52 }),
      );
    });

test("profiled progressive JPEG scales before color and resize", async () => {
  let bytes = await sharp(data, { raw: { width, height, channels: 4 } })
    .withIccProfile("p3")
    .jpeg({ progressive: true })
    .toBuffer();
  let expected = await sharp(bytes).ensureAlpha().raw().toBuffer();
  expect(Buffer.from(image.decode(bytes).data.buffer)).toEqual(expected);
  for (let icc of [true, false]) {
    let scaled = codecs.jpeg.decode(bytes, { icc, scale: 0.25 });
    let small = image.convert(bytes, { to: "png", width: 12, height: 9, icc });
    expect(image.decode(small)).toEqual(
      image.resize(scaled, { width: 12, height: 9 }),
    );
  }
});
