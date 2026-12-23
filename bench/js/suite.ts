import { create } from "./codecs";

import type { Pixels } from "../../dist/index.js";
import type { Codec, Data, Kind, Modules } from "./codecs";

export type Row = { library: string; task: string; ms: number; bytes: number };

export type Input = {
  modules: Modules;
  read: (name: string) => Promise<Data>;
  extra?: Record<string, Codec>;
};

export const COUNT = 6;
const LIMIT = 300;

/** Times every library over the same files, one at a time. */
export async function run(input: Input): Promise<Row[]> {
  let { read } = input;
  let codecs = { ...(await create(input.modules)), ...input.extra };
  let base = codecs["@lukeed/image"];
  let list = (end: string) =>
    Promise.all(
      Array.from({ length: COUNT }, (_, n) => read(`kodak-${n}.${end}`)),
    );
  let photo = await read("photo.jpg");
  let phone = await read("baseline.jpg");
  let screen = await read("screen.png");
  let pngs = await list("png");
  let small = await Promise.all(pngs.map((data) => base.decode!.png!(data)));
  let large = await base.decode!.jpeg!(phone);
  let ui = await base.decode!.png!(screen);
  let height = (width: number) =>
    Math.round((large.height / large.width) * width);

  let decode: [string, Kind, Data[]][] = [
    ["decode jpeg 16 MP progressive", "jpeg", [photo]],
    ["decode jpeg 16 MP", "jpeg", [phone]],
    ["decode jpeg", "jpeg", await list("jpg")],
    ["decode png", "png", pngs],
    ["decode png screenshot", "png", [screen]],
    ["decode webp lossy", "webp", await list("webp")],
    ["decode webp lossless", "webp", await list("lossless.webp")],
  ];
  let encode: [string, "jpeg" | "png" | "webp", Pixels[]][] = [
    ["encode jpeg 16 MP", "jpeg", [large]],
    ["encode jpeg", "jpeg", small],
    ["encode png", "png", small],
    ["encode png screenshot", "png", [ui]],
    ["encode webp lossless", "webp", small],
    ["encode webp lossless screenshot", "webp", [ui]],
  ];

  let rows: Row[] = [];
  for (let [library, codec] of Object.entries(codecs)) {
    let add = async (
      task: string,
      call: () => Promise<number>,
    ): Promise<void> => {
      rows.push({ library, task, ...(await time(call)) });
    };
    for (let [task, kind, files] of decode) {
      let call = codec.decode?.[kind];
      if (call)
        await add(task, () =>
          sum(files, async (file) => (await call(file)).data.length),
        );
    }
    let { resize, jpeg } = codec;
    if (resize)
      for (let width of [320, 1600])
        await add(
          `resize 16 MP to ${width}`,
          async () => (await resize(large, width, height(width))).data.length,
        );
    for (let [task, kind, files] of encode) {
      let call = codec[kind];
      if (call)
        await add(task, () =>
          sum(files, async (file) => (await call(file, 80)).length),
        );
    }
    let load = codec.decode?.jpeg;
    let thumb =
      codec.thumb ??
      (load && resize && jpeg
        ? async (data: Data, width: number, height: number, quality: number) =>
            jpeg(await resize(await load(data), width, height), quality)
        : undefined);
    if (thumb)
      await add(
        "thumbnail",
        async () => (await thumb(phone, 320, height(320), 80)).length,
      );
  }
  return rows;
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
