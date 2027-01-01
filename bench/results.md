# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V74 80-Core Processor, 4 CPUs, linux x64
- Load average: 1.1 at the start, 1.1 at the end
- Node 26.15.0, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **16.0 ms** | **109.9 ms** |           **233.1 ms** | **17.2 ms** |    **10.8 ms** | **41.8 ms** |   **36.3 ms** |
| @jsquash/*        |     25.8 ms |     172.9 ms |               293.6 ms |     58.0 ms |        34.9 ms |     55.4 ms |       59.8 ms |
| @cf-wasm/photon   |     34.1 ms |     256.6 ms |               361.6 ms |     28.5 ms |        20.9 ms |    105.7 ms |      153.8 ms |
| jpeg-js           |    105.0 ms |     750.9 ms |              1376.1 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    102.8 ms |        78.1 ms |           — |             — |
| upng-js           |           — |            — |                      — |     95.3 ms |        97.6 ms |           — |             — |
| pngjs             |           — |            — |                      — |     68.7 ms |        65.7 ms |           — |             — |
| sharp (native)    |     19.9 ms |      81.1 ms |               281.5 ms |     38.5 ms |        17.0 ms |     59.6 ms |       91.3 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **19.4 ms** | **114.2 ms** | **52.7 ms** |    **39.8 ms** | **281.9 ms** | **1446.8 ms** |  **926.0 ms** |             **627.2 ms** |
| @jsquash/*            |    478.4 ms |    2148.9 ms |     36.2 ms |        27.2 ms |     277.2 ms |     1526.8 ms |     1639.1 ms |                 837.6 ms |
| @jsquash/* (baseline) |    401.1 ms |    1442.1 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     88.2 ms |     575.4 ms |    105.9 ms |       127.4 ms |            — |             — |       33.7 ms |                  22.1 ms |
| jpeg-js               |    186.5 ms |     812.1 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    324.4 ms |       196.0 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |   1244.4 ms |       339.3 ms |            — |             — |             — |                        — |
| pngjs                 |           — |            — |    241.5 ms |       218.0 ms |            — |             — |             — |                        — |
| sharp (native)        |     30.0 ms |     171.4 ms |    154.8 ms |        23.2 ms |     250.8 ms |     1285.2 ms |     1705.0 ms |                1067.7 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **93.9 ms** |  **66.5 ms** |
| @jsquash/*        |      366.7 ms |     279.1 ms |
| @cf-wasm/photon   |      311.1 ms |     277.2 ms |
| pica              |      283.5 ms |     214.0 ms |
| sharp (native)    |      107.8 ms |     100.5 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **96.8 ms** |            **28.7 ms** | **35.6 ms** | **299.2 ms** |
| @jsquash/*        |                782.7 ms |               466.0 ms |    533.5 ms |     342.7 ms |
| @cf-wasm/photon   |                585.7 ms |               492.5 ms |    115.2 ms |            — |
| sharp (native)    |                 52.1 ms |                28.3 ms |     47.9 ms |     303.6 ms |

## Bun

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **21.5 ms** | **149.2 ms** |           **302.9 ms** | **21.4 ms** |    **10.4 ms** | **56.6 ms** |   **38.3 ms** |
| @jsquash/*        |     27.7 ms |     187.3 ms |               261.6 ms |     59.7 ms |        44.2 ms |     58.1 ms |       60.6 ms |
| @cf-wasm/photon   |     39.1 ms |     265.7 ms |               403.0 ms |     30.6 ms |        24.9 ms |    110.6 ms |      152.7 ms |
| jpeg-js           |     85.1 ms |     585.2 ms |              1253.5 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    165.9 ms |       139.0 ms |           — |             — |
| upng-js           |           — |            — |                      — |     76.2 ms |        66.6 ms |           — |             — |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **30.0 ms** | **185.0 ms** | **52.3 ms** |    **37.4 ms** | **308.1 ms** | **1580.5 ms** |  **942.2 ms** |             **632.2 ms** |
| @jsquash/*            |    494.5 ms |    2360.4 ms |     40.5 ms |        26.9 ms |     351.6 ms |     1997.7 ms |     1790.1 ms |                 942.3 ms |
| @jsquash/* (baseline) |    435.2 ms |    1537.9 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     90.2 ms |     589.0 ms |    122.3 ms |       134.6 ms |            — |             — |       36.8 ms |                  21.9 ms |
| jpeg-js               |    127.5 ms |     676.6 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    323.8 ms |       270.7 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |    950.6 ms |       227.1 ms |            — |             — |             — |                        — |
| Bun.Image (native)    |     12.1 ms |      77.1 ms |     45.5 ms |        28.9 ms |      64.6 ms |      328.7 ms |      425.9 ms |                 147.3 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **93.3 ms** |  **56.1 ms** |
| @jsquash/*        |      356.9 ms |     262.8 ms |
| @cf-wasm/photon   |      312.7 ms |     291.4 ms |
| pica              |      338.3 ms |     237.4 ms |

### File to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image**  |            **110.2 ms** |            **29.6 ms** | **46.5 ms** | **321.9 ms** |
| @jsquash/*         |                872.2 ms |               464.0 ms |    554.6 ms |     406.8 ms |
| @cf-wasm/photon    |                593.5 ms |               512.0 ms |    116.0 ms |            — |
| Bun.Image (native) |                 24.3 ms |                11.7 ms |     12.9 ms |      64.5 ms |

## Chromium

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **17.8 ms** | **115.1 ms** |           **298.4 ms** | **21.1 ms** |    **16.9 ms** | **47.0 ms** |   **41.9 ms** |
| @jsquash/*        |     28.6 ms |     245.7 ms |               307.6 ms |     61.3 ms |        41.0 ms |     60.9 ms |       65.5 ms |
| @cf-wasm/photon   |     38.2 ms |     262.7 ms |               386.3 ms |     31.9 ms |        25.9 ms |    108.8 ms |      157.8 ms |
| jpeg-js           |    105.6 ms |    1115.8 ms |              1711.2 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    134.8 ms |       119.4 ms |           — |             — |
| upng-js           |           — |            — |                      — |    108.2 ms |       100.0 ms |           — |             — |
| Browser (Canvas)  |     28.5 ms |     152.4 ms |               306.8 ms |     49.0 ms |        35.5 ms |     45.4 ms |       77.3 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **19.6 ms** | **115.1 ms** | **55.2 ms** |    **39.7 ms** | **282.4 ms** | **1452.7 ms** |  **927.4 ms** |             **630.5 ms** |
| @jsquash/*            |    483.5 ms |    2163.3 ms |     40.3 ms |        27.2 ms |     283.3 ms |     1531.6 ms |     1674.2 ms |                 849.0 ms |
| @jsquash/* (baseline) |    407.0 ms |    1465.7 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     88.0 ms |     572.0 ms |    108.8 ms |       130.7 ms |            — |             — |       36.8 ms |                  22.8 ms |
| jpeg-js               |    171.1 ms |     720.0 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    371.6 ms |       215.0 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |   1289.3 ms |       358.5 ms |            — |             — |             — |                        — |
| Browser (Canvas)      |     25.5 ms |     147.6 ms |    111.7 ms |        30.5 ms |     237.7 ms |     1204.7 ms |      237.9 ms |                 116.2 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **96.1 ms** |  **65.0 ms** |
| @jsquash/*        |      367.7 ms |     270.7 ms |
| @cf-wasm/photon   |      308.4 ms |     270.7 ms |
| pica              |      293.2 ms |     207.0 ms |
| Browser (Canvas)  |       31.4 ms |       7.5 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **96.5 ms** |            **29.1 ms** | **36.1 ms** | **299.1 ms** |
| @jsquash/*        |                876.4 ms |               495.0 ms |    544.4 ms |     342.2 ms |
| @cf-wasm/photon   |                584.3 ms |               485.9 ms |    114.9 ms |            — |
| Browser (Canvas)  |                120.8 ms |                88.2 ms |     67.5 ms |     279.5 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **16 MB** |  **76 MB** |              **80 MB** | **20 MB** |      **40 MB** |  **15 MB** |     **18 MB** |
| @jsquash/*        |     14 MB |     138 MB |                 239 MB |     18 MB |          52 MB |      13 MB |         18 MB |
| @cf-wasm/photon   |     27 MB |     254 MB |                 329 MB |     18 MB |          67 MB |      30 MB |         22 MB |
| jpeg-js           |     42 MB |     434 MB |                 722 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     36 MB |          61 MB |          — |             — |
| upng-js           |         — |          — |                      — |     38 MB |          48 MB |          — |             — |
| pngjs             |         — |          — |                      — |     35 MB |          59 MB |          — |             — |
| sharp (native)    |     11 MB |      75 MB |                 172 MB |     12 MB |          22 MB |      20 MB |         20 MB |

### Node: encode

| Library               |     jpeg | jpeg 16 MP |       png | png screenshot |     webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | -------: | ---------: | --------: | -------------: | -------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **6 MB** |  **24 MB** | **17 MB** |      **23 MB** | **9 MB** |  **42 MB** |     **14 MB** |                **58 MB** |
| @jsquash/*            |    17 MB |     276 MB |     12 MB |          26 MB |    20 MB |     182 MB |         55 MB |                   126 MB |
| @jsquash/* (baseline) |    17 MB |     271 MB |         — |              — |        — |          — |             — |                        — |
| @cf-wasm/photon       |     5 MB |      75 MB |      8 MB |          22 MB |        — |          — |         24 MB |                    69 MB |
| jpeg-js               |   174 MB |     121 MB |         — |              — |        — |          — |             — |                        — |
| fast-png              |        — |          — |     24 MB |          42 MB |        — |          — |             — |                        — |
| upng-js               |        — |          — |     16 MB |          35 MB |        — |          — |             — |                        — |
| pngjs                 |        — |          — |     13 MB |          19 MB |        — |          — |             — |                        — |
| sharp (native)        |    13 MB |     103 MB |     10 MB |           4 MB |    15 MB |     113 MB |         67 MB |                   114 MB |

### Node: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **11 MB** |     **6 MB** |
| @jsquash/*        |        452 MB |       346 MB |
| @cf-wasm/photon   |        164 MB |        84 MB |
| pica              |        117 MB |        76 MB |
| sharp (native)    |         30 MB |         9 MB |

### Node: file to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image** |               **14 MB** |              **11 MB** |   **15 MB** |   **12 MB** |
| @jsquash/*        |                  619 MB |                 483 MB |       31 MB |       28 MB |
| @cf-wasm/photon   |                  211 MB |                 133 MB |       14 MB |           — |
| sharp (native)    |                   22 MB |                   3 MB |       17 MB |       17 MB |

### Bun: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **17 MB** |  **77 MB** |              **75 MB** | **23 MB** |      **41 MB** |  **26 MB** |     **28 MB** |
| @jsquash/*        |     17 MB |     140 MB |                 241 MB |     23 MB |          56 MB |      22 MB |         20 MB |
| @cf-wasm/photon   |     31 MB |     264 MB |                 317 MB |     23 MB |          71 MB |      35 MB |         23 MB |
| jpeg-js           |     52 MB |     278 MB |                 432 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     65 MB |          79 MB |          — |             — |
| upng-js           |         — |          — |                      — |     52 MB |          58 MB |          — |             — |

### Bun: encode

| Library               |      jpeg | jpeg 16 MP |       png | png screenshot |      webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | --------: | ---------: | --------: | -------------: | --------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **12 MB** |  **27 MB** | **25 MB** |      **27 MB** | **11 MB** |  **43 MB** |     **17 MB** |                **60 MB** |
| @jsquash/*            |     16 MB |     276 MB |     21 MB |          30 MB |     31 MB |     182 MB |         56 MB |                   124 MB |
| @jsquash/* (baseline) |     26 MB |     281 MB |         — |              — |         — |          — |             — |                        — |
| @cf-wasm/photon       |      7 MB |      75 MB |     17 MB |          23 MB |         — |          — |         36 MB |                    76 MB |
| jpeg-js               |     49 MB |      39 MB |         — |              — |         — |          — |             — |                        — |
| fast-png              |         — |          — |     74 MB |          50 MB |         — |          — |             — |                        — |
| upng-js               |         — |          — |     52 MB |          37 MB |         — |          — |             — |                        — |
| Bun.Image (native)    |     15 MB |     134 MB |     24 MB |          38 MB |     21 MB |     175 MB |         30 MB |                    84 MB |

### Bun: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **14 MB** |     **9 MB** |
| @jsquash/*        |        452 MB |       345 MB |
| @cf-wasm/photon   |        167 MB |        86 MB |
| pica              |        118 MB |        77 MB |

### Bun: file to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image**  |               **19 MB** |              **14 MB** |   **18 MB** |   **16 MB** |
| @jsquash/*         |                  622 MB |                 488 MB |       28 MB |       44 MB |
| @cf-wasm/photon    |                  210 MB |                 146 MB |       15 MB |           — |
| Bun.Image (native) |                   25 MB |                   3 MB |        4 MB |        9 MB |

## Lossless output size

| Library            |         png | png screenshot | webp lossless | webp lossless screenshot |
| ------------------ | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image**  | **4400 kB** |     **275 kB** |   **3003 kB** |                **77 kB** |
| @jsquash/*         |     5616 kB |         714 kB |       2984 kB |                   123 kB |
| @cf-wasm/photon    |     5330 kB |         622 kB |       3472 kB |                   471 kB |
| fast-png           |     4937 kB |         294 kB |             — |                        — |
| upng-js            |     4245 kB |         229 kB |             — |                        — |
| Browser (Canvas)   |     5533 kB |         616 kB |       3219 kB |                   514 kB |
| pngjs              |     5060 kB |         482 kB |             — |                        — |
| sharp (native)     |     4895 kB |         273 kB |       2983 kB |                   119 kB |
| Bun.Image (native) |     4536 kB |         281 kB |       2983 kB |                   123 kB |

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

The lowest PSNR against sharp on the six Kodak photos. The ICC column uses the 16 MP Adobe RGB JPEG with sharp’s color management on.

| Library           |          JPEG |           PNG |    WebP lossy | JPEG 16 MP with ICC |
| ----------------- | ------------: | ------------: | ------------: | ------------------: |
| **@lukeed/image** | **identical** | **identical** | **identical** |       **identical** |
| @jsquash/*        |     identical |     identical |     identical |             34.9 dB |
| @cf-wasm/photon   |       58.6 dB |     identical |       44.1 dB |             34.9 dB |
| jpeg-js           |       44.3 dB |             — |             — |             34.9 dB |
| fast-png          |             — |     identical |             — |                   — |
| upng-js           |             — |     identical |             — |                   — |
| pngjs             |             — |     identical |             — |                   — |

## Wasm size

| Library                      |         Raw |       Gzip |
| ---------------------------- | ----------: | ---------: |
| **@lukeed/image**            | **1079 kB** | **382 kB** |
| **@lukeed/image/jpeg**       |  **242 kB** |  **75 kB** |
| **@lukeed/image/png**        |  **400 kB** | **163 kB** |
| **@lukeed/image/webp**       |  **396 kB** | **134 kB** |
| **@lukeed/image/resize**     |   **33 kB** |  **15 kB** |
| @jsquash/* (all)             |     1117 kB |     391 kB |
| @jsquash/* (JPEG and resize) |      453 kB |     136 kB |
| @cf-wasm/photon              |     1596 kB |     618 kB |
