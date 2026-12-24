# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V45 96-Core Processor, 8 CPUs, linux x64
- Load average: 0.3 at the start, 3.5 at the end
- Node 26.15.1, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library           |       jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ---------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **9.6 ms** | **85.3 ms** |           **121.3 ms** | **11.7 ms** |     **9.6 ms** | **32.8 ms** |   **29.3 ms** |
| @jsquash/*        |    17.2 ms |    119.0 ms |               182.9 ms |     42.7 ms |        30.3 ms |     43.2 ms |       44.3 ms |
| @cf-wasm/photon   |    24.9 ms |    187.8 ms |               258.7 ms |     20.7 ms |        13.8 ms |     85.2 ms |      116.3 ms |
| jpeg-js           |    74.5 ms |    513.9 ms |               958.4 ms |           — |              — |           — |             — |
| fast-png          |          — |           — |                      — |     75.6 ms |        51.4 ms |           — |             — |
| upng-js           |          — |           — |                      — |     68.9 ms |        70.0 ms |           — |             — |
| pngjs             |          — |           — |                      — |     47.6 ms |        42.8 ms |           — |             — |
| sharp (native)    |    11.5 ms |     61.1 ms |               208.1 ms |     29.2 ms |        12.2 ms |     40.6 ms |       56.5 ms |

### Encode

| Library               |        jpeg |  jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | ----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **13.9 ms** | **82.8 ms** | **34.5 ms** |    **26.1 ms** | **216.1 ms** | **1144.4 ms** |  **687.5 ms** |             **644.3 ms** |
| @jsquash/*            |    364.1 ms |   1574.1 ms |     25.4 ms |        17.3 ms |     220.6 ms |     1211.3 ms |     1151.9 ms |                 580.9 ms |
| @jsquash/* (baseline) |    303.1 ms |   1066.1 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     63.0 ms |    413.0 ms |     77.7 ms |        87.8 ms |            — |             — |       22.2 ms |                  16.3 ms |
| jpeg-js               |    127.3 ms |    562.9 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |           — |    216.5 ms |       120.5 ms |            — |             — |             — |                        — |
| upng-js               |           — |           — |    850.5 ms |       224.9 ms |            — |             — |             — |                        — |
| pngjs                 |           — |           — |    179.1 ms |       153.2 ms |            — |             — |             — |                        — |
| sharp (native)        |     20.4 ms |    108.8 ms |    120.5 ms |        17.9 ms |     202.0 ms |     1039.7 ms |     1183.0 ms |                 756.6 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **86.7 ms** |  **64.5 ms** |
| @jsquash/*        |      244.3 ms |     168.5 ms |
| @cf-wasm/photon   |      189.8 ms |     160.3 ms |
| pica              |      178.2 ms |     134.5 ms |
| sharp (native)    |       59.8 ms |      57.4 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **69.4 ms** |            **20.6 ms** | **24.5 ms** | **227.0 ms** |
| @jsquash/*        |                561.6 ms |               297.1 ms |    404.3 ms |     261.9 ms |
| @cf-wasm/photon   |                386.3 ms |               317.5 ms |     82.9 ms |            — |
| sharp (native)    |                 36.6 ms |                22.3 ms |     35.1 ms |     222.1 ms |

## Bun

### Decode

| Library           |        jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **14.0 ms** | **90.7 ms** |           **154.0 ms** | **14.5 ms** |    **12.5 ms** | **37.2 ms** |   **30.5 ms** |
| @jsquash/*        |     18.8 ms |    125.8 ms |               182.8 ms |     44.3 ms |        30.4 ms |     45.0 ms |       45.2 ms |
| @cf-wasm/photon   |     27.4 ms |    188.8 ms |               259.6 ms |     22.3 ms |        16.8 ms |     87.7 ms |      120.2 ms |
| jpeg-js           |     66.2 ms |    442.8 ms |               689.3 ms |           — |              — |           — |             — |
| fast-png          |           — |           — |                      — |    114.1 ms |        95.7 ms |           — |             — |
| upng-js           |           — |           — |                      — |     59.2 ms |        54.3 ms |           — |             — |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **20.1 ms** | **125.0 ms** | **38.1 ms** |    **28.1 ms** | **234.6 ms** | **1270.2 ms** |  **727.0 ms** |             **673.5 ms** |
| @jsquash/*            |    361.2 ms |    1670.4 ms |     28.5 ms |        17.7 ms |     280.3 ms |     1591.6 ms |     1245.6 ms |                 678.4 ms |
| @jsquash/* (baseline) |    308.1 ms |    1078.7 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     67.5 ms |     435.3 ms |     81.5 ms |        92.5 ms |            — |             — |       22.1 ms |                  14.1 ms |
| jpeg-js               |     99.2 ms |     515.7 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    236.2 ms |       192.4 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |    712.7 ms |       153.2 ms |            — |             — |             — |                        — |
| Bun.Image (native)    |      7.7 ms |      50.8 ms |     31.4 ms |        20.0 ms |      47.3 ms |      253.5 ms |      304.0 ms |                 105.4 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **97.2 ms** |  **73.8 ms** |
| @jsquash/*        |      252.7 ms |     181.6 ms |
| @cf-wasm/photon   |      199.4 ms |     168.4 ms |
| pica              |      239.2 ms |     153.2 ms |

### File to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image**  |             **85.4 ms** |            **21.6 ms** | **31.0 ms** | **245.4 ms** |
| @jsquash/*         |                586.1 ms |               320.3 ms |    408.6 ms |     329.2 ms |
| @cf-wasm/photon    |                407.8 ms |               327.0 ms |     86.9 ms |            — |
| Bun.Image (native) |                 17.0 ms |                 8.2 ms |      9.4 ms |      50.8 ms |

## Chromium

### Decode

| Library           |        jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **12.4 ms** | **80.0 ms** |           **121.4 ms** | **14.6 ms** |    **12.6 ms** | **36.1 ms** |   **31.5 ms** |
| @jsquash/*        |     21.1 ms |    139.1 ms |               198.2 ms |     45.1 ms |        28.7 ms |     47.8 ms |       49.0 ms |
| @cf-wasm/photon   |     27.8 ms |    191.6 ms |               263.6 ms |     23.2 ms |        18.0 ms |     89.0 ms |      121.8 ms |
| jpeg-js           |     81.9 ms |    729.4 ms |              1183.6 ms |           — |              — |           — |             — |
| fast-png          |           — |           — |                      — |     94.0 ms |        80.7 ms |           — |             — |
| upng-js           |           — |           — |                      — |     86.2 ms |        64.7 ms |           — |             — |
| Browser (Canvas)  |     21.2 ms |    112.4 ms |               217.0 ms |     39.5 ms |        29.7 ms |     35.8 ms |       60.0 ms |

### Encode

| Library               |        jpeg |  jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | ----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **14.4 ms** | **82.9 ms** | **36.4 ms** |    **26.2 ms** | **215.3 ms** | **1163.8 ms** |  **695.2 ms** |             **643.7 ms** |
| @jsquash/*            |    362.1 ms |   1589.0 ms |     27.0 ms |        17.5 ms |     221.0 ms |     1184.3 ms |     1158.3 ms |                 576.6 ms |
| @jsquash/* (baseline) |    304.1 ms |   1063.9 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     61.7 ms |    399.4 ms |     78.7 ms |        91.1 ms |            — |             — |       23.2 ms |                  16.4 ms |
| jpeg-js               |    113.2 ms |    522.5 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |           — |    269.0 ms |       140.5 ms |            — |             — |             — |                        — |
| upng-js               |           — |           — |    885.2 ms |       235.8 ms |            — |             — |             — |                        — |
| Browser (Canvas)      |     19.8 ms |    117.1 ms |     88.8 ms |        24.6 ms |     200.4 ms |     1020.3 ms |      183.2 ms |                  96.5 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **85.6 ms** |  **64.4 ms** |
| @jsquash/*        |      260.0 ms |     177.3 ms |
| @cf-wasm/photon   |      187.6 ms |     159.7 ms |
| pica              |      181.2 ms |     127.5 ms |
| Browser (Canvas)  |       23.9 ms |       6.7 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **75.9 ms** |            **21.2 ms** | **25.0 ms** | **226.7 ms** |
| @jsquash/*        |                589.9 ms |               323.6 ms |    408.7 ms |     268.4 ms |
| @cf-wasm/photon   |                386.5 ms |               316.1 ms |     82.5 ms |            — |
| Browser (Canvas)  |                 96.4 ms |                73.0 ms |     54.2 ms |     234.9 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **18 MB** |  **75 MB** |              **79 MB** | **19 MB** |      **42 MB** |  **16 MB** |     **20 MB** |
| @jsquash/*        |     14 MB |     138 MB |                 239 MB |     16 MB |          51 MB |      17 MB |         18 MB |
| @cf-wasm/photon   |     25 MB |     256 MB |                 335 MB |     21 MB |          70 MB |      27 MB |         21 MB |
| jpeg-js           |     42 MB |     445 MB |                 713 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     40 MB |          76 MB |          — |             — |
| upng-js           |         — |          — |                      — |     31 MB |          54 MB |          — |             — |
| pngjs             |         — |          — |                      — |     35 MB |          66 MB |          — |             — |
| sharp (native)    |     11 MB |      75 MB |                 172 MB |     10 MB |          22 MB |      19 MB |         21 MB |

### Node: encode

| Library               |     jpeg | jpeg 16 MP |       png | png screenshot |     webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | -------: | ---------: | --------: | -------------: | -------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **6 MB** |  **26 MB** | **17 MB** |      **22 MB** | **8 MB** |  **42 MB** |     **13 MB** |                **60 MB** |
| @jsquash/*            |    16 MB |     286 MB |     12 MB |          30 MB |    23 MB |     181 MB |         49 MB |                   123 MB |
| @jsquash/* (baseline) |    15 MB |     272 MB |         — |              — |        — |          — |             — |                        — |
| @cf-wasm/photon       |     4 MB |      75 MB |     12 MB |          22 MB |        — |          — |         23 MB |                    72 MB |
| jpeg-js               |   152 MB |     114 MB |         — |              — |        — |          — |             — |                        — |
| fast-png              |        — |          — |     28 MB |          41 MB |        — |          — |             — |                        — |
| upng-js               |        — |          — |     19 MB |          35 MB |        — |          — |             — |                        — |
| pngjs                 |        — |          — |     16 MB |          19 MB |        — |          — |             — |                        — |
| sharp (native)        |    13 MB |     103 MB |      8 MB |           5 MB |    16 MB |     113 MB |         44 MB |                   114 MB |

### Node: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **11 MB** |     **5 MB** |
| @jsquash/*        |        452 MB |       346 MB |
| @cf-wasm/photon   |        164 MB |        84 MB |
| pica              |        118 MB |        76 MB |
| sharp (native)    |         30 MB |         8 MB |

### Node: file to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image** |               **15 MB** |              **12 MB** |   **15 MB** |   **14 MB** |
| @jsquash/*        |                  620 MB |                 485 MB |       29 MB |       29 MB |
| @cf-wasm/photon   |                  211 MB |                 134 MB |       14 MB |           — |
| sharp (native)    |                   22 MB |                   4 MB |       16 MB |       13 MB |

### Bun: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **16 MB** |  **78 MB** |              **77 MB** | **25 MB** |      **43 MB** |  **28 MB** |     **29 MB** |
| @jsquash/*        |     18 MB |     141 MB |                 242 MB |     25 MB |          57 MB |      24 MB |         22 MB |
| @cf-wasm/photon   |     31 MB |     259 MB |                 318 MB |     24 MB |          71 MB |      39 MB |         25 MB |
| jpeg-js           |     53 MB |     281 MB |                 442 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     66 MB |          81 MB |          — |             — |
| upng-js           |         — |          — |                      — |     50 MB |          57 MB |          — |             — |

### Bun: encode

| Library               |      jpeg | jpeg 16 MP |       png | png screenshot |      webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | --------: | ---------: | --------: | -------------: | --------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **12 MB** |  **28 MB** | **21 MB** |      **26 MB** | **13 MB** |  **45 MB** |     **19 MB** |                **61 MB** |
| @jsquash/*            |     16 MB |     276 MB |     23 MB |          33 MB |     34 MB |     181 MB |         55 MB |                   125 MB |
| @jsquash/* (baseline) |     27 MB |     281 MB |         — |              — |         — |          — |             — |                        — |
| @cf-wasm/photon       |      9 MB |      76 MB |     17 MB |          23 MB |         — |          — |         36 MB |                    65 MB |
| jpeg-js               |     51 MB |      38 MB |         — |              — |         — |          — |             — |                        — |
| fast-png              |         — |          — |     74 MB |          51 MB |         — |          — |             — |                        — |
| upng-js               |         — |          — |     54 MB |          40 MB |         — |          — |             — |                        — |
| Bun.Image (native)    |     15 MB |     134 MB |     27 MB |          37 MB |     20 MB |     173 MB |         31 MB |                    87 MB |

### Bun: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **13 MB** |     **8 MB** |
| @jsquash/*        |        452 MB |       348 MB |
| @cf-wasm/photon   |        167 MB |        86 MB |
| pica              |        118 MB |        77 MB |

### Bun: file to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image**  |               **20 MB** |              **15 MB** |   **23 MB** |   **17 MB** |
| @jsquash/*         |                  623 MB |                 488 MB |       31 MB |       45 MB |
| @cf-wasm/photon    |                  214 MB |                 153 MB |       16 MB |           — |
| Bun.Image (native) |                   25 MB |                   3 MB |        4 MB |        9 MB |

## Lossless output size

| Library            |         png | png screenshot | webp lossless | webp lossless screenshot |
| ------------------ | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image**  | **4400 kB** |     **279 kB** |   **3003 kB** |                **77 kB** |
| @jsquash/*         |     5616 kB |         723 kB |       2984 kB |                   120 kB |
| @cf-wasm/photon    |     5330 kB |         625 kB |       3472 kB |                   478 kB |
| fast-png           |     4937 kB |         301 kB |             — |                        — |
| upng-js            |     4245 kB |         234 kB |             — |                        — |
| Browser (Canvas)   |     5533 kB |         623 kB |       3219 kB |                   737 kB |
| pngjs              |     5060 kB |         480 kB |             — |                        — |
| sharp (native)     |     4895 kB |         279 kB |       2983 kB |                   117 kB |
| Bun.Image (native) |     4536 kB |         286 kB |       2983 kB |                   121 kB |

## Lossy size at the same quality

All six Kodak photos together, at the same mean SSIM.

### JPEG

| Library               |   SSIM 0.9 |  SSIM 0.95 |  SSIM 0.98 |
| --------------------- | ---------: | ---------: | ---------: |
| **@lukeed/image**     | **219 kB** | **411 kB** | **745 kB** |
| @jsquash/*            |     220 kB |     429 kB |     937 kB |
| @jsquash/* (baseline) |     265 kB |     479 kB |    1023 kB |
| @cf-wasm/photon       |     271 kB |     479 kB |     878 kB |
| jpeg-js               |     271 kB |     480 kB |     887 kB |
| sharp (native)        |     219 kB |     410 kB |     745 kB |
| Bun.Image (native)    |     233 kB |     418 kB |     757 kB |

### WebP

| Library            |   SSIM 0.9 |  SSIM 0.95 |  SSIM 0.98 |
| ------------------ | ---------: | ---------: | ---------: |
| **@lukeed/image**  | **179 kB** | **309 kB** | **554 kB** |
| @jsquash/*         |     181 kB |     309 kB |     551 kB |
| sharp (native)     |     181 kB |     309 kB |     551 kB |
| Bun.Image (native) |     181 kB |     309 kB |     551 kB |

## Resize accuracy

PSNR against an exact Lanczos3 in 64-bit floats. Higher is better.

| Library           |       Photo | Photo with alpha |
| ----------------- | ----------: | ---------------: |
| **@lukeed/image** | **58.4 dB** |      **57.8 dB** |
| @jsquash/*        |     52.4 dB |          53.2 dB |
| @cf-wasm/photon   |     87.6 dB |          65.6 dB |
| pica              |     67.4 dB |          66.3 dB |
| sharp (native)    |     53.5 dB |          52.7 dB |

## Decode accuracy

The lowest PSNR against sharp, which uses libjpeg-turbo and libwebp.

| Library           |          JPEG |           PNG |    WebP lossy |
| ----------------- | ------------: | ------------: | ------------: |
| **@lukeed/image** | **identical** | **identical** | **identical** |
| @jsquash/*        |     identical |     identical |     identical |
| @cf-wasm/photon   |       58.6 dB |     identical |       44.1 dB |
| jpeg-js           |       44.3 dB |             — |             — |
| fast-png          |             — |     identical |             — |
| upng-js           |             — |     identical |             — |
| pngjs             |             — |     identical |             — |

## Wasm size

| Library                      |         Raw |       Gzip |
| ---------------------------- | ----------: | ---------: |
| **@lukeed/image**            | **1042 kB** | **373 kB** |
| **@lukeed/image/jpeg**       |  **225 kB** |  **65 kB** |
| **@lukeed/image/png**        |  **380 kB** | **154 kB** |
| **@lukeed/image/webp**       |  **379 kB** | **129 kB** |
| **@lukeed/image/resize**     |   **34 kB** |  **15 kB** |
| @jsquash/* (all)             |     1117 kB |     391 kB |
| @jsquash/* (JPEG and resize) |      453 kB |     136 kB |
| @cf-wasm/photon              |     1596 kB |     618 kB |
