/**
 * Cloudflare Pages Function: /api/*
 * Enables live multi-PC access + GitHub auto-sync + per-browser login gate
 * (Username: abacarriers, Password: 1337).
 */

const DEFAULT_REPO = 'FleetOps1/Fleet-Instructions';
const DEFAULT_BRANCH = 'main';
const SESSION_COOKIE_NAME = 'fleetops_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days per browser/computer

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

async function timingSafeVerify(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) {
    return false;
  }
  const enc = new TextEncoder();
  const [aHash, bHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(provided)),
    crypto.subtle.digest('SHA-256', enc.encode(expected))
  ]);
  const aBytes = new Uint8Array(aHash);
  const bBytes = new Uint8Array(bHash);
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function getCookieValue(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

async function signValue(payload, secret) {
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
  return `${payload}.${sigHex}`;
}

async function createSessionCookie(username, secret, request) {
  const exp = Date.now() + SESSION_MAX_AGE * 1000;
  const nonce = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  const payload = `${username}:${exp}:${nonce}`;
  const token = await signValue(payload, secret);
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secureFlag}`;
}

async function verifySessionCookie(request, expectedUser, secret) {
  const rawToken = getCookieValue(request, SESSION_COOKIE_NAME);
  if (!rawToken) return false;
  const lastDot = rawToken.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload = rawToken.slice(0, lastDot);
  const expectedToken = await signValue(payload, secret);
  const sigValid = await timingSafeVerify(rawToken, expectedToken);
  if (!sigValid) return false;

  const [user, expStr] = payload.split(':');
  if (user !== expectedUser) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  return true;
}

async function isAuthorized(request, expectedUser, expectedPwd) {
  const sessionSecret = `${expectedUser}:${expectedPwd}:fleetops-session-v1`;
  if (await verifySessionCookie(request, expectedUser, sessionSecret)) {
    return true;
  }
  const headerPwd = request.headers.get('X-Sync-Password') || '';
  if (headerPwd && (await timingSafeVerify(headerPwd, expectedPwd))) {
    return true;
  }
  return false;
}

function ghHeaders(token, accept = 'application/vnd.github+json') {
  const headers = {
    'Accept': accept,
    'User-Agent': 'Freightliner-FleetOps-Worker/1.0'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function ghRequest(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...ghHeaders(token, options.accept),
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status}: ${errText.slice(0, 300)}`);
  }
  return res.json();
}

