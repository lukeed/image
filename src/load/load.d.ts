declare module "#image" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}

declare module "#jpeg" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}

declare module "#png" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}

declare module "#webp" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}

declare module "#resize" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}
