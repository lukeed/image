import { cpus, loadavg } from "node:os";
import { join } from "node:path";
import { $ } from "bun";
import { chromium } from "playwright-core";

import type { Quality } from "../js/quality";
import type { Row } from "../js/suite";

export type Result = {
  machine: string;
  load: number[];
  versions: Record<string, string>;
  quality: Quality;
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
  quality: await $`node out/js/server.js quality`.json(),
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
