import { cpus, loadavg } from "node:os";
import { join } from "node:path";
import { $ } from "bun";
import { chromium } from "playwright-core";

import type { Quality } from "../js/quality";
import type { Row } from "../js/suite";

export type Memory = { library: string; task: string; bytes: number };

export type Result = {
  machine: string;
  load: number[];
  versions: Record<string, string>;
  quality: Quality;
  memory: Record<string, Memory[]>;
  runs: Record<string, Row[]>;
};

const ROOT = join(import.meta.dir, "..");
const ROUNDS = 2;

$.cwd(ROOT);

let output: Result = {
  machine: `${cpus()[0].model.trim()}, ${cpus().length} CPUs, ${process.platform} ${process.arch}`,
  load: [loadavg()[0]],
  versions: {
    Node: (await $`node --version`.text()).trim().slice(1),
    Bun: Bun.version,
  },
  quality: await $`bun out/js/server.js quality`.json(),
  memory: {
    Node: await memory(["node", "--expose-gc"]),
    Bun: await memory(["bun", "--expose-gc"]),
  },
  runs: {},
};

let jobs: Record<string, () => Promise<Row[]>> = {
  Node: () => $`node out/js/server.js`.json(),
  Bun: () => $`bun out/js/server.js`.json(),
  Chromium: browser,
};
// Other work on the machine can slow one round, so keep the best one.
for (let round = 1; round <= ROUNDS; round++) {
  for (let [name, job] of Object.entries(jobs)) {
    let start = performance.now();
    let rows = await job();
    let best = (output.runs[name] ??= rows);
    for (let [n, row] of rows.entries()) if (row.ms < best[n].ms) best[n] = row;
    let seconds = ((performance.now() - start) / 1000).toFixed(1);
    console.log(`${name} ${round}/${ROUNDS}: ${seconds}s`);
    output.load[1] = loadavg()[0];
    await Bun.write(
      join(ROOT, "out/results.json"),
      JSON.stringify(output, null, 2),
    );
  }
}

/** Each task gets its own process, so that one peak does not hide another. */
async function memory(command: string[]): Promise<Memory[]> {
  let list: Omit<Memory, "bytes">[] =
    await $`${command} out/js/server.js list`.json();
  let rows: Memory[] = [];
  let next = list.entries();
  let work = async () => {
    for (let [n, { library, task }] of next) {
      let bytes: number =
        await $`${command} out/js/server.js memory ${library} ${task}`.json();
      rows[n] = { library, task, bytes };
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  return rows;
}

async function browser(): Promise<Row[]> {
  using server = Bun.serve({
    port: 0,
    fetch(request) {
      let { pathname } = new URL(request.url);
      if (pathname === "/")
        return new Response("", { headers: { "content-type": "text/html" } });
      let folder = pathname.startsWith("/data/") ? "out" : "out/js";
      return new Response(Bun.file(join(ROOT, folder, pathname)));
    },
  });
  let instance = await chromium.launch();
  output.versions.Chromium = instance.version();
  try {
    let page = await instance.newPage();
    await page.goto(server.url.href);
    return await page.evaluate<Row[]>(
      `import("/browser.js").then((module) => module.rows)`,
    );
  } finally {
    await instance.close();
  }
}
