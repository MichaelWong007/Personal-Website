import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { APIRoute } from 'astro';

// PDF.js requests its image decoders by their original filenames.
export function getStaticPaths() {
  return ['openjpeg.wasm', 'openjpeg_nowasm_fallback.js', 'qcms_bg.wasm', 'jbig2.wasm', 'CGATS001Compat-v2-micro.icc']
    .map(asset => ({ params: { asset } }));
}

export const GET: APIRoute = async ({ params }) => {
  const require = createRequire(import.meta.url);
  const icc = params.asset!.endsWith('.icc');
  const file = require.resolve('pdfjs-dist/' + (icc ? 'iccs/' : 'wasm/') + params.asset);
  return new Response(new Uint8Array(await readFile(file)), {
    headers: { 'Content-Type': icc ? 'application/vnd.iccprofile' : file.endsWith('.wasm') ? 'application/wasm' : 'text/javascript' },
  });
};
