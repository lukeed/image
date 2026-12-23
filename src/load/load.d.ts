declare module "#image" {
  export default function load():
    WebAssembly.Module | Promise<WebAssembly.Module>;
}
