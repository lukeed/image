import { COUNT } from "./suite";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data } from "./codecs";

type Accuracy = number | "identical";
type Curve = { library: string; bytes: (number | undefined)[] };

export type Quality = {
  /** Bytes for the same SSIM, over all the photos. */
  jpeg: Curve[];
  webp: Curve[];
  /** PSNR in dB against an exact Lanczos3 in 64-bit floats. */
  resize: { library: string; opaque: number; alpha: number }[];
  /** The lowest PSNR in dB against sharp, for each kind of file. */
  decode: {
    library: string;
    jpeg?: Accuracy;
    icc?: Accuracy;
    png?: Accuracy;
    webp?: Accuracy;
  }[];
};

export const TARGETS = [0.9, 0.95, 0.98];
const LEVELS = [20, 30, 40, 50, 60, 70, 80, 85, 90, 95, 98];

export async function measure(
  codecs: Record<string, Codec>,
  read: (name: string) => Promise<Data>,
): Promise<Quality> {
  let sharp = codecs["sharp (native)"];
  let names = Array.from({ length: COUNT }, (_, n) => `kodak-${n}`);
  let photos = await Promise.all(
    names.map(async (name) => sharp.decode!.png!(await read(`${name}.png`))),
  );
  let output: Quality = { jpeg: [], webp: [], resize: [], decode: [] };

  for (let kind of ["jpeg", "webp"] as const)
    for (let [library, codec] of Object.entries(codecs)) {
      let encode = codec[kind];
      if (!encode) continue;
      let points: { ssim: number; bytes: number }[] = [];
      for (let level of LEVELS) {
        let ssims = 0;
        let bytes = 0;
        for (let photo of photos) {
          let data = new Uint8Array(await encode(photo, level));
          bytes += data.length;
          ssims += ssim(photo, await sharp.decode![kind]!(data));
        }
        points.push({ ssim: ssims / photos.length, bytes });
      }
      output[kind].push({
        library,
        bytes: TARGETS.map((target) => at(points, target)),
      });
    }

  let opaque = photos[2];
  let alpha = fade(opaque);
  for (let [library, { resize }] of Object.entries(codecs)) {
    if (!resize) continue;
    let score = async (photo: Pixels) =>
      psnr(lanczos(photo, 200, 133), await resize(photo, 200, 133));
    output.resize.push({
      library,
      opaque: await score(opaque),
      alpha: await score(alpha),
    });
  }

  for (let [library, { decode }] of Object.entries(codecs)) {
    if (!decode || codecs[library] === sharp) continue;
    let row: Quality["decode"][number] = { library };
    for (let [kind, end] of [
      ["jpeg", "jpg"],
      ["png", "png"],
      ["webp", "webp"],
    ] as const) {
      let call = decode[kind];
      if (!call) continue;
      let worst = Infinity;
      for (let name of names) {
        let data = await read(`${name}.${end}`);
        worst = Math.min(
          worst,
          psnr(await sharp.decode![kind]!(data), await call(data), false),
        );
      }
      row[kind] = worst === Infinity ? "identical" : worst;
    }
    if (decode.jpeg) {
      let data = await read("photo.jpg");
      let score = psnr(
        await sharp.decode!.jpeg!(data),
        await decode.jpeg(data),
        false,
      );
      row.icc = score === Infinity ? "identical" : score;
    }
    output.decode.push(row);
  }
  return output;
}

function at(points: { ssim: number; bytes: number }[], target: number) {
  for (let n = 1; n < points.length; n++) {
    let [low, high] = [points[n - 1], points[n]];
    if (low.ssim > target || high.ssim < target) continue;
    let part = (target - low.ssim) / (high.ssim - low.ssim);
    return Math.exp(
      Math.log(low.bytes) + part * Math.log(high.bytes / low.bytes),
    );
  }
}

function luma({ data, width, height }: Pixels): Float64Array {
  let output = new Float64Array(width * height);
  for (let n = 0; n < output.length; n++)
    output[n] =
      0.299 * data[n * 4] + 0.587 * data[n * 4 + 1] + 0.114 * data[n * 4 + 2];
  return output;
}

