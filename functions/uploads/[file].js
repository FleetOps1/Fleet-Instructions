/**
 * Cloudflare Pages Function: /uploads/:file
 * Serves static uploads from Pages CDN, with live GitHub fallback for newly uploaded files
 * before the next Pages deployment completes.
 */

const DEFAULT_REPO = 'FleetOps1/Fleet-Instructions';
const DEFAULT_BRANCH = 'main';

const MIME_MAP = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  zip: 'application/zip'
};

export async function onRequestGet(context) {
  const { request, env, params } = context;

  // 1. Try deployed static asset first (fastest)
  try {
    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes && assetRes.ok) {
      return assetRes;
    }
  } catch {}

  // 2. Fallback to GitHub main branch for freshly uploaded files
  const fileName = params.file;
  if (!fileName) {
    return new Response('Not Found', { status: 404 });
  }

  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  const branch = env.GITHUB_BRANCH || DEFAULT_BRANCH;
  const headers = {
    'Accept': 'application/vnd.github.raw+json',
    'User-Agent': 'Freightliner-FleetOps-Worker/1.0'
  };
  if (env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${env.GITHUB_TOKEN}`;
  }

  const ghRes = await fetch(
    `https://api.github.com/repos/${repo}/contents/uploads/${encodeURIComponent(fileName)}?ref=${encodeURIComponent(branch)}`,
    { headers, cf: { cacheTtl: 0 } }
  );

  if (!ghRes.ok) {
    return new Response('File Not Found', { status: 404 });
  }

  const ext = String(fileName).split('.').pop().toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';

  return new Response(ghRes.body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=300'
    }
  });
}
