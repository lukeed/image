# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V74 80-Core Processor, 4 CPUs, linux x64
- Load average: 1.9 at the start, 1.3 at the end
- Node 26.15.0, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **16.2 ms** | **111.8 ms** |           **176.7 ms** | **17.3 ms** |    **11.2 ms** | **45.1 ms** |   **36.6 ms** |
| @jsquash/*        |     26.2 ms |     190.7 ms |               374.4 ms |     56.9 ms |        35.5 ms |     55.7 ms |       60.2 ms |
| @cf-wasm/photon   |     34.2 ms |     258.7 ms |               380.2 ms |     28.8 ms |        21.7 ms |    105.2 ms |      153.1 ms |
| jpeg-js           |    105.7 ms |     749.2 ms |              1331.5 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    102.8 ms |        80.5 ms |           — |             — |
| upng-js           |           — |            — |                      — |     91.3 ms |       111.6 ms |           — |             — |
| pngjs             |           — |            — |                      — |     67.7 ms |        66.0 ms |           — |             — |
| sharp (native)    |     17.7 ms |      88.3 ms |               319.5 ms |     41.6 ms |        17.3 ms |     67.4 ms |       85.3 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **19.4 ms** | **116.8 ms** | **52.9 ms** |    **39.2 ms** | **282.9 ms** | **1474.7 ms** | **1033.0 ms** |             **636.3 ms** |
| @jsquash/*            |    478.5 ms |    2175.8 ms |     52.8 ms |        27.8 ms |     280.0 ms |     1534.6 ms |     1646.9 ms |                 839.7 ms |
| @jsquash/* (baseline) |    401.2 ms |    1453.3 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     94.8 ms |     589.6 ms |    107.5 ms |       132.2 ms |            — |             — |       33.9 ms |                  22.4 ms |
| jpeg-js               |    178.8 ms |     790.5 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    319.7 ms |       190.7 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |   1251.3 ms |       336.8 ms |            — |             — |             — |                        — |
| pngjs                 |           — |            — |    241.1 ms |       222.5 ms |            — |             — |             — |                        — |
| sharp (native)        |     28.4 ms |     171.0 ms |    155.6 ms |        22.6 ms |     248.5 ms |     1297.5 ms |     1741.1 ms |                1096.1 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **95.1 ms** |  **66.7 ms** |
| @jsquash/*        |      366.3 ms |     277.9 ms |
| @cf-wasm/photon   |      313.5 ms |     275.7 ms |
| pica              |      286.7 ms |     212.5 ms |
| sharp (native)    |      107.2 ms |     100.9 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **97.7 ms** |            **28.9 ms** | **35.6 ms** | **299.8 ms** |
| @jsquash/*        |                828.0 ms |               468.5 ms |    587.3 ms |     367.3 ms |
| @cf-wasm/photon   |                588.4 ms |               501.3 ms |    115.3 ms |            — |
| sharp (native)    |                 53.0 ms |                28.6 ms |     46.9 ms |     291.9 ms |

## Bun

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **22.0 ms** | **156.6 ms** |           **285.8 ms** | **22.6 ms** |    **11.7 ms** | **53.8 ms** |   **38.8 ms** |
| @jsquash/*        |     28.4 ms |     185.1 ms |               271.6 ms |     60.1 ms |        44.9 ms |     58.8 ms |       62.9 ms |
| @cf-wasm/photon   |     38.0 ms |     270.9 ms |               431.6 ms |     31.0 ms |        26.7 ms |    112.5 ms |      153.0 ms |
| jpeg-js           |     87.8 ms |     596.9 ms |              1196.4 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    166.3 ms |       142.8 ms |           — |             — |
| upng-js           |           — |            — |                      — |     77.8 ms |        67.6 ms |           — |             — |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **29.8 ms** | **185.0 ms** | **57.6 ms** |    **41.9 ms** | **304.8 ms** | **1588.1 ms** |  **945.7 ms** |             **625.2 ms** |
| @jsquash/*            |    493.3 ms |    2381.4 ms |     40.4 ms |        27.0 ms |     354.7 ms |     2029.4 ms |     1834.3 ms |                 952.2 ms |
| @jsquash/* (baseline) |    430.2 ms |    1549.1 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     91.2 ms |     590.2 ms |    111.5 ms |       136.2 ms |            — |             — |       36.0 ms |                  22.6 ms |
| jpeg-js               |    132.0 ms |     698.3 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    369.1 ms |       272.5 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |    935.7 ms |       232.2 ms |            — |             — |             — |                        — |
| Bun.Image (native)    |     12.2 ms |      80.6 ms |     45.2 ms |        29.1 ms |      64.2 ms |      437.1 ms |      446.5 ms |                 154.2 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |  **100.7 ms** |  **58.7 ms** |
| @jsquash/*        |      396.2 ms |     266.7 ms |
| @cf-wasm/photon   |      314.8 ms |     292.9 ms |
| pica              |      341.0 ms |     236.5 ms |

### File to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image**  |            **110.8 ms** |            **29.8 ms** | **46.2 ms** | **322.2 ms** |
| @jsquash/*         |                992.9 ms |               476.7 ms |    554.0 ms |     409.9 ms |
| @cf-wasm/photon    |                598.4 ms |               516.0 ms |    116.2 ms |            — |
| Bun.Image (native) |                 24.9 ms |                12.2 ms |     13.7 ms |      66.6 ms |

## Chromium

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **18.3 ms** | **168.3 ms** |           **301.9 ms** | **22.2 ms** |    **17.0 ms** | **49.2 ms** |   **40.9 ms** |
| @jsquash/*        |     29.5 ms |     302.7 ms |               388.6 ms |     61.3 ms |        42.3 ms |     65.1 ms |       65.6 ms |
| @cf-wasm/photon   |     39.2 ms |     270.6 ms |               416.6 ms |     32.5 ms |        27.1 ms |    108.9 ms |      158.1 ms |
| jpeg-js           |    120.3 ms |    1105.2 ms |              1804.1 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    139.9 ms |       128.7 ms |           — |             — |
| upng-js           |           — |            — |                      — |    108.6 ms |       100.5 ms |           — |             — |
| Browser (Canvas)  |     34.1 ms |     152.2 ms |               309.8 ms |     67.1 ms |        40.9 ms |     48.5 ms |       76.4 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **19.6 ms** | **116.1 ms** | **54.4 ms** |    **40.2 ms** | **282.5 ms** | **1452.5 ms** |  **926.6 ms** |             **642.1 ms** |
| @jsquash/*            |    492.4 ms |    2217.1 ms |     40.6 ms |        28.1 ms |     300.5 ms |     1554.3 ms |     1717.6 ms |                 872.1 ms |
| @jsquash/* (baseline) |    411.1 ms |    1485.5 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     88.1 ms |     570.0 ms |    111.9 ms |       131.0 ms |            — |             — |       37.0 ms |                  23.5 ms |
| jpeg-js               |    161.6 ms |     723.4 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    381.5 ms |       218.3 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |   1292.4 ms |       364.6 ms |            — |             — |             — |                        — |
| Browser (Canvas)      |     26.0 ms |     156.7 ms |    108.9 ms |        32.0 ms |     412.4 ms |     1403.9 ms |      269.2 ms |                 126.2 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |  **101.7 ms** |  **65.0 ms** |
| @jsquash/*        |      373.5 ms |     271.0 ms |
| @cf-wasm/photon   |      312.6 ms |     274.1 ms |
| pica              |      296.4 ms |     208.7 ms |
| Browser (Canvas)  |       36.8 ms |       8.6 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **96.7 ms** |            **29.4 ms** | **37.4 ms** | **305.7 ms** |
| @jsquash/*        |                904.0 ms |               485.3 ms |    554.7 ms |     367.2 ms |
| @cf-wasm/photon   |                589.0 ms |               490.2 ms |    115.3 ms |            — |
| Browser (Canvas)  |                133.0 ms |                93.0 ms |     70.0 ms |     294.3 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **15 MB** |  **75 MB** |              **78 MB** | **18 MB** |      **47 MB** |  **23 MB** |     **18 MB** |
| @jsquash/*        |     14 MB |     143 MB |                 239 MB |     18 MB |          52 MB |      17 MB |         19 MB |
| @cf-wasm/photon   |     31 MB |     256 MB |                 331 MB |     18 MB |          65 MB |      26 MB |         20 MB |
| jpeg-js           |     42 MB |     394 MB |                 725 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     49 MB |          66 MB |          — |             — |
| upng-js           |         — |          — |                      — |     34 MB |          51 MB |          — |             — |
| pngjs             |         — |          — |                      — |     38 MB |          66 MB |          — |             — |
| sharp (native)    |     11 MB |      75 MB |                 172 MB |     11 MB |          22 MB |      22 MB |         22 MB |

### Node: encode

| Library               |     jpeg | jpeg 16 MP |       png | png screenshot |     webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | -------: | ---------: | --------: | -------------: | -------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **7 MB** |  **23 MB** | **14 MB** |      **21 MB** | **7 MB** |  **41 MB** |     **14 MB** |                **59 MB** |
| @jsquash/*            |    16 MB |     280 MB |     10 MB |          26 MB |    27 MB |     181 MB |         49 MB |                   128 MB |
| @jsquash/* (baseline) |    16 MB |     271 MB |         — |              — |        — |          — |             — |                        — |
| @cf-wasm/photon       |     5 MB |      75 MB |      8 MB |          22 MB |        — |          — |         24 MB |                    69 MB |
| jpeg-js               |   105 MB |     113 MB |         — |              — |        — |          — |             — |                        — |
| fast-png              |        — |          — |     21 MB |          41 MB |        — |          — |             — |                        — |
| upng-js               |        — |          — |     15 MB |          36 MB |        — |          — |             — |                        — |
| pngjs                 |        — |          — |     16 MB |          19 MB |        — |          — |             — |                        — |
| sharp (native)        |    14 MB |     103 MB |      9 MB |           4 MB |    18 MB |     113 MB |         67 MB |                   114 MB |

### Node: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **11 MB** |     **5 MB** |
| @jsquash/*        |        453 MB |       347 MB |
| @cf-wasm/photon   |        165 MB |        84 MB |
| pica              |        116 MB |        76 MB |
| sharp (native)    |         30 MB |         9 MB |

### Node: file to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image** |               **15 MB** |              **12 MB** |   **18 MB** |   **12 MB** |
| @jsquash/*        |                  620 MB |                 485 MB |       27 MB |       29 MB |
| @cf-wasm/photon   |                  212 MB |                 135 MB |       13 MB |           — |
| sharp (native)    |                   22 MB |                   3 MB |       17 MB |       16 MB |

### Bun: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **17 MB** |  **77 MB** |              **75 MB** | **24 MB** |      **41 MB** |  **25 MB** |     **31 MB** |
| @jsquash/*        |     17 MB |     140 MB |                 241 MB |     24 MB |          56 MB |      22 MB |         22 MB |
| @cf-wasm/photon   |     31 MB |     257 MB |                 318 MB |     24 MB |          72 MB |      41 MB |         22 MB |
| jpeg-js           |     49 MB |     277 MB |                 431 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     63 MB |          79 MB |          — |             — |
| upng-js           |         — |          — |                      — |     46 MB |          57 MB |          — |             — |

### Bun: encode

| Library               |      jpeg | jpeg 16 MP |       png | png screenshot |      webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | --------: | ---------: | --------: | -------------: | --------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **12 MB** |  **26 MB** | **25 MB** |      **23 MB** | **12 MB** |  **44 MB** |     **16 MB** |                **59 MB** |
| @jsquash/*            |     15 MB |     276 MB |     23 MB |          32 MB |     31 MB |     183 MB |         53 MB |                   121 MB |
| @jsquash/* (baseline) |     25 MB |     281 MB |         — |              — |         — |          — |             — |                        — |
| @cf-wasm/photon       |      8 MB |      76 MB |     16 MB |          23 MB |         — |          — |         36 MB |                    76 MB |
| jpeg-js               |     48 MB |      38 MB |         — |              — |         — |          — |             — |                        — |
| fast-png              |         — |          — |     75 MB |          51 MB |         — |          — |             — |                        — |
| upng-js               |         — |          — |     50 MB |          38 MB |         — |          — |             — |                        — |
| Bun.Image (native)    |     15 MB |     134 MB |     23 MB |          38 MB |     19 MB |     175 MB |         32 MB |                    87 MB |

### Bun: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **14 MB** |     **9 MB** |
| @jsquash/*        |        452 MB |       347 MB |
| @cf-wasm/photon   |        167 MB |        86 MB |
| pica              |        119 MB |        78 MB |

### Bun: file to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image**  |               **20 MB** |              **15 MB** |   **18 MB** |   **16 MB** |
| @jsquash/*         |                  621 MB |                 488 MB |       27 MB |       41 MB |
| @cf-wasm/photon    |                  209 MB |                 148 MB |       14 MB |           — |
| Bun.Image (native) |                   25 MB |                   3 MB |        4 MB |        8 MB |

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
| **@lukeed/image**            | **1059 kB** | **377 kB** |
| **@lukeed/image/jpeg**       |  **225 kB** |  **65 kB** |
| **@lukeed/image/png**        |  **379 kB** | **152 kB** |
| **@lukeed/image/webp**       |  **389 kB** | **131 kB** |
| **@lukeed/image/resize**     |   **33 kB** |  **15 kB** |
| @jsquash/* (all)             |     1117 kB |     391 kB |
| @jsquash/* (JPEG and resize) |      453 kB |     136 kB |
| @cf-wasm/photon              |     1596 kB |     618 kB |
