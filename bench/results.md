# Results

Made by `bun run all`. Don't edit this file. The [readme](readme.md) explains the tasks.

- AMD EPYC 9V45 96-Core Processor, 8 CPUs, linux x64
- Load average: 1.0 at the start, 1.4 at the end
- Node 26.15.1, Bun 1.5.0, Chromium 153.0.8010.12

Times are medians, and lower is better.

## Node

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **10.7 ms** | **105.8 ms** | **150.6 ms** | **11.7 ms** | **9.0 ms** | **34.4 ms** | **29.3 ms** |
| @jsquash/* | 18.4 ms | 120.7 ms | 188.2 ms | 42.9 ms | 26.3 ms | 43.8 ms | 44.6 ms |
| @cf-wasm/photon | 25.0 ms | 186.5 ms | 260.1 ms | 20.7 ms | 14.0 ms | 86.8 ms | 116.4 ms |
| jpeg-js | 73.7 ms | 517.3 ms | 953.4 ms | — | — | — | — |
| fast-png | — | — | — | 87.9 ms | 52.5 ms | — | — |
| upng-js | — | — | — | 69.1 ms | 76.6 ms | — | — |
| pngjs | — | — | — | 47.6 ms | 44.3 ms | — | — |
| sharp (native) | 11.4 ms | 60.8 ms | 225.8 ms | 29.7 ms | 12.0 ms | 40.4 ms | 56.3 ms |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **18.3 ms** | **160.8 ms** | **40.0 ms** | **35.8 ms** | **216.5 ms** | **1182.4 ms** | **684.2 ms** | **641.1 ms** |
| @jsquash/* | 362.8 ms | 1576.6 ms | 25.4 ms | 17.3 ms | 220.2 ms | 1212.6 ms | 1151.7 ms | 580.0 ms |
| @jsquash/* (baseline) | 303.8 ms | 1066.8 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 63.5 ms | 411.5 ms | 77.8 ms | 89.1 ms | — | — | 22.3 ms | 16.7 ms |
| jpeg-js | 126.3 ms | 558.9 ms | — | — | — | — | — | — |
| fast-png | — | — | 222.4 ms | 126.8 ms | — | — | — | — |
| upng-js | — | — | 847.4 ms | 223.3 ms | — | — | — | — |
| pngjs | — | — | 181.2 ms | 154.9 ms | — | — | — | — |
| sharp (native) | 19.7 ms | 108.1 ms | 120.5 ms | 18.1 ms | 198.9 ms | 1034.2 ms | 1189.4 ms | 764.5 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **211.6 ms** | **188.7 ms** |
| @jsquash/* | 240.0 ms | 165.1 ms |
| @cf-wasm/photon | 189.9 ms | 158.6 ms |
| pica | 178.7 ms | 134.9 ms |
| sharp (native) | 60.1 ms | 58.0 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **200.2 ms** | **32.4 ms** | **25.4 ms** | **227.6 ms** |
| @jsquash/* | 567.6 ms | 298.4 ms | 408.2 ms | 263.4 ms |
| @cf-wasm/photon | 392.6 ms | 316.5 ms | 83.5 ms | — |
| sharp (native) | 36.6 ms | 22.5 ms | 35.2 ms | 224.6 ms |

## Bun

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **13.7 ms** | **101.8 ms** | **178.9 ms** | **14.7 ms** | **13.1 ms** | **38.1 ms** | **30.6 ms** |
| @jsquash/* | 18.9 ms | 124.6 ms | 187.0 ms | 44.9 ms | 31.1 ms | 45.3 ms | 44.9 ms |
| @cf-wasm/photon | 27.3 ms | 187.8 ms | 260.8 ms | 22.4 ms | 17.0 ms | 87.2 ms | 118.9 ms |
| jpeg-js | 66.3 ms | 440.6 ms | 682.6 ms | — | — | — | — |
| fast-png | — | — | — | 115.8 ms | 96.4 ms | — | — |
| upng-js | — | — | — | 56.9 ms | 52.8 ms | — | — |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **27.3 ms** | **232.5 ms** | **47.8 ms** | **48.9 ms** | **233.1 ms** | **1318.6 ms** | **722.8 ms** | **668.9 ms** |
| @jsquash/* | 360.9 ms | 1637.9 ms | 28.2 ms | 17.1 ms | 280.7 ms | 1597.3 ms | 1262.3 ms | 682.2 ms |
| @jsquash/* (baseline) | 309.2 ms | 1081.4 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 69.2 ms | 448.2 ms | 80.5 ms | 92.0 ms | — | — | 22.1 ms | 14.6 ms |
| jpeg-js | 105.3 ms | 518.5 ms | — | — | — | — | — | — |
| fast-png | — | — | 238.1 ms | 192.1 ms | — | — | — | — |
| upng-js | — | — | 721.1 ms | 157.2 ms | — | — | — | — |
| Bun.Image (native) | 7.8 ms | 53.1 ms | 31.5 ms | 20.0 ms | 48.2 ms | 253.1 ms | 305.0 ms | 102.6 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **210.5 ms** | **196.8 ms** |
| @jsquash/* | 254.6 ms | 182.8 ms |
| @cf-wasm/photon | 201.3 ms | 168.3 ms |
| pica | 239.6 ms | 153.4 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **204.9 ms** | **33.4 ms** | **31.7 ms** | **247.5 ms** |
| @jsquash/* | 581.9 ms | 319.3 ms | 403.3 ms | 323.3 ms |
| @cf-wasm/photon | 408.9 ms | 329.0 ms | 88.4 ms | — |
| Bun.Image (native) | 17.0 ms | 8.2 ms | 9.4 ms | 50.3 ms |

## Chromium

### Decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **12.1 ms** | **107.4 ms** | **150.3 ms** | **14.7 ms** | **12.5 ms** | **35.2 ms** | **31.8 ms** |
| @jsquash/* | 20.4 ms | 132.3 ms | 197.3 ms | 44.4 ms | 28.6 ms | 48.0 ms | 50.1 ms |
| @cf-wasm/photon | 27.8 ms | 193.2 ms | 262.1 ms | 23.3 ms | 17.9 ms | 89.6 ms | 122.6 ms |
| jpeg-js | 83.2 ms | 727.5 ms | 1200.2 ms | — | — | — | — |
| fast-png | — | — | — | 94.7 ms | 79.7 ms | — | — |
| upng-js | — | — | — | 81.8 ms | 65.2 ms | — | — |
| Browser (Canvas) | 21.2 ms | 108.8 ms | 222.2 ms | 39.9 ms | 30.0 ms | 36.3 ms | 59.9 ms |

### Encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **19.9 ms** | **161.4 ms** | **39.7 ms** | **34.9 ms** | **215.4 ms** | **1175.1 ms** | **688.7 ms** | **642.3 ms** |
| @jsquash/* | 363.9 ms | 1609.0 ms | 26.8 ms | 17.3 ms | 222.5 ms | 1195.0 ms | 1152.9 ms | 583.5 ms |
| @jsquash/* (baseline) | 305.9 ms | 1069.1 ms | — | — | — | — | — | — |
| @cf-wasm/photon | 61.7 ms | 404.3 ms | 79.6 ms | 90.0 ms | — | — | 23.4 ms | 16.7 ms |
| jpeg-js | 114.6 ms | 530.6 ms | — | — | — | — | — | — |
| fast-png | — | — | 262.7 ms | 139.8 ms | — | — | — | — |
| upng-js | — | — | 879.9 ms | 234.3 ms | — | — | — | — |
| Browser (Canvas) | 19.2 ms | 116.6 ms | 88.1 ms | 24.3 ms | 200.8 ms | 1029.8 ms | 180.5 ms | 95.7 ms |

### Resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **209.6 ms** | **188.4 ms** |
| @jsquash/* | 257.4 ms | 176.6 ms |
| @cf-wasm/photon | 187.8 ms | 159.0 ms |
| pica | 182.0 ms | 128.7 ms |
| Browser (Canvas) | 24.0 ms | 7.0 ms |

### File to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **203.2 ms** | **33.2 ms** | **25.7 ms** | **226.5 ms** |
| @jsquash/* | 594.3 ms | 320.0 ms | 410.5 ms | 266.0 ms |
| @cf-wasm/photon | 388.1 ms | 318.9 ms | 82.0 ms | — |
| Browser (Canvas) | 93.8 ms | 72.0 ms | 54.1 ms | 235.1 ms |

## Peak memory

The most that one call adds to the process, on top of its input. Each task runs in a new process.

### Node: decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **15 MB** | **137 MB** | **142 MB** | **21 MB** | **39 MB** | **18 MB** | **20 MB** |
| @jsquash/* | 14 MB | 138 MB | 239 MB | 19 MB | 56 MB | 19 MB | 19 MB |
| @cf-wasm/photon | 27 MB | 254 MB | 329 MB | 22 MB | 68 MB | 27 MB | 19 MB |
| jpeg-js | 39 MB | 427 MB | 687 MB | — | — | — | — |
| fast-png | — | — | — | 32 MB | 80 MB | — | — |
| upng-js | — | — | — | 35 MB | 49 MB | — | — |
| pngjs | — | — | — | 34 MB | 51 MB | — | — |
| sharp (native) | 11 MB | 75 MB | 172 MB | 10 MB | 22 MB | 21 MB | 21 MB |

### Node: encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **13 MB** | **153 MB** | **24 MB** | **69 MB** | **10 MB** | **105 MB** | **17 MB** | **72 MB** |
| @jsquash/* | 17 MB | 280 MB | 12 MB | 26 MB | 21 MB | 185 MB | 48 MB | 123 MB |
| @jsquash/* (baseline) | 21 MB | 269 MB | — | — | — | — | — | — |
| @cf-wasm/photon | 5 MB | 79 MB | 9 MB | 22 MB | — | — | 24 MB | 65 MB |
| jpeg-js | 147 MB | -1 MB | — | — | — | — | — | — |
| fast-png | — | — | 14 MB | 40 MB | — | — | — | — |
| upng-js | — | — | 32 MB | 34 MB | — | — | — | — |
| pngjs | — | — | 15 MB | 18 MB | — | — | — | — |
| sharp (native) | 13 MB | 103 MB | 10 MB | 5 MB | 15 MB | 113 MB | 49 MB | 114 MB |

### Node: resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **150 MB** | **136 MB** |
| @jsquash/* | 395 MB | 347 MB |
| @cf-wasm/photon | 164 MB | 84 MB |
| pica | 54 MB | 76 MB |
| sharp (native) | 22 MB | 8 MB |

### Node: file to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **25 MB** | **15 MB** | **20 MB** | **20 MB** |
| @jsquash/* | 619 MB | 485 MB | 35 MB | 36 MB |
| @cf-wasm/photon | 208 MB | 133 MB | 13 MB | — |
| sharp (native) | 22 MB | 4 MB | 15 MB | 14 MB |

### Bun: decode

| Library | jpeg | jpeg 16 MP | jpeg 16 MP progressive | png | png screenshot | webp lossy | webp lossless |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **16 MB** | **131 MB** | **130 MB** | **20 MB** | **40 MB** | **22 MB** | **29 MB** |
| @jsquash/* | 17 MB | 125 MB | 230 MB | 21 MB | 53 MB | 20 MB | 20 MB |
| @cf-wasm/photon | 28 MB | 244 MB | 303 MB | 22 MB | 70 MB | 36 MB | 16 MB |
| jpeg-js | 43 MB | 263 MB | 426 MB | — | — | — | — |
| fast-png | — | — | — | 54 MB | 74 MB | — | — |
| upng-js | — | — | — | 40 MB | 56 MB | — | — |

### Bun: encode

| Library | jpeg | jpeg 16 MP | png | png screenshot | webp | webp 16 MP | webp lossless | webp lossless screenshot |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **10 MB** | **124 MB** | **19 MB** | **67 MB** | **9 MB** | **97 MB** | **12 MB** | **55 MB** |
| @jsquash/* | 14 MB | 264 MB | 21 MB | 29 MB | 29 MB | 167 MB | 45 MB | 109 MB |
| @jsquash/* (baseline) | 20 MB | 279 MB | — | — | — | — | — | — |
| @cf-wasm/photon | 6 MB | 68 MB | 13 MB | 21 MB | — | — | 34 MB | 70 MB |
| jpeg-js | 43 MB | 25 MB | — | — | — | — | — | — |
| fast-png | — | — | 61 MB | 43 MB | — | — | — | — |
| upng-js | — | — | 40 MB | 34 MB | — | — | — | — |
| Bun.Image (native) | 14 MB | 129 MB | 22 MB | 36 MB | 17 MB | 161 MB | 15 MB | 82 MB |

### Bun: resize

| Library | 16 MP to 1600 | 16 MP to 320 |
| --- | ---: | ---: |
| **@lukeed/image** | **139 MB** | **125 MB** |
| @jsquash/* | 439 MB | 337 MB |
| @cf-wasm/photon | 152 MB | 84 MB |
| pica | 84 MB | 66 MB |

### Bun: file to file

| Library | jpeg 16 MP to jpeg 1600 | jpeg 16 MP to jpeg 320 | png to jpeg | png to webp |
| --- | ---: | ---: | ---: | ---: |
| **@lukeed/image** | **19 MB** | **12 MB** | **23 MB** | **18 MB** |
| @jsquash/* | 607 MB | 471 MB | 25 MB | 36 MB |
| @cf-wasm/photon | 195 MB | 148 MB | 14 MB | — |
| Bun.Image (native) | 24 MB | 3 MB | 3 MB | 8 MB |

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
| **@lukeed/image** | **1130 kB** | **393 kB** |
| **@lukeed/image/jpeg** | **231 kB** | **64 kB** |
| **@lukeed/image/png** | **351 kB** | **140 kB** |
| **@lukeed/image/webp** | **385 kB** | **129 kB** |
| **@lukeed/image/resize** | **119 kB** | **37 kB** |
| @jsquash/* (all) | 1117 kB | 391 kB |
| @jsquash/* (JPEG and resize) | 453 kB | 136 kB |
| @cf-wasm/photon | 1596 kB | 618 kB |
