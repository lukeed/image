/** Node 22 and older cannot parse `import source`. */
export default async () => {
  let { default: load } = await import("./NAME.source.js").catch(
    () => import("./NAME.file.js"),
  );
  return load();
};
