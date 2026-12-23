import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const OUT = join(import.meta.dir, "../out/data");
const PHOTO =
  "https://upload.wikimedia.org/wikipedia/commons/3/35/Cloudscape_Over_the_Philippine_Sea.jpg";
const KODAK = ["01", "03", "05", "13", "19", "23"];

await mkdir(OUT, { recursive: true });

let photo = await get(PHOTO, "photo.jpg");
let write = (name: string, data: Uint8Array) =>
  Bun.write(join(OUT, name), data);
await write(
  "baseline.jpg",
  await sharp(photo).jpeg({ quality: 88 }).toBuffer(),
);

for (let [n, id] of KODAK.entries()) {
  let url = `https://r0k.us/graphics/kodak/kodak/kodim${id}.png`;
  let data = await get(url, `kodak-${n}.png`);
  await write(`kodak-${n}.jpg`, await sharp(data).jpeg().toBuffer());
  await write(`kodak-${n}.webp`, await sharp(data).webp().toBuffer());
  await write(
    `kodak-${n}.lossless.webp`,
    await sharp(data).webp({ lossless: true }).toBuffer(),
  );
}

let browser = await chromium.launch();
let page = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
});
await page.setContent(html());
await write("screen.png", await page.screenshot());
await browser.close();

for (let name of ["baseline.jpg", "screen.png"].concat(
  KODAK.map((_, n) => `kodak-${n}.png`),
)) {
  let { data, info } = await sharp(join(OUT, name))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let head = new Uint8Array(new Uint32Array([info.width, info.height]).buffer);
  await write(name.replace(/\w+$/, "raw"), Buffer.concat([head, data]));
}

async function get(url: string, name: string): Promise<Uint8Array> {
  let file = Bun.file(join(OUT, name));
  if (await file.exists()) return file.bytes();
  let response = await fetch(url, {
    headers: { "user-agent": "image-bench/1.0" },
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  let data = new Uint8Array(await response.arrayBuffer());
  await Bun.write(file, data);
  return data;
}

function html(): string {
  let rows = Array.from({ length: 18 }, (_, n) => {
    let value = ((n * 7919) % 1000) / 10;
    return `<tr><td><i style="background:hsl(${n * 47} 70% 55%)"></i>Project ${n + 1}</td><td>${n % 3 ? "Active" : "Paused"}</td><td>${value} ms</td><td><b style="width:${value}%"></b></td></tr>`;
  });
  return `<style>
    body { margin: 0; font: 14px sans-serif; display: grid; grid-template-columns: 220px 1fr; height: 100vh; color: #1d2330 }
    nav { background: #1d2330; color: #cdd3e0; padding: 24px; line-height: 2.4 }
    main { padding: 24px } header { height: 90px; border-radius: 12px; background: linear-gradient(120deg, #4f7cff, #b05cff) }
    table { width: 100%; border-spacing: 0; margin-top: 16px } td { padding: 8px; border-bottom: 1px solid #e4e7ee }
    i { display: inline-block; width: 16px; height: 16px; border-radius: 8px; margin-right: 8px; vertical-align: middle }
    b { display: block; height: 8px; border-radius: 4px; background: #4f7cff }
  </style><nav>Overview<br>Projects<br>Deployments<br>Logs<br>Settings</nav><main><header></header><table>${rows.join("")}</table></main>`;
}
