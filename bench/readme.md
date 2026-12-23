# Benchmark

`bun run all` fetches the photos, builds, times every library, and writes [results.md](results.md). It needs Node, and Chromium for Playwright.

## Files

- **16 MP**: one 4928×3280 NASA photo, as the original progressive JPEG and as a baseline JPEG.
- **No label**: six 768×512 Kodak photos. The time is for all six.
- **Screenshot**: a 2560×1600 page with text, a table and a gradient.

## Settings

- JPEG output is quality 80 with 4:2:0 chroma. That number means something different in each library, so compare sizes in the "same quality" table. `@jsquash/jpeg` runs twice: with its defaults, and with a baseline file.
- Resize is Lanczos3 without linear light. `@jsquash/resize` uses linear light by default, so the benchmark turns that off.
- The thumbnail is a 16 MP JPEG to a 320 px JPEG. `@lukeed/image` decodes at a quarter of the size first, and sharp and the browser use shortcuts of their own.
- sharp is native code, limited to one thread. It's there for reference.
- In "Browser (Canvas)", `convertToBlob` picks the encoder settings, and its WebP at quality 1 is lossless in Chromium.

Each time is a median, and the best of two rounds.
