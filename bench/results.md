# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V45 96-Core Processor, 8 CPUs, linux x64
- Load average: 7.4 at the start, 13.9 at the end
- Node 26.15.1, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **14.3 ms** | **160.7 ms** |           **288.5 ms** | **17.4 ms** |    **17.0 ms** | **40.1 ms** |   **39.8 ms** |
| @jsquash/*        |     23.7 ms |     183.6 ms |               270.1 ms |     67.5 ms |        42.9 ms |     60.3 ms |       64.5 ms |
| @cf-wasm/photon   |     38.1 ms |     269.0 ms |               367.6 ms |     30.5 ms |        21.7 ms |    120.7 ms |      149.0 ms |
| jpeg-js           |    125.1 ms |     910.0 ms |              1565.7 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    113.3 ms |        87.1 ms |           — |             — |
| upng-js           |           — |            — |                      — |     87.5 ms |       108.1 ms |           — |             — |
| pngjs             |           — |            — |                      — |     72.4 ms |        77.3 ms |           — |             — |
| sharp (native)    |     21.3 ms |      84.2 ms |               344.6 ms |     45.9 ms |        21.5 ms |    120.4 ms |       96.0 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **32.5 ms** | **282.7 ms** | **59.7 ms** |    **57.2 ms** |   **34.1 ms** |              **45.7 ms** |
| @jsquash/*            |    509.5 ms |    2347.4 ms |     36.8 ms |        24.5 ms |     1767.0 ms |                 877.7 ms |
| @jsquash/* (baseline) |    416.8 ms |    1510.6 ms |           — |              — |             — |                        — |
| @cf-wasm/photon       |     98.6 ms |     647.3 ms |    110.8 ms |       133.3 ms |       36.6 ms |                  26.8 ms |
| jpeg-js               |    212.2 ms |     824.7 ms |           — |              — |             — |                        — |
| fast-png              |           — |            — |    339.9 ms |       204.1 ms |             — |                        — |
| upng-js               |           — |            — |   1147.3 ms |       347.9 ms |             — |                        — |
| pngjs                 |           — |            — |    245.9 ms |       242.6 ms |             — |                        — |
| sharp (native)        |     35.9 ms |     195.5 ms |    173.2 ms |        27.0 ms |     1846.4 ms |                1143.3 ms |

### Resize and thumbnail

| Library           | resize 16 MP to 1600 | resize 16 MP to 320 |    thumbnail |
| ----------------- | -------------------: | ------------------: | -----------: |
| **@lukeed/image** |         **243.7 ms** |        **206.0 ms** | **134.5 ms** |
| @jsquash/*        |             368.5 ms |            261.4 ms |     434.9 ms |
| @cf-wasm/photon   |             311.8 ms |            231.4 ms |     460.5 ms |
| pica              |             255.9 ms |            177.4 ms |            — |
| sharp (native)    |              91.4 ms |             92.4 ms |      30.0 ms |

## Bun

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **19.9 ms** | **191.0 ms** |           **331.1 ms** | **21.9 ms** |    **16.2 ms** | **49.8 ms** |   **40.8 ms** |
| @jsquash/*        |     28.2 ms |     178.4 ms |               274.2 ms |     66.1 ms |        43.7 ms |     61.6 ms |       59.2 ms |
| @cf-wasm/photon   |     41.4 ms |     270.9 ms |               378.0 ms |     33.9 ms |        26.5 ms |    116.8 ms |      153.1 ms |
| jpeg-js           |    104.3 ms |     655.0 ms |              1050.6 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    180.3 ms |       158.6 ms |           — |             — |
| upng-js           |           — |            — |                      — |     82.6 ms |        79.2 ms |           — |             — |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **39.9 ms** | **366.6 ms** | **68.1 ms** |    **62.1 ms** |   **38.9 ms** |              **67.4 ms** |
| @jsquash/*            |    535.0 ms |    2552.0 ms |     46.4 ms |        28.9 ms |     1854.3 ms |                 925.8 ms |
| @jsquash/* (baseline) |    412.1 ms |    1647.5 ms |           — |              — |             — |                        — |
| @cf-wasm/photon       |    105.9 ms |     624.4 ms |    113.4 ms |       140.3 ms |       37.6 ms |                  24.6 ms |
| jpeg-js               |    139.5 ms |     716.6 ms |           — |              — |             — |                        — |
| fast-png              |           — |            — |    398.6 ms |       318.5 ms |             — |                        — |
| upng-js               |           — |            — |    956.0 ms |       247.5 ms |             — |                        — |

### Resize and thumbnail

| Library           | resize 16 MP to 1600 | resize 16 MP to 320 |    thumbnail |
| ----------------- | -------------------: | ------------------: | -----------: |
| **@lukeed/image** |         **400.3 ms** |        **316.9 ms** | **156.9 ms** |
| @jsquash/*        |             388.5 ms |            278.8 ms |     458.6 ms |
| @cf-wasm/photon   |             341.4 ms |            244.0 ms |     488.5 ms |
| pica              |             324.3 ms |            220.3 ms |            — |

## Chromium

### Decode

| Library           |        jpeg |   jpeg 16 MP | jpeg 16 MP progressive |         png | png screenshot |  webp lossy | webp lossless |
| ----------------- | ----------: | -----------: | ---------------------: | ----------: | -------------: | ----------: | ------------: |
| **@lukeed/image** | **16.9 ms** | **152.4 ms** |           **286.3 ms** | **20.4 ms** |    **17.1 ms** | **47.1 ms** |   **42.7 ms** |
| @jsquash/*        |     32.4 ms |     191.6 ms |               298.0 ms |     66.4 ms |        43.8 ms |     67.0 ms |       68.9 ms |
| @cf-wasm/photon   |     40.2 ms |     275.2 ms |               381.4 ms |     34.6 ms |        27.6 ms |    120.6 ms |      157.6 ms |
| jpeg-js           |    132.9 ms |    1128.2 ms |              1790.6 ms |           — |              — |           — |             — |
| fast-png          |           — |            — |                      — |    143.3 ms |       137.9 ms |           — |             — |
| upng-js           |           — |            — |                      — |    112.1 ms |       101.4 ms |           — |             — |
| Browser (Canvas)  |     35.4 ms |     162.0 ms |               316.0 ms |     65.7 ms |        42.8 ms |     55.7 ms |       92.8 ms |

### Encode

| Library               |        jpeg |   jpeg 16 MP |         png | png screenshot | webp lossless | webp lossless screenshot |
| --------------------- | ----------: | -----------: | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image**     | **32.5 ms** | **292.4 ms** | **65.1 ms** |    **60.3 ms** |   **35.9 ms** |              **46.9 ms** |
| @jsquash/*            |    482.2 ms |    2478.6 ms |     28.1 ms |        18.0 ms |     1391.2 ms |                 609.7 ms |
| @jsquash/* (baseline) |    441.9 ms |    1357.7 ms |           — |              — |             — |                        — |
| @cf-wasm/photon       |    101.4 ms |     645.5 ms |    114.8 ms |       139.5 ms |       40.9 ms |                  26.2 ms |
| jpeg-js               |    181.5 ms |     744.1 ms |           — |              — |             — |                        — |
| fast-png              |           — |            — |    424.7 ms |       226.4 ms |             — |                        — |
| upng-js               |           — |            — |   1218.5 ms |       351.5 ms |             — |                        — |
| Browser (Canvas)      |     34.6 ms |     163.5 ms |    137.3 ms |        31.2 ms |      297.9 ms |                 140.5 ms |

### Resize and thumbnail

| Library           | resize 16 MP to 1600 | resize 16 MP to 320 |    thumbnail |
| ----------------- | -------------------: | ------------------: | -----------: |
| **@lukeed/image** |         **246.2 ms** |        **215.7 ms** | **140.9 ms** |
| @jsquash/*        |             407.1 ms |            289.0 ms |     334.4 ms |
| @cf-wasm/photon   |             317.5 ms |            225.8 ms |     469.0 ms |
| pica              |             253.8 ms |            183.3 ms |            — |
| Browser (Canvas)  |              35.2 ms |             10.1 ms |      97.8 ms |

## Lossless output size

| Library           |         png | png screenshot | webp lossless | webp lossless screenshot |
| ----------------- | ----------: | -------------: | ------------: | -----------------------: |
| **@lukeed/image** | **4400 kB** |     **279 kB** |   **3287 kB** |               **235 kB** |
| @jsquash/*        |     5616 kB |         723 kB |       2984 kB |                   120 kB |
| @cf-wasm/photon   |     5330 kB |         625 kB |       3472 kB |                   478 kB |
| fast-png          |     4937 kB |         301 kB |             — |                        — |
| upng-js           |     4245 kB |         234 kB |             — |                        — |
| Browser (Canvas)  |     5533 kB |         623 kB |       3219 kB |                   737 kB |
| pngjs             |     5060 kB |         480 kB |             — |                        — |
| sharp (native)    |     4895 kB |         279 kB |       2983 kB |                   117 kB |

## JPEG size at the same quality

All six Kodak photos together, at the same mean SSIM.

| Library               |   SSIM 0.9 |  SSIM 0.95 |  SSIM 0.98 |
| --------------------- | ---------: | ---------: | ---------: |
| **@lukeed/image**     | **233 kB** | **418 kB** | **757 kB** |
| @jsquash/*            |     220 kB |     429 kB |     937 kB |
| @jsquash/* (baseline) |     265 kB |     479 kB |    1023 kB |
| @cf-wasm/photon       |     271 kB |     479 kB |     878 kB |
| jpeg-js               |     271 kB |     480 kB |     887 kB |
| sharp (native)        |     219 kB |     410 kB |     745 kB |

## Resize accuracy

PSNR against an exact Lanczos3 in 64-bit floats. Higher is better.

| Library           |       Photo | Photo with alpha |
| ----------------- | ----------: | ---------------: |
| **@lukeed/image** | **78.3 dB** |      **70.3 dB** |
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
| **@lukeed/image**            | **1231 kB** | **400 kB** |
| @jsquash/* (all)             |     1117 kB |     391 kB |
| @jsquash/* (JPEG and resize) |      453 kB |     136 kB |
| @cf-wasm/photon              |     1596 kB |     618 kB |
