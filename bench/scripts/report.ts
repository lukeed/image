import { join } from "node:path";
import { gzipSync } from "node:zlib";

import { WASM } from "../js/codecs";
import { TARGETS } from "../js/quality";

import type { Result } from "./run";

const ROOT = join(import.meta.dir, "..");
const NAME = "@lukeed/image";
const SETS: Record<string, string[]> = {
  Decode: [
    "decode jpeg",
    "decode jpeg 16 MP",
    "decode jpeg 16 MP progressive",
    "decode png",
    "decode png screenshot",
    "decode webp lossy",
    "decode webp lossless",
  ],
  Encode: [
    "encode jpeg",
    "encode jpeg 16 MP",
    "encode png",
    "encode png screenshot",
    "encode webp",
    "encode webp 16 MP",
    "encode webp lossless",
    "encode webp lossless screenshot",
  ],
  Resize: ["resize 16 MP to 1600", "resize 16 MP to 320"],
  "File to file": [
    "convert jpeg 16 MP to jpeg 1600",
    "convert jpeg 16 MP to jpeg 320",
    "convert png to jpeg",
    "convert png to webp",
  ],
};

let { machine, load, versions, quality, memory, runs }: Result = await Bun.file(
  join(ROOT, "out/results.json"),
).json();

let lines = [
  "# Results",
  "",
  "Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.",
  "",
  `- ${machine}`,
  `- Load average: ${load.map((value) => value.toFixed(1)).join(" at the start, ")} at the end`,
  `- ${Object.entries(versions)
    .map((pair) => pair.join(" "))
    .join(", ")}`,
  "",
  "Times are medians, and lower is better.",
];

for (let [name, rows] of Object.entries(runs)) {
  lines.push("", `## ${name}`);
  for (let [title, tasks] of Object.entries(SETS))
    lines.push(
      "",
      `### ${title}`,
      "",
      ...grid(rows, tasks, (row) => `${row.ms.toFixed(1)} ms`),
    );
}

lines.push(
  "",
  "## Peak memory",
  "",
  "The most that one call adds to the process, on top of its input. Each task runs in a new process.",
);
for (let [name, rows] of Object.entries(memory))
  for (let [title, tasks] of Object.entries(SETS))
    lines.push(
      "",
      `### ${name}: ${title.toLowerCase()}`,
      "",
      ...grid(rows, tasks, (row) => `${(row.bytes / 1e6).toFixed(0)} MB`),
    );

lines.push(
  "",
  "## Lossless output size",
  "",
  ...grid(
    runs.Chromium.concat(
      runs.Node.filter((row) => /^(pngjs|sharp)/.test(row.library)),
      runs.Bun.filter((row) => row.library.startsWith("Bun.Image")),
    ),
    SETS.Encode.filter((task) => /png|lossless/.test(task)),
    (row) => `${(row.bytes / 1000).toFixed(0)} kB`,
  ),
  "",
  "## Lossy size at the same quality",
  "",
  "All six Kodak photos together, at the same mean SSIM.",
  "",
  "### JPEG",
  "",
  ...curves(quality.jpeg),
  "",
  "### WebP",
  "",
  ...curves(quality.webp),
  "",
  "## Resize accuracy",
  "",
  "PSNR against an exact Lanczos3 in 64-bit floats. Higher is better.",
  "",
  ...table(
    ["Library", "Photo", "Photo with alpha"],
    quality.resize.map((row) => [
      row.library,
      `${row.opaque.toFixed(1)} dB`,
      `${row.alpha.toFixed(1)} dB`,
    ]),
  ),
  "",
  "## Decode accuracy",
  "",
  "The lowest PSNR against sharp on the six Kodak photos. The ICC column uses the 16 MP Adobe RGB JPEG with sharp’s color management on.",
  "",
  ...table(
    ["Library", "JPEG", "PNG", "WebP lossy", "JPEG 16 MP with ICC"],
    quality.decode.map((row) => [
      row.library,
      ...[row.jpeg, row.png, row.webp, row.icc].map((value) =>
        typeof value === "number" ? `${value.toFixed(1)} dB` : (value ?? "—"),
      ),
    ]),
  ),
  "",
  "## Wasm size",
  "",
  ...(await sizes()),
);
await Bun.write(join(ROOT, "results.md"), `${lines.join("\n")}\n`);

function grid<T extends { library: string; task: string }>(
  rows: T[],
  tasks: string[],
  cell: (row: T) => string,
): string[] {
  let names = [...new Set(rows.map((row) => row.library))];
  return table(
    ["Library", ...tasks.map((task) => task.slice(task.indexOf(" ") + 1))],
    names
      .map((name) => [
        name,
        ...tasks.map((task) => {
          let row = rows.find(
            (row) => row.library === name && row.task === task,
          );
          return row ? cell(row) : "—";
        }),
      ])
      .filter((cells) => cells.slice(1).some((value) => value !== "—")),
  );
}

function curves(rows: Result["quality"]["jpeg"]): string[] {
  return table(
    ["Library", ...TARGETS.map((target) => `SSIM ${target}`)],
    rows.map(({ library, bytes }) => [
      library,
      ...bytes.map((value) =>
        value ? `${(value / 1000).toFixed(0)} kB` : "—",
      ),
    ]),
  );
}

function table(head: string[], rows: string[][]): string[] {
  return [
    `| ${head.join(" | ")} |`,
    `| --- |${" ---: |".repeat(head.length - 1)}`,
    ...rows.map((cells) => {
      let bold = cells[0].startsWith(NAME);
      return `| ${cells.map((cell) => (bold ? `**${cell}**` : cell)).join(" | ")} |`;
    }),
  ];
}

async function sizes(): Promise<string[]> {
  let size = (...names: (keyof typeof WASM)[]) =>
    measure(names.map((name) => join(ROOT, `out/js/${name}.wasm`)));
  let measure = async (files: string[]) => {
    let [raw, zipped] = [0, 0];
    for (let file of files) {
      let data = await Bun.file(file).bytes();
      raw += data.length;
      zipped += gzipSync(data, { level: 9 }).length;
    }
    return [raw, zipped].map((value) => `${(value / 1000).toFixed(0)} kB`);
  };
  return table(
    ["Library", "Raw", "Gzip"],
    [
      [NAME, ...(await size("image"))],
      ...(await Promise.all(
        ["jpeg", "png", "webp", "resize"].map(async (name) => [
          `${NAME}/${name}`,
          ...(await measure([join(ROOT, `../dist/${name}.wasm`)])),
        ]),
      )),
      [
        "@jsquash/* (all)",
        ...(await size(
          "jpegDecode",
          "jpegEncode",
          "png",
          "resize",
          "webpDecode",
          "webpEncode",
        )),
      ],
      [
        "@jsquash/* (JPEG and resize)",
        ...(await size("jpegDecode", "jpegEncode", "resize")),
      ],
      ["@cf-wasm/photon", ...(await size("photon"))],
    ],
  );
}
