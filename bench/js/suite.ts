import { create, QUALITY } from "./codecs";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data, Job, Kind, Modules } from "./codecs";

export type Row = { library: string; task: string; ms: number; bytes: number };

export type Input = {
  modules: Modules;
  read: (name: string) => Promise<Data>;
  extra?: Record<string, Codec>;
};

/** `load` reads the files and returns the work to measure. */
export type Task = {
  library: string;
  task: string;
  load: () => Promise<() => Promise<number>>;
};

export const COUNT = 6;
const LIMIT = 300;

const DECODE: [string, Kind, string][] = [
  ["decode jpeg 16 MP progressive", "jpeg", "photo.jpg"],
  ["decode jpeg 16 MP", "jpeg", "baseline.jpg"],
  ["decode jpeg", "jpeg", "kodak-*.jpg"],
  ["decode png", "png", "kodak-*.png"],
  ["decode png screenshot", "png", "screen.png"],
  ["decode webp lossy", "webp", "kodak-*.webp"],
  ["decode webp lossless", "webp", "kodak-*.lossless.webp"],
];

const ENCODE: [string, Kind | "lossless", string][] = [
  ["encode jpeg 16 MP", "jpeg", "baseline.raw"],
  ["encode jpeg", "jpeg", "kodak-*.raw"],
  ["encode png", "png", "kodak-*.raw"],
  ["encode png screenshot", "png", "screen.raw"],
  ["encode webp", "webp", "kodak-*.raw"],
  ["encode webp 16 MP", "webp", "baseline.raw"],
  ["encode webp lossless", "lossless", "kodak-*.raw"],
  ["encode webp lossless screenshot", "lossless", "screen.raw"],
];

const RESIZE = [
  { width: 1600, height: 1065 },
  { width: 320, height: 213 },
];

const CONVERT: [string, Kind, string, Job][] = [
  ...RESIZE.map((size): [string, Kind, string, Job] => [
    `convert jpeg 16 MP to jpeg ${size.width}`,
    "jpeg",
    "baseline.jpg",
    { to: "jpeg", ...size },
  ]),
  ["convert png to jpeg", "png", "kodak-*.png", { to: "jpeg" }],
  ["convert png to webp", "png", "kodak-*.png", { to: "webp" }],
];

export async function plan({ modules, read, extra }: Input): Promise<Task[]> {
  let codecs = { ...(await create(modules)), ...extra };
  let files = (pattern: string) =>
    Promise.all(
      pattern.includes("*")
        ? Array.from({ length: COUNT }, (_, n) =>
            read(pattern.replace("*", String(n))),
          )
        : [read(pattern)],
    );
  let raw = async (pattern: string) => (await files(pattern)).map(unpack);

  let tasks: Task[] = [];
  for (let [library, codec] of Object.entries(codecs)) {
    let { resize, convert } = codec;
    for (let [task, kind, pattern] of DECODE) {
      let call = codec.decode?.[kind];
      if (call)
        tasks.push({
          library,
          task,
          async load() {
            let list = await files(pattern);
            return () =>
              sum(list, async (file) => (await call(file)).data.length);
          },
        });
    }
    if (resize)
      for (let { width, height } of RESIZE)
        tasks.push({
          library,
          task: `resize 16 MP to ${width}`,
          async load() {
            let [pixels] = await raw("baseline.raw");
            return async () =>
              (await resize(pixels, width, height)).data.length;
          },
        });
    for (let [task, kind, pattern] of ENCODE) {
      let call = codec[kind];
      if (call)
        tasks.push({
          library,
          task,
          async load() {
            let list = await raw(pattern);
            return () =>
              sum(list, async (pixels) => (await call(pixels, QUALITY)).length);
          },
        });
    }
    for (let [task, from, pattern, job] of CONVERT) {
      let call = codec[job.to] && (convert ?? chain(codec, from, job));
      if (call)
        tasks.push({
          library,
          task,
          async load() {
            let list = await files(pattern);
            return () =>
              sum(list, async (file) => (await call(file, job)).length);
          },
        });
    }
  }
  return tasks;
}

/** Times every library over the same files, one at a time. */
export async function run(input: Input): Promise<Row[]> {
  let rows: Row[] = [];
  for (let { library, task, load } of await plan(input))
    rows.push({ library, task, ...(await time(await load())) });
  return rows;
}

function chain(codec: Codec, from: Kind, { to, width }: Job) {
  let decode = codec.decode?.[from];
  let { resize } = codec;
  let encode = codec[to];
  if (!decode || !encode || (width && !resize)) return;
  return async (data: Data, { width, height }: Job) => {
    let pixels = await decode(data);
    if (resize && width && height) pixels = await resize(pixels, width, height);
    return encode(pixels, QUALITY);
  };
}

/** A raw file has its width and height, then its pixels. */
function unpack(file: Data): Pixels {
  let [width, height] = new Uint32Array(file.buffer, 0, 2);
  return { width, height, data: new Uint8ClampedArray(file.buffer.slice(8)) };
}

async function sum<T>(files: T[], call: (file: T) => Promise<number>) {
  let total = 0;
  for (let file of files) total += await call(file);
  return total;
}

async function time(call: () => Promise<number>) {
  let bytes = await call();
  let times: number[] = [];
  let end = performance.now() + LIMIT;
  while (times.length < 3 || performance.now() < end) {
    let start = performance.now();
    await call();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  return { ms: times[times.length >> 1], bytes };
}
