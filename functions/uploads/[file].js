/**
 * Cloudflare Pages Function: /uploads/:file
 * Serves static uploads from Pages CDN, with live GitHub fallback for newly uploaded files
 * before the next Pages deployment completes.
 */

const DEFAULT_REPO = 'FleetOps1/Fleet-Instructions';
const DEFAULT_BRANCH = 'main';
const SESSION_COOKIE_NAME = 'fleetops_session';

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

function getCookieValue(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

async function verifySessionCookie(request, expectedUser, secret) {
  const rawToken = getCookieValue(request, SESSION_COOKIE_NAME);
  if (!rawToken) return false;
  const lastDot = rawToken.lastIndexOf('.');
  if (lastDot === -1) return false;
  const payload = rawToken.slice(0, lastDot);
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  if (rawToken !== `${payload}.${sigHex}`) return false;
  const [user, expStr] = payload.split(':');
  return user === expectedUser && Number.isFinite(Number(expStr)) && Date.now() <= Number(expStr);
}

export async function onRequestGet(context) {
  const { request, env, params } = context;

  const expectedUser = env.AUTH_USERNAME || 'abacarriers';
  const expectedPwd = env.SYNC_PASSWORD || '1337';
  const sessionSecret = `${expectedUser}:${expectedPwd}:fleetops-session-v1`;
  const ok = await verifySessionCookie(request, expectedUser, sessionSecret);
  if (!ok) {
    return new Response('Unauthorized', { status: 401 });
  }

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
