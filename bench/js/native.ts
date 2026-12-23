import { PNG } from "pngjs";
import sharp from "sharp";

import { own, QUALITY } from "./codecs";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data, Job } from "./codecs";

sharp.concurrency(1);
sharp.cache(false);

let decode = async (data: Data): Promise<Pixels> => {
  let { data: pixels, info } = await sharp(data)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return own({ width: info.width, height: info.height, data: pixels });
};

let open = ({ width, height, data }: Pixels) =>
  sharp(data, { raw: { width, height, channels: 4 } });

export const native: Record<string, Codec> = {
  pngjs: {
    decode: { png: (data) => own(PNG.sync.read(Buffer.from(data.buffer))) },
    png({ width, height, data }) {
      let image = new PNG({ width, height });
      image.data = Buffer.from(data.buffer);
      return PNG.sync.write(image);
    },
  },
  "sharp (native)": {
    decode: { jpeg: decode, png: decode, webp: decode },
    resize: async (pixels, width, height) =>
      own({
        width,
        height,
        data: await open(pixels)
          .resize(width, height, { fit: "fill", kernel: "lanczos3" })
          .raw()
          .toBuffer(),
      }),
    jpeg: (pixels, quality) => open(pixels).jpeg({ quality }).toBuffer(),
    png: (pixels) => open(pixels).png().toBuffer(),
    webp: (pixels, quality) => open(pixels).webp({ quality }).toBuffer(),
    lossless: (pixels) => open(pixels).webp({ lossless: true }).toBuffer(),
    convert(data, { to, width, height }) {
      let image = sharp(data);
      if (width)
        image = image.resize(width, height, {
          fit: "fill",
          kernel: "lanczos3",
        });
      return image.toFormat(to, { quality: QUALITY }).toBuffer();
    },
  },
};

/** Bun.Image has no raw pixels, so its encoders read an uncompressed BMP. */
export function bun(): Record<string, Codec> {
  let files = new WeakMap<Pixels, Data>();
  let encode = (data: Data, { to, width, height }: Job) => {
    let image = new Bun.Image(data);
    if (width) image.resize(width, height, { filter: "lanczos3" });
    return image[to]({ quality: QUALITY }).bytes();
  };
  let open = (pixels: Pixels) => {
    let file = files.get(pixels);
    if (!file) files.set(pixels, (file = bitmap(pixels)));
    return file;
  };
  return {
    "Bun.Image (native)": {
      jpeg: (pixels, quality) =>
        new Bun.Image(open(pixels)).jpeg({ quality }).bytes(),
      png: (pixels) => new Bun.Image(open(pixels)).png().bytes(),
      webp: (pixels, quality) =>
        new Bun.Image(open(pixels)).webp({ quality }).bytes(),
      lossless: (pixels) =>
        new Bun.Image(open(pixels)).webp({ lossless: true }).bytes(),
      convert: encode,
    },
  };
}

function bitmap({ width, height, data }: Pixels): Data {
  let output = new Uint8Array(54 + data.length);
  let view = new DataView(output.buffer);
  output.set([0x42, 0x4d]);
  view.setUint32(2, output.length, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, -height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 32, true);
  for (let n = 0; n < data.length; n += 4) {
    output[54 + n] = data[n + 2];
    output[55 + n] = data[n + 1];
    output[56 + n] = data[n];
    output[57 + n] = data[n + 3];
  }
  return output;
}
