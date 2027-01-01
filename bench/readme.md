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

| Task                                    | Node 26.15.0 | Bun 1.5.0 | Chromium 153.0.8010.12 |
| --------------------------------------- | -----------: | --------: | ---------------------: |
| Decode baseline JPEG, 16 MP             |     109.9 ms |  149.2 ms |               115.1 ms |
| Decode progressive JPEG with ICC, 16 MP |     233.1 ms |  302.9 ms |               298.4 ms |
| Resize 16 MP to 1600 px                 |      93.9 ms |   93.3 ms |                96.1 ms |
| Resize 16 MP to 320 px                  |      66.5 ms |   56.1 ms |                65.0 ms |
| JPEG, 16 MP to JPEG, 320 px             |      28.7 ms |   29.6 ms |                29.1 ms |
| Encode JPEG, six photos                 |      19.4 ms |   30.0 ms |                19.6 ms |
| Encode PNG, six photos                  |      52.7 ms |   52.3 ms |                55.2 ms |
| Encode WebP, six photos                 |     281.9 ms |  308.1 ms |               282.4 ms |
| Encode lossless WebP, screenshot        |     627.2 ms |  632.2 ms |               630.5 ms |

On Node, the 320 px file-to-file job added 11 MB at peak. The resize alone added 6 MB, with the input pixels already in memory.

## Files

- **16 MP**: one 4928×3280 NASA photo, as the original progressive JPEG with an Adobe RGB (1998) profile and as a baseline JPEG without a profile.
- **No label**: six 768×512 Kodak photos. The time is for all six.
- **Screenshot**: a 2560×1600 page with text, a table and a gradient.

## Embedded color

The original JPEG has a 560-byte Adobe RGB (1998) profile. `decode` matched all 64,655,360 RGBA bytes from `sharp` 0.35.6. The check uses the original dimensions and leaves color management on.

To isolate the cost of the profile, we timed the same file with and without `icc: false` on Node. These are medians of 17 warm calls, alternating modes with the input in memory. Applying the profile took about 60 ms extra for the full decode and 1 ms extra for `convert` to a 320 px JPEG. The latter decodes at one eighth size first. Both decode modes used 7.6 MB of Wasm memory. The profile code isn't in the resize-only Wasm.

The transform runs on 8-bit samples. On a 16-bit Display P3 PNG of the first Kodak photo, RGB differed by up to 2 levels from sharp. Reducing the samples to 8 bits before applying the profile in sharp gave an exact match.

On a linear grayscale ramp from 0 to 255, the direct curve and sharp’s optimized interpolation differed at 23 levels, by up to 10 near black. The direct curve matched Little CMS with optimization off.

## Settings

- JPEG output is quality 80 with 4:2:0 chroma, and lossy WebP is quality 80. That number means something different in each library, so compare sizes in the "same quality" table. `@jsquash/jpeg` runs twice: with its defaults, and with a baseline file.
- Resize is Lanczos3 without linear light. `@jsquash/resize` uses linear light by default, so the benchmark turns that off.
- "File to file" is decode, resize & encode together, with whatever shortcuts a library has. `@lukeed/image` uses `convert`, which decodes a JPEG at a smaller scale when that leaves at least 1.5 times the target size. sharp and Bun.Image do something similar on their own.
- Bun.Image never gives out raw pixels, so it has no decode or resize times. Its encoders read an uncompressed BMP, and that small cost is in its times.
- sharp is native code, limited to one thread. It's there for reference.
- In "Browser (Canvas)", `convertToBlob` picks the encoder settings, and its WebP at quality 1 is lossless in Chromium.

Each task runs once to warm up, then at least three times and for at least 300 ms. The report takes the faster median from two rounds. Loading and compiling Wasm are outside the timer. The decode accuracy check uses the six Kodak photos and the original 16 MP JPEG. "Identical" means every decoded RGBA byte matched sharp with its default color management. The ICC column includes the color transform. A decoder that ignores profiles can get the JPEG samples right but still return different colors.

## Memory

Each library and task gets a new process. It loads the input, waits until the process stops giving memory back, resets the kernel's peak counter, makes one call, and reads the peak again. The number is how much that call added. It only works on Linux.
