declare module "upng-js" {
  export function decode(data: ArrayBuffer): { width: number; height: number };
  export function toRGBA8(image: ReturnType<typeof decode>): ArrayBuffer[];
  export function encode(
    frames: ArrayBuffer[],
    width: number,
    height: number,
    colors: number,
  ): ArrayBuffer;
}

declare module "pngjs" {
  type Raw = { width: number; height: number; data: Uint8Array };
  export class PNG implements Raw {
    constructor(size: { width: number; height: number });
    width: number;
    height: number;
    data: Uint8Array;
    static sync: { read(data: Uint8Array): Raw; write(image: Raw): Uint8Array };
  }
}
