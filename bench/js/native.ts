import { PNG } from "pngjs";
import sharp from "sharp";

import { own, QUALITY } from "./codecs";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data } from "./codecs";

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
