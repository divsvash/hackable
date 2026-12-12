const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
const staticExport = process.env.STATIC_EXPORT === '1';
export default {
  ...(staticExport ? { output: 'export', trailingSlash: true, images: { unoptimized: true } } : {}),
  ...(base ? { basePath: base } : {})
};