async function commitFilesToGitHub(repo, branch, token, message, files) {
  const baseUrl = `https://api.github.com/repos/${repo}`;

  // 1. Get current branch head ref
  const refData = await ghRequest(`${baseUrl}/git/ref/heads/${encodeURIComponent(branch)}`, token);
  const headSha = refData.object.sha;

  // 2. Get base tree SHA from head commit
  const commitData = await ghRequest(`${baseUrl}/git/commits/${headSha}`, token);
  const baseTreeSha = commitData.tree.sha;

  // 3. Create blobs for each file
  const treeItems = await Promise.all(
    files.map(async (f) => {
      const blob = await ghRequest(`${baseUrl}/git/blobs`, token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: f.content,
          encoding: f.encoding || 'utf-8'
        })
      });
      return {
        path: f.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha
      };
    })
  );

  // 4. Create new tree
  const newTree = await ghRequest(`${baseUrl}/git/trees`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeItems
    })
  });

  // 5. Create new commit
  const newCommit = await ghRequest(`${baseUrl}/git/commits`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [headSha],
      author: {
        name: 'Freightliner FleetOps',
        email: 'fleetops@users.noreply.github.com',
        date: new Date().toISOString()
      }
    })
  });

  // 6. Advance branch ref
  await ghRequest(`${baseUrl}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: newCommit.sha, force: false })
  });

  return newCommit.sha;
}

function getSafeUploadName(rawFileName, dataUrl) {
  const nameStr = String(rawFileName || '');
  const dotIdx = nameStr.lastIndexOf('.');
  let ext = dotIdx !== -1 ? nameStr.substring(dotIdx).toLowerCase() : '';
  if (!ext || ext.length > 10) {
    if (/^data:image\/jpeg/i.test(dataUrl)) ext = '.jpg';
    else if (/^data:image\/png/i.test(dataUrl)) ext = '.png';
    else if (/^data:image\/webp/i.test(dataUrl)) ext = '.webp';
    else if (/^data:image\/gif/i.test(dataUrl)) ext = '.gif';
    else if (/^data:image\/svg/i.test(dataUrl)) ext = '.svg';
    else if (/^data:application\/pdf/i.test(dataUrl)) ext = '.pdf';
    else ext = '.png';
  }
  const baseOnly = (dotIdx !== -1 ? nameStr.substring(0, dotIdx) : nameStr)
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 48) || 'pasted_photo';

  const prefix = /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(ext)
    ? 'img_'
    : ext === '.pdf'
    ? 'pdf_'
    : 'file_';

  const randHex = crypto.randomUUID().replace(/-/g, '').slice(0, 8);
  return `${prefix}${randHex}_${baseOnly}${ext}`;
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const route = Array.isArray(params.path) ? params.path.join('/') : (params.path || '');
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  const branch = env.GITHUB_BRANCH || DEFAULT_BRANCH;
  const expectedUser = env.AUTH_USERNAME || 'abacarriers';
  const expectedPwd = env.SYNC_PASSWORD || '1337';
  const sessionSecret = `${expectedUser}:${expectedPwd}:fleetops-session-v1`;

  // 1. GET /api/status
  if (route === 'status' && method === 'GET') {
    const authenticated = await verifySessionCookie(request, expectedUser, sessionSecret);
    return jsonResponse({
      status: 'ok',
      mode: 'cloudflare',
      loginRequired: true,
      authenticated,
      passwordRequired: true,
      gitConfigured: Boolean(env.GITHUB_TOKEN)
    });
  }

  // 2. POST /api/login
  if (route === 'login' && method === 'POST') {
    let username = '';
    let password = '';
    try {
      const body = await request.json();
      username = String(body?.username || '').trim();
      password = String(body?.password || '').trim();
    } catch {}

    const [userOk, pwdOk] = await Promise.all([
      timingSafeVerify(username.toLowerCase(), expectedUser.toLowerCase()),
      timingSafeVerify(password, expectedPwd)
    ]);

    if (!userOk || !pwdOk) {
      return jsonResponse(
        { success: false, error: 'INVALID_CREDENTIALS', message: 'Invalid login or password.' },
        401
      );
    }

    const cookie = await createSessionCookie(expectedUser, sessionSecret, request);
    return jsonResponse(
      { success: true, authenticated: true },
      200,
      { 'Set-Cookie': cookie }
    );
  }

  // 3. POST /api/logout
  if (route === 'logout' && method === 'POST') {
    const isHttps = new URL(request.url).protocol === 'https:';
    const secureFlag = isHttps ? '; Secure' : '';
    return jsonResponse(
      { success: true, authenticated: false },
      200,
      { 'Set-Cookie': `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}` }
    );
  }

  // 4. POST /api/verify-password
  if (route === 'verify-password' && method === 'POST') {
    let pwdToCheck = request.headers.get('X-Sync-Password') || '';
    if (!pwdToCheck) {
      try {
        const body = await request.json();
        pwdToCheck = body?.password || '';
      } catch {}
    }
    const ok = await timingSafeVerify(pwdToCheck, expectedPwd);
    if (!ok) {
      return jsonResponse({ success: false, error: 'INVALID_PASSWORD', message: 'Incorrect password.' }, 401);
    }
    return jsonResponse({ success: true });
  }

  // Require valid browser session (or sync password header) for all data/write endpoints
  const authorized = await isAuthorized(request, expectedUser, expectedPwd);
  if (!authorized) {
    return jsonResponse(
      { success: false, error: 'UNAUTHORIZED', message: 'Please log in to access FleetOps.' },
      401
    );
  }

  // 5. GET /api/database (always fetch fresh from GitHub so all PCs stay in sync)
  if (route === 'database' && method === 'GET') {
    try {
      const ghUrl = `https://api.github.com/repos/${repo}/contents/data/fleet_database.json?ref=${encodeURIComponent(branch)}`;
      const ghRes = await fetch(ghUrl, {
        headers: ghHeaders(env.GITHUB_TOKEN, 'application/vnd.github.raw+json'),
        cf: { cacheTtl: 0 }
      });
      if (ghRes.ok) {
        const text = await ghRes.text();
        return new Response(text, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
          }
        });
      }
    } catch (err) {
      console.error('GitHub database fetch fallback:', err.message);
    }

    return env.ASSETS.fetch(new Request(new URL('/data/fleet_database.json', request.url)));
  }

  // 6. POST /api/git-pull (Cloud mode always reads live from GitHub)
  if (route === 'git-pull' && method === 'POST') {
    return jsonResponse({ success: true, message: 'Synced with latest GitHub data.' });
  }

  // Ensure GitHub token is configured for Git write operations
  if (!env.GITHUB_TOKEN) {
    return jsonResponse(
      {
        success: false,
        error: 'MISSING_GITHUB_TOKEN',
        message: 'GITHUB_TOKEN is not configured in Cloudflare Pages environment variables yet.'
      },
      503
    );
  }

  // 7. POST /api/database -> Commit fleet_database.json & seed_data.js atomically to GitHub
  if (route === 'database' && method === 'POST') {
    try {
      const bodyText = await request.text();
      JSON.parse(bodyText);

      const customNote = (request.headers.get('X-Commit-Message') || '').trim();
      const seedContent = `// Seed Database for Offline / Standalone Fallback\r\nconst INITIAL_DATABASE = ${bodyText};\r\n`;
      const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const commitMessage = customNote ? `FleetOps: ${customNote}` : `FleetOps web update: ${timestamp} UTC`;
      const commitSha = await commitFilesToGitHub(
        repo,
        branch,
        env.GITHUB_TOKEN,
        commitMessage,
        [
          { path: 'data/fleet_database.json', content: bodyText, encoding: 'utf-8' },
          { path: 'js/seed_data.js', content: seedContent, encoding: 'utf-8' }
        ]
      );

      return jsonResponse({
        success: true,
        message: 'Saved & pushed to GitHub!',
        commit: commitSha
      });
    } catch (err) {
      console.error('Database GitHub commit error:', err);
      return jsonResponse({ success: false, message: err.message || 'Failed to push database to GitHub' }, 500);
    }
  }

  // 8. POST /api/upload -> Upload image/file directly to uploads/ in GitHub
  if (route === 'upload' && method === 'POST') {
    try {
      const { fileName, base64 } = await request.json();
      if (!base64) {
        return jsonResponse({ success: false, message: 'Missing file data' }, 400);
      }
      const safeName = getSafeUploadName(fileName, base64);
      const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;

      await ghRequest(
        `https://api.github.com/repos/${repo}/contents/uploads/${encodeURIComponent(safeName)}`,
        env.GITHUB_TOKEN,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `FleetOps upload: ${safeName}`,
            content: cleanBase64,
            branch
          })
        }
      );

      return jsonResponse({
        success: true,
        url: `uploads/${safeName}`,
        fileName: safeName
      });
    } catch (err) {
      console.error('Upload GitHub commit error:', err);
      return jsonResponse({ success: false, message: err.message || 'Failed to upload file to GitHub' }, 500);
    }
  }

  // 9. POST /api/git-push
  if (route === 'git-push' && method === 'POST') {
    return jsonResponse({
      success: true,
      message: 'All changes and photos are synced to GitHub!'
    });
  }

  return jsonResponse({ error: 'Not found' }, 404);
}
