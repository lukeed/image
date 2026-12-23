# Benchmark

`bun run all` fetches the photos, builds, times every library, and writes [results.md](results.md). It needs Node, and Chromium for Playwright.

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

Each time is a median, and the best of two rounds.

## Memory

Each library and task gets a new process. It loads the input, waits until the process stops giving memory back, resets the kernel's peak counter, makes one call, and reads the peak again. The number is how much that call added. It only works on Linux.
