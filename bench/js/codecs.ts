import {
  initPhoton,
  PhotonImage,
  resize as photonResize,
} from "@cf-wasm/photon/others";
import jpegDecode, { init as initJpegDecode } from "@jsquash/jpeg/decode.js";
import jpegEncode, { init as initJpegEncode } from "@jsquash/jpeg/encode.js";
import pngDecode, { init as initPngDecode } from "@jsquash/png/decode.js";
import pngEncode, { init as initPngEncode } from "@jsquash/png/encode.js";
import squashResize, { initResize } from "@jsquash/resize";
import webpDecode, { init as initWebpDecode } from "@jsquash/webp/decode.js";
import webpEncode, { init as initWebpEncode } from "@jsquash/webp/encode.js";
import * as fast from "fast-png";
import * as jpegjs from "jpeg-js";
import { Pica } from "pica";
import * as upng from "upng-js";

import { Image } from "../../dist/index.js";

import type { Pixels } from "../../dist/index.js";

export type Data = Uint8Array<ArrayBuffer>;
export type Kind = "jpeg" | "png" | "webp";
type Later<T> = T | Promise<T>;

/** `width` and `height` are left out when the size stays the same. */
export type Job = { to: Kind; width?: number; height?: number };

export const QUALITY = 80;

export type Codec = {
  decode?: Partial<Record<Kind, (data: Data) => Later<Pixels>>>;
  resize?: (pixels: Pixels, width: number, height: number) => Later<Pixels>;
  jpeg?: (pixels: Pixels, quality: number) => Later<Uint8Array>;
  png?: (pixels: Pixels) => Later<Uint8Array>;
  /** Lossless. */
  webp?: (pixels: Pixels) => Later<Uint8Array>;
  /** File to file. Leave out to run decode, resize and encode in turn. */
  convert?: (data: Data, job: Job) => Later<Uint8Array>;
};

export const WASM = {
  image: "@lukeed/image/image.wasm",
  photon: "@cf-wasm/photon/dist/lib/photon_rs_bg.wasm",
  jpegDecode: "@jsquash/jpeg/codec/dec/mozjpeg_dec.wasm",
  jpegEncode: "@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm",
  png: "@jsquash/png/codec/pkg/squoosh_png_bg.wasm",
  resize: "@jsquash/resize/lib/resize/pkg/squoosh_resize_bg.wasm",
  webpDecode: "@jsquash/webp/codec/dec/webp_dec.wasm",
  webpEncode: "@jsquash/webp/codec/enc/webp_enc_simd.wasm",
} as const;

export type Modules = Record<keyof typeof WASM, WebAssembly.Module>;

