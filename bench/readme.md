# Benchmark

[Results](results.md) for Node, Bun and Chromium, including peak memory, output size, accuracy and Wasm size.

The full run needs Linux for the memory measurements. Install the [build tools](../readme.md#local-use) and Node. From the repository root:

```sh
bun install --frozen-lockfile
cd bench
bunx playwright-core install chromium --only-shell
bun run all
```

This builds the library, fetches the photos, times each library and writes the results. `tidy` formats the report.

## Latest run

`@lukeed/image` on an AMD EPYC 9V74, 4 CPUs, Linux x64. Times exclude startup.

| Task                             | Node 26.15.0 | Bun 1.5.0 | Chromium 153.0.8010.12 |
| -------------------------------- | -----------: | --------: | ---------------------: |
| Decode baseline JPEG, 16 MP      |     111.8 ms |  156.6 ms |               168.3 ms |
| Decode progressive JPEG, 16 MP   |     176.7 ms |  285.8 ms |               301.9 ms |
| Resize 16 MP to 1600 px          |      95.1 ms |  100.7 ms |               101.7 ms |
| Resize 16 MP to 320 px           |      66.7 ms |   58.7 ms |                65.0 ms |
| JPEG, 16 MP to JPEG, 320 px      |      28.9 ms |   29.8 ms |                29.4 ms |
| Encode JPEG, six photos          |      19.4 ms |   29.8 ms |                19.6 ms |
| Encode PNG, six photos           |      52.9 ms |   57.6 ms |                54.4 ms |
| Encode WebP, six photos          |     282.9 ms |  304.8 ms |               282.5 ms |
| Encode lossless WebP, screenshot |     636.3 ms |  625.2 ms |               642.1 ms |

On Node, the 320 px file-to-file job added 12 MB at peak. The resize alone added 5 MB, with the input pixels already in memory.

## Files

- **16 MP**: one 4928×3280 NASA photo, as the original progressive JPEG and as a baseline JPEG.
- **No label**: six 768×512 Kodak photos. The time is for all six.
- **Screenshot**: a 2560×1600 page with text, a table and a gradient.

## Settings

- JPEG output is quality 80 with 4:2:0 chroma, and lossy WebP is quality 80. That number means something different in each library, so compare sizes in the "same quality" table. `@jsquash/jpeg` runs twice: with its defaults, and with a baseline file.
- Resize is Lanczos3 without linear light. `@jsquash/resize` uses linear light by default, so the benchmark turns that off.
- "File to file" is decode, resize & encode together, with whatever shortcuts a library has. `@lukeed/image` uses `convert`, which decodes a JPEG at a smaller scale when that leaves at least 1.5 times the target size. sharp and Bun.Image do something similar on their own.
- Bun.Image never gives out raw pixels, so it has no decode or resize times. Its encoders read an uncompressed BMP, and that small cost is in its times.
- sharp is native code, limited to one thread. It's there for reference.
- In "Browser (Canvas)", `convertToBlob` picks the encoder settings, and its WebP at quality 1 is lossless in Chromium.

Each task runs once to warm up, then at least three times and for at least 300 ms. The report takes the faster median from two rounds. Loading and compiling Wasm are outside the timer. The decode accuracy check uses the six Kodak photos. "Identical" means every decoded RGBA byte matched sharp. The 16 MP files are timed separately and aren't part of that check.

## Memory

Each library and task gets a new process. It loads the input, waits until the process stops giving memory back, resets the kernel's peak counter, makes one call, and reads the peak again. The number is how much that call added. It only works on Linux.
