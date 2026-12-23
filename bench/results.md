# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V45 96-Core Processor, 8 CPUs, linux x64
- Load average: 3.0 at the start, 2.0 at the end
- Node 26.15.1, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **10.6 ms** | **112.4 ms** | **148.1 ms** | **11.6 ms** | **8.7 ms** | **34.6 ms** | **29.4 ms** |
| @jsquash/* | 17.4 ms | 118.9 ms | 183.6 ms | 43.2 ms | 26.3 ms | 43.4 ms | 44.6 ms |
| @cf-wasm/photon | 25.2 ms | 188.4 ms | 262.9 ms | 20.3 ms | 14.0 ms | 84.9 ms | 117.2 ms |
| jpeg-js | 74.6 ms | 529.6 ms | 939.5 ms | — | — | — | — |
| fast-png | — | — | — | 73.5 ms | 53.6 ms | — | — |
| upng-js | — | — | — | 69.6 ms | 67.7 ms | — | — |
| pngjs | — | — | — | 47.0 ms | 44.0 ms | — | — |
| sharp (native) | 11.7 ms | 60.2 ms | 217.4 ms | 29.7 ms | 12.0 ms | 39.7 ms | 56.4 ms |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **13.7 ms** | **110.5 ms** | **35.5 ms** | **26.8 ms** | **215.7 ms** | **1182.6 ms** | **681.7 ms** | **641.6 ms** |
| @jsquash/* | 364.3 ms | 1559.3 ms | 25.4 ms | 17.5 ms | 219.0 ms | 1210.7 ms | 1146.1 ms | 578.4 ms |
| @jsquash/* (baseline) | 304.3 ms | 1067.1 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 63.3 ms | 411.2 ms | 76.1 ms | 88.1 ms | — | — | 22.0 ms | 16.5 ms |
| jpeg-js | 126.5 ms | 561.9 ms | — | — | — | — | — | — |
| fast-png | — | — | 219.8 ms | 126.9 ms | — | — | — | — |
| upng-js | — | — | 851.7 ms | 217.8 ms | — | — | — | — |
| pngjs | — | — | 180.5 ms | 162.0 ms | — | — | — | — |
| sharp (native) | 19.7 ms | 105.2 ms | 119.8 ms | 17.6 ms | 196.9 ms | 1045.8 ms | 1177.6 ms | 765.8 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **212.1 ms** | **189.2 ms** |
| @jsquash/* | 240.0 ms | 167.1 ms |
| @cf-wasm/photon | 187.7 ms | 159.1 ms |
| pica | 178.9 ms | 135.3 ms |
| sharp (native) | 60.1 ms | 57.1 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **201.5 ms** | **32.5 ms** | **25.0 ms** | **229.0 ms** |
| @jsquash/* | 560.4 ms | 298.8 ms | 406.7 ms | 261.5 ms |
| @cf-wasm/photon | 389.6 ms | 318.0 ms | 82.9 ms | — |
| sharp (native) | 37.5 ms | 22.5 ms | 35.4 ms | 224.6 ms |

## Bun

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **13.7 ms** | **101.7 ms** | **181.6 ms** | **14.8 ms** | **13.3 ms** | **37.1 ms** | **30.6 ms** |
| @jsquash/* | 18.8 ms | 125.5 ms | 186.5 ms | 44.0 ms | 30.4 ms | 45.8 ms | 44.4 ms |
| @cf-wasm/photon | 27.7 ms | 189.2 ms | 264.7 ms | 22.6 ms | 16.9 ms | 88.3 ms | 117.9 ms |
| jpeg-js | 65.8 ms | 439.4 ms | 684.8 ms | — | — | — | — |
| fast-png | — | — | — | 114.5 ms | 96.4 ms | — | — |
| upng-js | — | — | — | 61.5 ms | 59.2 ms | — | — |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **20.6 ms** | **165.1 ms** | **37.5 ms** | **28.8 ms** | **233.4 ms** | **1323.8 ms** | **715.3 ms** | **674.0 ms** |
| @jsquash/* | 360.7 ms | 1657.7 ms | 28.5 ms | 17.3 ms | 282.7 ms | 1613.8 ms | 1266.9 ms | 675.8 ms |
| @jsquash/* (baseline) | 309.9 ms | 1087.3 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 67.3 ms | 447.9 ms | 81.0 ms | 93.2 ms | — | — | 22.6 ms | 14.5 ms |
| jpeg-js | 100.9 ms | 523.3 ms | — | — | — | — | — | — |
| fast-png | — | — | 233.8 ms | 189.6 ms | — | — | — | — |
| upng-js | — | — | 713.0 ms | 164.4 ms | — | — | — | — |
| Bun.Image (native) | 7.7 ms | 51.0 ms | 31.4 ms | 20.1 ms | 47.5 ms | 252.0 ms | 304.6 ms | 104.7 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **213.7 ms** | **193.0 ms** |
| @jsquash/* | 253.9 ms | 183.0 ms |
| @cf-wasm/photon | 208.5 ms | 172.2 ms |
| pica | 239.4 ms | 152.7 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **207.6 ms** | **34.4 ms** | **31.9 ms** | **246.0 ms** |
| @jsquash/* | 586.5 ms | 321.3 ms | 404.4 ms | 336.3 ms |
| @cf-wasm/photon | 412.9 ms | 330.1 ms | 88.1 ms | — |
| Bun.Image (native) | 17.0 ms | 8.3 ms | 9.4 ms | 50.4 ms |

## Chromium

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **12.3 ms** | **107.7 ms** | **149.2 ms** | **14.6 ms** | **12.7 ms** | **35.4 ms** | **32.9 ms** |
| @jsquash/* | 20.5 ms | 131.6 ms | 196.2 ms | 44.7 ms | 29.2 ms | 48.2 ms | 49.4 ms |
| @cf-wasm/photon | 27.9 ms | 188.7 ms | 258.4 ms | 23.4 ms | 17.9 ms | 88.7 ms | 121.9 ms |
| jpeg-js | 83.4 ms | 727.4 ms | 1198.7 ms | — | — | — | — |
| fast-png | — | — | — | 95.0 ms | 81.9 ms | — | — |
| upng-js | — | — | — | 80.4 ms | 65.1 ms | — | — |
| Browser (Canvas) | 20.9 ms | 111.4 ms | 219.8 ms | 39.9 ms | 29.6 ms | 35.8 ms | 59.7 ms |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **14.0 ms** | **109.9 ms** | **35.5 ms** | **27.2 ms** | **215.7 ms** | **1184.9 ms** | **684.0 ms** | **647.9 ms** |
| @jsquash/* | 363.1 ms | 1583.1 ms | 26.9 ms | 17.5 ms | 222.7 ms | 1187.2 ms | 1155.4 ms | 589.0 ms |
| @jsquash/* (baseline) | 306.7 ms | 1071.1 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 62.1 ms | 402.9 ms | 78.9 ms | 90.1 ms | — | — | 23.2 ms | 16.5 ms |
| jpeg-js | 113.4 ms | 527.7 ms | — | — | — | — | — | — |
| fast-png | — | — | 262.8 ms | 142.3 ms | — | — | — | — |
| upng-js | — | — | 879.9 ms | 239.4 ms | — | — | — | — |
| Browser (Canvas) | 19.5 ms | 115.9 ms | 88.1 ms | 24.1 ms | 201.0 ms | 1014.6 ms | 179.8 ms | 95.3 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **212.7 ms** | **189.0 ms** |
| @jsquash/* | 258.5 ms | 176.5 ms |
| @cf-wasm/photon | 189.4 ms | 158.7 ms |
| pica | 182.0 ms | 127.6 ms |
| Browser (Canvas) | 23.7 ms | 6.8 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **201.3 ms** | **32.6 ms** | **25.1 ms** | **226.4 ms** |
| @jsquash/* | 589.4 ms | 319.9 ms | 408.5 ms | 266.2 ms |
| @cf-wasm/photon | 387.6 ms | 319.3 ms | 81.3 ms | — |
| Browser (Canvas) | 93.0 ms | 71.4 ms | 55.3 ms | 234.6 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **18 MB** | **140 MB** | **145 MB** | **20 MB** | **42 MB** | **18 MB** | **21 MB** |
| @jsquash/* | 14 MB | 138 MB | 239 MB | 18 MB | 52 MB | 16 MB | 18 MB |
| @cf-wasm/photon | 29 MB | 255 MB | 329 MB | 19 MB | 69 MB | 27 MB | 24 MB |
| jpeg-js | 39 MB | 442 MB | 689 MB | — | — | — | — |
| fast-png | — | — | — | 42 MB | 76 MB | — | — |
| upng-js | — | — | — | 30 MB | 47 MB | — | — |
| pngjs | — | — | — | 34 MB | 64 MB | — | — |
| sharp (native) | 11 MB | 75 MB | 172 MB | 10 MB | 22 MB | 19 MB | 21 MB |

### Node: encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **8 MB** | **90 MB** | **15 MB** | **43 MB** | **8 MB** | **105 MB** | **13 MB** | **58 MB** |
| @jsquash/* | 16 MB | 276 MB | 12 MB | 26 MB | 23 MB | 179 MB | 61 MB | 126 MB |
| @jsquash/* (baseline) | 16 MB | 268 MB | — | — | — | — | — | — |
| @cf-wasm/photon | 5 MB | 75 MB | 12 MB | 22 MB | — | — | 24 MB | 66 MB |
| jpeg-js | 149 MB | 112 MB | — | — | — | — | — | — |
| fast-png | — | — | 18 MB | 40 MB | — | — | — | — |
| upng-js | — | — | 17 MB | 35 MB | — | — | — | — |
| pngjs | — | — | 15 MB | 18 MB | — | — | — | — |
| sharp (native) | 13 MB | 103 MB | 9 MB | 5 MB | 16 MB | 113 MB | 67 MB | 114 MB |

### Node: resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **151 MB** | **135 MB** |
| @jsquash/* | 452 MB | 345 MB |
| @cf-wasm/photon | 165 MB | 88 MB |
| pica | 118 MB | 76 MB |
| sharp (native) | 29 MB | 9 MB |

### Node: file to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **17 MB** | **14 MB** | **14 MB** | **13 MB** |
| @jsquash/* | 620 MB | 484 MB | 30 MB | 27 MB |
| @cf-wasm/photon | 208 MB | 131 MB | 13 MB | — |
| sharp (native) | 22 MB | 3 MB | 15 MB | 13 MB |

### Bun: decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **17 MB** | **141 MB** | **141 MB** | **24 MB** | **43 MB** | **28 MB** | **29 MB** |
| @jsquash/* | 17 MB | 140 MB | 241 MB | 25 MB | 57 MB | 23 MB | 22 MB |
| @cf-wasm/photon | 32 MB | 261 MB | 318 MB | 25 MB | 72 MB | 35 MB | 24 MB |
| jpeg-js | 51 MB | 282 MB | 442 MB | — | — | — | — |
| fast-png | — | — | — | 65 MB | 81 MB | — | — |
| upng-js | — | — | — | 53 MB | 57 MB | — | — |

### Bun: encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **14 MB** | **89 MB** | **25 MB** | **41 MB** | **17 MB** | **110 MB** | **16 MB** | **59 MB** |
| @jsquash/* | 16 MB | 276 MB | 25 MB | 33 MB | 35 MB | 181 MB | 54 MB | 125 MB |
| @jsquash/* (baseline) | 26 MB | 280 MB | — | — | — | — | — | — |
| @cf-wasm/photon | 8 MB | 76 MB | 17 MB | 25 MB | — | — | 36 MB | 77 MB |
| jpeg-js | 52 MB | 38 MB | — | — | — | — | — | — |
| fast-png | — | — | 76 MB | 51 MB | — | — | — | — |
| upng-js | — | — | 55 MB | 39 MB | — | — | — | — |
| Bun.Image (native) | 15 MB | 135 MB | 25 MB | 37 MB | 20 MB | 173 MB | 29 MB | 85 MB |

### Bun: resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **150 MB** | **139 MB** |
| @jsquash/* | 452 MB | 348 MB |
| @cf-wasm/photon | 167 MB | 86 MB |
| pica | 118 MB | 77 MB |

### Bun: file to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **23 MB** | **16 MB** | **23 MB** | **18 MB** |
| @jsquash/* | 623 MB | 490 MB | 32 MB | 44 MB |
| @cf-wasm/photon | 214 MB | 153 MB | 15 MB | — |
| Bun.Image (native) | 25 MB | 3 MB | 4 MB | 10 MB |

## Lossless output size

| Library | png | png screenshot | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **4400 kB** | **279 kB** | **3003 kB** | **77 kB** |
| @jsquash/* | 5616 kB | 723 kB | 2984 kB | 120 kB |
| @cf-wasm/photon | 5330 kB | 625 kB | 3472 kB | 478 kB |
| fast-png | 4937 kB | 301 kB | — | — |
| upng-js | 4245 kB | 234 kB | — | — |
| Browser (Canvas) | 5533 kB | 623 kB | 3219 kB | 737 kB |
| pngjs | 5060 kB | 480 kB | — | — |
| sharp (native) | 4895 kB | 279 kB | 2983 kB | 117 kB |
| Bun.Image (native) | 4536 kB | 286 kB | 2983 kB | 121 kB |

## Lossy size at the same quality

All six Kodak photos together, at the same mean SSIM.

### JPEG

| Library | SSIM 0.9 | SSIM 0.95 | SSIM 0.98 |
| --- | ---: | ---: | ---: |
| **@lukeed/image** | **219 kB** | **411 kB** | **745 kB** |
| @jsquash/* | 220 kB | 429 kB | 937 kB |
| @jsquash/* (baseline) | 265 kB | 479 kB | 1023 kB |
| @cf-wasm/photon | 271 kB | 479 kB | 878 kB |
| jpeg-js | 271 kB | 480 kB | 887 kB |
| sharp (native) | 219 kB | 410 kB | 745 kB |
| Bun.Image (native) | 233 kB | 418 kB | 757 kB |

### WebP

| Library | SSIM 0.9 | SSIM 0.95 | SSIM 0.98 |
| --- | ---: | ---: | ---: |
| **@lukeed/image** | **179 kB** | **309 kB** | **554 kB** |
| @jsquash/* | 181 kB | 309 kB | 551 kB |
| sharp (native) | 181 kB | 309 kB | 551 kB |
| Bun.Image (native) | 181 kB | 309 kB | 551 kB |

## Resize accuracy

PSNR against an exact Lanczos3 in 64-bit floats. Higher is better.

| Library | Photo | Photo with alpha |
| --- | ---: | ---: |
| **@lukeed/image** | **57.8 dB** | **57.4 dB** |
| @jsquash/* | 52.4 dB | 53.2 dB |
| @cf-wasm/photon | 87.6 dB | 65.6 dB |
| pica | 67.4 dB | 66.3 dB |
| sharp (native) | 53.5 dB | 52.7 dB |

## Decode accuracy

The lowest PSNR against sharp, which uses libjpeg-turbo and libwebp.

| Library | JPEG | PNG | WebP lossy |
| --- | ---: | ---: | ---: |
| **@lukeed/image** | **identical** | **identical** | **identical** |
| @jsquash/* | identical | identical | identical |
| @cf-wasm/photon | 58.6 dB | identical | 44.1 dB |
| jpeg-js | 44.3 dB | — | — |
| fast-png | — | identical | — |
| upng-js | — | identical | — |
| pngjs | — | identical | — |

## Wasm size

| Library | Raw | Gzip |
| --- | ---: | ---: |
| **@lukeed/image** | **1123 kB** | **394 kB** |
| **@lukeed/image/jpeg** | **226 kB** | **65 kB** |
| **@lukeed/image/png** | **372 kB** | **151 kB** |
| **@lukeed/image/webp** | **380 kB** | **128 kB** |
| **@lukeed/image/resize** | **121 kB** | **38 kB** |
| @jsquash/* (all) | 1117 kB | 391 kB |
| @jsquash/* (JPEG and resize) | 453 kB | 136 kB |
| @cf-wasm/photon | 1596 kB | 618 kB |