export async function create(modules: Modules): Promise<Record<string, Codec>> {
  await initPhoton(modules.photon);
  await initJpegDecode(modules.jpegDecode);
  await initJpegEncode(modules.jpegEncode);
  await initPngDecode(modules.png);
  await initPngEncode(modules.png);
  await initResize(modules.resize);
  await initWebpDecode(modules.webpDecode);
  await initWebpEncode(modules.webpEncode);

  let image = new Image(modules.image);
  let pica = new Pica({ features: ["js", "wasm"] });

  return {
    "@lukeed/image": {
      decode: {
        jpeg: (data) => image.decode(data),
        png: (data) => image.decode(data),
        webp: (data) => image.decode(data),
      },
      resize: (pixels, width, height) =>
        image.resize(pixels, { width, height }),
      jpeg: (pixels, quality) => image.jpeg(pixels, { quality }),
      png: (pixels) => image.png(pixels),
      webp: (pixels) => image.webp(pixels),
      convert(data, { to, width, height }) {
        let info = image.inspect(data);
        let fits = (scale: number) =>
          !!width && info.width * scale >= width * 2;
        let scale = ([0.125, 0.25, 0.5] as const).find(fits);
        let pixels = image.decode(data, { scale });
        if (width) pixels = image.resize(pixels, { width, height });
        return to === "jpeg"
          ? image.jpeg(pixels, { quality: QUALITY })
          : image[to](pixels);
      },
    },
    "@jsquash/*": {
      decode: {
        jpeg: async (data) => own(await jpegDecode(data.buffer)),
        png: async (data) => own(await pngDecode(data.buffer)),
        webp: async (data) => own(await webpDecode(data.buffer)),
      },
      resize: async (pixels, width, height) =>
        own(
          await squashResize(frame(pixels), {
            width,
            height,
            linearRGB: false,
          }),
        ),
      jpeg: async (pixels, quality) =>
        new Uint8Array(await jpegEncode(frame(pixels), { quality })),
      png: async (pixels) => new Uint8Array(await pngEncode(frame(pixels))),
      webp: async (pixels) =>
        new Uint8Array(
          await webpEncode(frame(pixels), {
            lossless: 1,
            quality: 75,
            exact: 1,
          }),
        ),
    },
    "@jsquash/* (baseline)": {
      jpeg: async (pixels, quality) =>
        new Uint8Array(
          await jpegEncode(frame(pixels), {
            quality,
            baseline: true,
            progressive: false,
            optimize_coding: false,
          }),
        ),
    },
    "@cf-wasm/photon": {
      decode: { jpeg: photon, png: photon, webp: photon },
      resize: (pixels, width, height) =>
        using(load(pixels), (source) =>
          using(photonResize(source, width, height, 5), read),
        ),
      jpeg: (pixels, quality) =>
        using(load(pixels), (source) => source.get_bytes_jpeg(quality)),
      png: (pixels) => using(load(pixels), (source) => source.get_bytes()),
      webp: (pixels) =>
        using(load(pixels), (source) => source.get_bytes_webp()),
      convert: (data, { to, width, height }) => {
        let write = (image: PhotonImage) =>
          to === "jpeg"
            ? image.get_bytes_jpeg(QUALITY)
            : to === "png"
              ? image.get_bytes()
              : image.get_bytes_webp();
        return using(PhotonImage.new_from_byteslice(data), (source) =>
          width && height
            ? using(photonResize(source, width, height, 5), write)
            : write(source),
        );
      },
    },
    "jpeg-js": {
      decode: {
        jpeg: (data) =>
          own(
            jpegjs.decode(data, {
              useTArray: true,
              formatAsRGBA: true,
              maxMemoryUsageInMB: 2048,
            }),
          ),
      },
      jpeg: ({ width, height, data }, quality) =>
        jpegjs.encode({ width, height, data: bytes(data) }, quality).data,
    },
    "fast-png": {
      decode: { png: (data) => expand(fast.decode(data)) },
      png: ({ width, height, data }) =>
        fast.encode({ width, height, data, channels: 4, depth: 8 }),
    },
    "upng-js": {
      decode: {
        png(data) {
          let source = upng.decode(data.buffer);
          return {
            width: source.width,
            height: source.height,
            data: new Uint8ClampedArray(upng.toRGBA8(source)[0]),
          };
        },
      },
      png: ({ width, height, data }) =>
        new Uint8Array(upng.encode([data.buffer], width, height, 0)),
    },
    pica: {
      resize: async ({ width, height, data }, toWidth, toHeight) => ({
        width: toWidth,
        height: toHeight,
        data: clamp(
          await pica.resizeBuffer({
            src: bytes(data),
            width,
            height,
            toWidth,
            toHeight,
            filter: "lanczos3",
          }),
        ),
      }),
    },
  };
}

type Raw = {
  width: number;
  height: number;
  data: Uint8Array | Uint8ClampedArray;
};

/** Gives the pixels their own buffer, because some libraries read `data.buffer`. */
export function own({ width, height, data }: Raw): Pixels {
  return { width, height, data: clamp(data) };
}

function clamp(
  data: Uint8Array | Uint8ClampedArray,
): Uint8ClampedArray<ArrayBuffer> {
  let { buffer, byteLength } = data;
  return buffer instanceof ArrayBuffer && buffer.byteLength === byteLength
    ? new Uint8ClampedArray(buffer)
    : new Uint8ClampedArray(data);
}

function bytes({ buffer }: Uint8ClampedArray<ArrayBuffer>): Data {
  return new Uint8Array(buffer);
}

function frame({ width, height, data }: Pixels): ImageData {
  return new ImageData(data, width, height);
}

function photon(data: Data): Pixels {
  return using(PhotonImage.new_from_byteslice(data), read);
}

function load({ width, height, data }: Pixels): PhotonImage {
  return new PhotonImage(bytes(data), width, height);
}

function read(image: PhotonImage): Pixels {
  return own({
    width: image.get_width(),
    height: image.get_height(),
    data: image.get_raw_pixels(),
  });
}

function using<T>(image: PhotonImage, call: (image: PhotonImage) => T): T {
  try {
    return call(image);
  } finally {
    image.free();
  }
}

function expand(source: ReturnType<typeof fast.decode>): Pixels {
  let { width, height, channels, data } = source;
  let output = new Uint8ClampedArray(width * height * 4);
  if (channels === 4) output.set(data);
  else if (channels === 3)
    for (let from = 0, to = 0; to < output.length; from += 3, to += 4) {
      output[to] = data[from];
      output[to + 1] = data[from + 1];
      output[to + 2] = data[from + 2];
      output[to + 3] = 255;
    }
  else throw new Error(`Unexpected channels: ${channels}`);
  return { width, height, data: output };
}
