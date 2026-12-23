/** Node 22 and older cannot parse `import source`. */
export default async () => {
  let { default: load } = await import("./image.source.js").catch(
    () => import("./image.file.js"),
  );
  return load();
};