/** Mean SSIM of the luma, in 8×8 windows that step by 4. */
function ssim(a: Pixels, b: Pixels): number {
  let [x, y] = [luma(a), luma(b)];
  let total = 0;
  let count = 0;
  for (let top = 0; top + 8 <= a.height; top += 4) {
    for (let left = 0; left + 8 <= a.width; left += 4) {
      let [sx, sy, xx, yy, xy] = [0, 0, 0, 0, 0];
      for (let row = top; row < top + 8; row++) {
        for (let n = row * a.width + left, end = n + 8; n < end; n++) {
          sx += x[n];
          sy += y[n];
          xx += x[n] * x[n];
          yy += y[n] * y[n];
          xy += x[n] * y[n];
        }
      }
      let [mx, my] = [sx / 64, sy / 64];
      let [vx, vy, cov] = [
        xx / 64 - mx * mx,
        yy / 64 - my * my,
        xy / 64 - mx * my,
      ];
      total +=
        ((2 * mx * my + 6.5025) * (2 * cov + 58.5225)) /
        ((mx * mx + my * my + 6.5025) * (vx + vy + 58.5225));
      count++;
    }
  }
  return total / count;
}

function psnr(a: Pixels, b: Pixels, visible = true): number {
  if (
    a.width !== b.width ||
    a.height !== b.height ||
    a.data.length !== b.data.length
  )
    throw new Error("Sizes differ");
  let total = 0;
  for (let n = 0; n < a.data.length; n += 4) {
    for (let c = 0; c < 4; c++) {
      let weight = visible && c !== 3 ? a.data[n + 3] / 255 : 1;
      total += ((a.data[n + c] - b.data[n + c]) * weight) ** 2;
    }
  }
  return total ? 10 * Math.log10(65025 / (total / a.data.length)) : Infinity;
}

/** The photo with a transparent hole that has soft edges. */
function fade({ width, height, data }: Pixels): Pixels {
  let output = new Uint8ClampedArray(data);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      output[(y * width + x) * 4 + 3] =
        (Math.hypot(x - width / 2, y - height / 2) - 100) * 4;
  return { width, height, data: output };
}

function lanczos(source: Pixels, width: number, height: number): Pixels {
  let wide = weights(source.width, width);
  let tall = weights(source.height, height);
  let rows = new Float64Array(width * source.height * 4);
  for (let y = 0; y < source.height; y++)
    for (let x = 0; x < width; x++)
      for (let [from, weight] of wide[x]) {
        let n = (y * source.width + from) * 4;
        let to = (y * width + x) * 4;
        let alpha = source.data[n + 3] / 255;
        for (let c = 0; c < 3; c++)
          rows[to + c] += source.data[n + c] * alpha * weight;
        rows[to + 3] += alpha * weight;
      }
  let data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = [0, 0, 0, 0];
      for (let [from, weight] of tall[y])
        for (let c = 0; c < 4; c++)
          sum[c] += rows[(from * width + x) * 4 + c] * weight;
      let to = (y * width + x) * 4;
      let alpha = Math.min(1, sum[3]);
      if (alpha > 0) for (let c = 0; c < 3; c++) data[to + c] = sum[c] / alpha;
      data[to + 3] = alpha * 255;
    }
  return { width, height, data };
}

function weights(from: number, to: number): [number, number][][] {
  let scale = Math.max(1, from / to);
  let sinc = (x: number) => (x ? Math.sin(Math.PI * x) / (Math.PI * x) : 1);
  return Array.from({ length: to }, (_, n) => {
    let center = ((n + 0.5) * from) / to - 0.5;
    let list: [number, number][] = [];
    for (
      let at = Math.max(0, Math.ceil(center - 3 * scale));
      at <= Math.min(from - 1, center + 3 * scale);
      at++
    ) {
      let x = (at - center) / scale;
      list.push([at, sinc(x) * sinc(x / 3)]);
    }
    let total = list.reduce((sum, [, weight]) => sum + weight, 0);
    return list.map(([at, weight]) => [at, weight / total]);
  });
}
