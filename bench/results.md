# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V45 96-Core Processor, 8 CPUs, linux x64
- Load average: 2.4 at the start, 1.7 at the end
- Node 26.15.1, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library           |       jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ---------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **9.6 ms** | **83.2 ms** |           **135.5 ms** | **12.4 ms** |     **8.9 ms** | **31.6 ms** |   **30.9 ms** |
| @jsquash/*        |    17.1 ms |    121.9 ms |               187.9 ms |     42.7 ms |        26.6 ms |     43.3 ms |       44.7 ms |
| @cf-wasm/photon   |    25.4 ms |    186.9 ms |               261.8 ms |     20.3 ms |        13.7 ms |     85.1 ms |      115.9 ms |
| jpeg-js           |    72.4 ms |    516.5 ms |               939.6 ms |           — |              — |           — |             — |
| fast-png          |          — |           — |                      — |     73.1 ms |        51.0 ms |           — |             — |
| upng-js           |          — |           — |                      — |     69.9 ms |        68.5 ms |           — |             — |
| pngjs             |          — |           — |                      — |     47.3 ms |        43.0 ms |           — |             — |
| sharp (native)    |    11.6 ms |     59.7 ms |               216.1 ms |     29.1 ms |        11.8 ms |     39.6 ms |       55.9 ms |

### Encode

| Library               |        jpeg |  jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | ----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **14.8 ms** | **85.0 ms** | **35.8 ms** |    **26.7 ms** | **222.2 ms** | **1174.3 ms** |  **761.7 ms** |             **755.7 ms** |
| @jsquash/*            |    366.2 ms |   1570.1 ms |     25.4 ms |        17.3 ms |     219.2 ms |     1209.9 ms |     1126.6 ms |                 580.2 ms |
| @jsquash/* (baseline) |    304.7 ms |   1062.5 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     63.1 ms |    411.4 ms |     76.2 ms |        88.4 ms |            — |             — |       21.7 ms |                  16.4 ms |
| jpeg-js               |    129.3 ms |    571.1 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |           — |    217.1 ms |       122.4 ms |            — |             — |             — |                        — |
| upng-js               |           — |           — |    854.2 ms |       219.2 ms |            — |             — |             — |                        — |
| pngjs                 |           — |           — |    180.5 ms |       154.2 ms |            — |             — |             — |                        — |
| sharp (native)        |     19.4 ms |    104.7 ms |    119.1 ms |        17.3 ms |     198.1 ms |     1040.9 ms |     1181.9 ms |                 733.9 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **77.9 ms** |  **56.4 ms** |
| @jsquash/*        |      238.6 ms |     165.0 ms |
| @cf-wasm/photon   |      187.9 ms |     158.9 ms |
| pica              |      178.9 ms |     133.9 ms |
| sharp (native)    |       59.3 ms |      56.1 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **72.5 ms** |            **23.5 ms** | **25.5 ms** | **239.4 ms** |
| @jsquash/*        |                544.1 ms |               296.0 ms |    406.5 ms |     262.6 ms |
| @cf-wasm/photon   |                389.9 ms |               319.6 ms |     82.8 ms |            — |
| sharp (native)    |                 36.5 ms |                22.5 ms |     34.5 ms |     222.2 ms |

## Bun

### Decode

| Library           |        jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **14.7 ms** | **93.4 ms** |           **150.4 ms** | **14.7 ms** |    **12.7 ms** | **36.4 ms** |   **31.3 ms** |
| @jsquash/*        |     18.7 ms |    125.2 ms |               183.8 ms |     43.9 ms |        30.2 ms |     44.7 ms |       44.3 ms |
| @cf-wasm/photon   |     27.3 ms |    188.1 ms |               258.1 ms |     22.5 ms |        16.9 ms |     88.7 ms |      118.8 ms |
| jpeg-js           |     66.5 ms |    441.4 ms |               693.9 ms |           — |              — |           — |             — |
| fast-png          |           — |           — |                      — |    114.5 ms |        95.0 ms |           — |             — |
| upng-js           |           — |           — |                      — |     56.3 ms |        52.1 ms |           — |             — |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **20.4 ms** | **128.4 ms** | **37.0 ms** |    **27.6 ms** | **235.4 ms** | **1266.8 ms** |  **751.5 ms** |             **747.6 ms** |
| @jsquash/*            |    361.3 ms |    1683.9 ms |     27.7 ms |        16.9 ms |     280.2 ms |     1593.3 ms |     1258.7 ms |                 674.1 ms |
| @jsquash/* (baseline) |    307.4 ms |    1074.9 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     67.0 ms |     434.0 ms |     80.5 ms |        93.0 ms |            — |             — |       22.2 ms |                  14.3 ms |
| jpeg-js               |     99.8 ms |     512.0 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |            — |    236.6 ms |       188.7 ms |            — |             — |             — |                        — |
| upng-js               |           — |            — |    722.4 ms |       156.7 ms |            — |             — |             — |                        — |
| Bun.Image (native)    |      7.7 ms |      50.4 ms |     31.4 ms |        19.8 ms |      47.3 ms |      253.6 ms |      301.9 ms |                 103.3 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |  **124.0 ms** |  **98.6 ms** |
| @jsquash/*        |      251.9 ms |     181.0 ms |
| @cf-wasm/photon   |      198.4 ms |     168.4 ms |
| pica              |      239.5 ms |     153.9 ms |

### File to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image**  |             **94.7 ms** |            **23.5 ms** | **32.4 ms** | **245.8 ms** |
| @jsquash/*         |                585.3 ms |               317.4 ms |    404.8 ms |     325.4 ms |
| @cf-wasm/photon    |                396.4 ms |               328.8 ms |     86.1 ms |            — |
| Bun.Image (native) |                 17.0 ms |                 8.2 ms |      9.4 ms |      49.8 ms |

## Chromium

### Decode

| Library           |        jpeg |  jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | ----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **12.4 ms** | **77.8 ms** |           **137.7 ms** | **14.9 ms** |    **13.1 ms** | **33.1 ms** |   **33.3 ms** |
| @jsquash/*        |     20.2 ms |    131.1 ms |               196.9 ms |     44.3 ms |        28.7 ms |     47.7 ms |       49.0 ms |
| @cf-wasm/photon   |     27.9 ms |    187.3 ms |               259.4 ms |     23.3 ms |        17.8 ms |     89.0 ms |      121.5 ms |
| jpeg-js           |     87.0 ms |    723.1 ms |              1197.4 ms |           — |              — |           — |             — |
| fast-png          |           — |           — |                      — |     93.2 ms |        79.8 ms |           — |             — |
| upng-js           |           — |           — |                      — |     81.3 ms |        65.1 ms |           — |             — |
| Browser (Canvas)  |     21.3 ms |    111.0 ms |               217.1 ms |     38.5 ms |        29.6 ms |     35.4 ms |       59.9 ms |

### Encode

| Library               |        jpeg |  jpeg 16 MP |         png | png screenshot |         webp |    webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | ----------: | ----------: | -------------: | -----------: | ------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **14.5 ms** | **85.6 ms** | **37.2 ms** |    **26.9 ms** | **224.6 ms** | **1172.1 ms** |  **763.5 ms** |             **756.8 ms** |
| @jsquash/*            |    361.1 ms |   1568.7 ms |     26.8 ms |        17.2 ms |     222.9 ms |     1194.8 ms |     1149.1 ms |                 581.9 ms |
| @jsquash/* (baseline) |    305.1 ms |   1063.5 ms |           — |              — |            — |             — |             — |                        — |
| @cf-wasm/photon       |     62.1 ms |    401.2 ms |     78.8 ms |        89.6 ms |            — |             — |       22.9 ms |                  16.4 ms |
| jpeg-js               |    112.4 ms |    521.6 ms |           — |              — |            — |             — |             — |                        — |
| fast-png              |           — |           — |    263.3 ms |       140.1 ms |            — |             — |             — |                        — |
| upng-js               |           — |           — |    881.4 ms |       236.7 ms |            — |             — |             — |                        — |
| Browser (Canvas)      |     19.6 ms |    115.9 ms |     87.7 ms |        23.9 ms |     199.8 ms |     1025.7 ms |      179.0 ms |                  95.6 ms |

### Resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |   **78.0 ms** |  **57.8 ms** |
| @jsquash/*        |      257.2 ms |     176.2 ms |
| @cf-wasm/photon   |      187.4 ms |     159.0 ms |
| pica              |      181.1 ms |     127.5 ms |
| Browser (Canvas)  |       23.1 ms |       6.7 ms |

### File to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg |  png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | -----------: |
| **@lukeed/image** |             **72.1 ms** |            **23.3 ms** | **25.9 ms** | **234.9 ms** |
| @jsquash/*        |                589.0 ms |               319.3 ms |    406.1 ms |     264.9 ms |
| @cf-wasm/photon   |                386.6 ms |               317.9 ms |     81.5 ms |            — |
| Browser (Canvas)  |                 92.2 ms |                70.1 ms |     54.7 ms |     233.1 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **16 MB** |  **75 MB** |              **80 MB** | **20 MB** |      **45 MB** |  **16 MB** |     **18 MB** |
| @jsquash/*        |     14 MB |     137 MB |                 239 MB |     17 MB |          52 MB |      16 MB |         18 MB |
| @cf-wasm/photon   |     28 MB |     256 MB |                 331 MB |     18 MB |          68 MB |      27 MB |         23 MB |
| jpeg-js           |     43 MB |     446 MB |                 712 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     49 MB |          64 MB |          — |             — |
| upng-js           |         — |          — |                      — |     30 MB |          50 MB |          — |             — |
| pngjs             |         — |          — |                      — |     34 MB |          54 MB |          — |             — |
| sharp (native)    |     11 MB |      75 MB |                 172 MB |     11 MB |          22 MB |      19 MB |         18 MB |

### Node: encode

| Library               |     jpeg | jpeg 16 MP |       png | png screenshot |     webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | -------: | ---------: | --------: | -------------: | -------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **6 MB** |  **23 MB** | **13 MB** |      **20 MB** | **8 MB** |  **42 MB** |     **13 MB** |                **59 MB** |
| @jsquash/*            |    18 MB |     279 MB |     11 MB |          26 MB |    22 MB |     178 MB |         48 MB |                   126 MB |
| @jsquash/* (baseline) |    17 MB |     272 MB |         — |              — |        — |          — |             — |                        — |
| @cf-wasm/photon       |     5 MB |      75 MB |      8 MB |          22 MB |        — |          — |         23 MB |                    69 MB |
| jpeg-js               |   151 MB |     115 MB |         — |              — |        — |          — |             — |                        — |
| fast-png              |        — |          — |     22 MB |          42 MB |        — |          — |             — |                        — |
| upng-js               |        — |          — |     22 MB |          36 MB |        — |          — |             — |                        — |
| pngjs                 |        — |          — |     16 MB |          19 MB |        — |          — |             — |                        — |
| sharp (native)        |    13 MB |     103 MB |      9 MB |           4 MB |    14 MB |     113 MB |         92 MB |                   114 MB |

### Node: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **11 MB** |     **5 MB** |
| @jsquash/*        |        452 MB |       347 MB |
| @cf-wasm/photon   |        164 MB |        84 MB |
| pica              |        118 MB |        76 MB |
| sharp (native)    |         30 MB |         9 MB |

### Node: file to file

| Library           | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ----------------- | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image** |               **16 MB** |              **13 MB** |   **17 MB** |   **17 MB** |
| @jsquash/*        |                  619 MB |                 485 MB |       32 MB |       32 MB |
| @cf-wasm/photon   |                  209 MB |                 136 MB |       13 MB |           — |
| sharp (native)    |                   22 MB |                   4 MB |       15 MB |       14 MB |

### Bun: decode

| Library           |      jpeg | jpeg 16 MP | jpeg 16 MP progressive |       png | png screenshot | webp lossy | webp lossless |
| ----------------- | --------: | ---------: | ---------------------: | --------: | -------------: | ---------: | ------------: |
| **@lukeed/image** | **17 MB** |  **78 MB** |              **78 MB** | **21 MB** |      **41 MB** |  **26 MB** |     **24 MB** |
| @jsquash/*        |     18 MB |     141 MB |                 242 MB |     24 MB |          57 MB |      23 MB |         22 MB |
| @cf-wasm/photon   |     31 MB |     259 MB |                 318 MB |     26 MB |          72 MB |      41 MB |         26 MB |
| jpeg-js           |     53 MB |     283 MB |                 442 MB |         — |              — |          — |             — |
| fast-png          |         — |          — |                      — |     64 MB |          82 MB |          — |             — |
| upng-js           |         — |          — |                      — |     52 MB |          57 MB |          — |             — |

### Bun: encode

| Library               |      jpeg | jpeg 16 MP |       png | png screenshot |      webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --------------------- | --------: | ---------: | --------: | -------------: | --------: | ---------: | ------------: | -----------------------: |
| **@lukeed/image**     | **13 MB** |  **24 MB** | **24 MB** |      **25 MB** | **12 MB** |  **44 MB** |     **17 MB** |                **59 MB** |
| @jsquash/*            |     18 MB |     276 MB |     25 MB |          33 MB |     35 MB |     181 MB |         62 MB |                   125 MB |
| @jsquash/* (baseline) |     25 MB |     281 MB |         — |              — |         — |          — |             — |                        — |
| @cf-wasm/photon       |      9 MB |      76 MB |     17 MB |          25 MB |         — |          — |         37 MB |                    77 MB |
| jpeg-js               |     50 MB |      38 MB |         — |              — |         — |          — |             — |                        — |
| fast-png              |         — |          — |     74 MB |          52 MB |         — |          — |             — |                        — |
| upng-js               |         — |          — |     56 MB |          39 MB |         — |          — |             — |                        — |
| Bun.Image (native)    |     15 MB |     134 MB |     26 MB |          38 MB |     20 MB |     175 MB |         33 MB |                    85 MB |

### Bun: resize

| Library           | 16 MP to 1600 | 16 MP to 320 |
| ----------------- | ------------: | -----------: |
| **@lukeed/image** |     **12 MB** |     **8 MB** |
| @jsquash/*        |        452 MB |       347 MB |
| @cf-wasm/photon   |        167 MB |        85 MB |
| pica              |        118 MB |        77 MB |

### Bun: file to file

| Library            | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| ------------------ | ----------------------: | ---------------------: | ----------: | ----------: |
| **@lukeed/image**  |               **20 MB** |              **17 MB** |   **19 MB** |   **15 MB** |
| @jsquash/*         |                  622 MB |                 487 MB |       31 MB |       45 MB |
| @cf-wasm/photon    |                  216 MB |                 152 MB |       14 MB |           — |
| Bun.Image (native) |                   25 MB |                   3 MB |        4 MB |       10 MB |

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

| Library                      |        Raw |       Gzip |
| ---------------------------- | ---------: | ---------: |
| **@lukeed/image**            | **975 kB** | **352 kB** |
| **@lukeed/image/jpeg**       | **219 kB** |  **64 kB** |
| **@lukeed/image/png**        | **356 kB** | **143 kB** |
| **@lukeed/image/webp**       | **335 kB** | **118 kB** |
| **@lukeed/image/resize**     |  **34 kB** |  **15 kB** |
| @jsquash/* (all)             |    1117 kB |     391 kB |
| @jsquash/* (JPEG and resize) |     453 kB |     136 kB |
| @cf-wasm/photon              |    1596 kB |     618 kB |
