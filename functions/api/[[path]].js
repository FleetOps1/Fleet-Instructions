/**
 * Cloudflare Pages Function: /api/*
 * Enables live multi-PC access + GitHub auto-sync protected by SYNC_PASSWORD (1337).
 */

const DEFAULT_REPO = 'FleetOps1/Fleet-Instructions';
const DEFAULT_BRANCH = 'main';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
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
  const expectedPwd = env.SYNC_PASSWORD || '1337';

  // 1. GET /api/status
  if (route === 'status' && method === 'GET') {
    return jsonResponse({
      status: 'ok',
      mode: 'cloudflare',
      passwordRequired: true,
      gitConfigured: Boolean(env.GITHUB_TOKEN)
    });
  }

  // 2. GET /api/database (always fetch fresh from GitHub so all PCs stay in sync)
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

    // Fallback to static deployed asset
    return env.ASSETS.fetch(new Request(new URL('/data/fleet_database.json', request.url)));
  }

  // Require password for all write / push endpoints
  const providedPwd = request.headers.get('X-Sync-Password') || '';

  // 3. POST /api/verify-password
  if (route === 'verify-password' && method === 'POST') {
    let pwdToCheck = providedPwd;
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

  if (method === 'POST') {
    const ok = await timingSafeVerify(providedPwd, expectedPwd);
    if (!ok) {
      return jsonResponse(
        { success: false, error: 'INVALID_PASSWORD', message: 'Incorrect password. Enter 1337 to push changes to GitHub.' },
        401
      );
    }
  }

  // 4. POST /api/git-pull (Cloud mode always reads live from GitHub)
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

  // 5. POST /api/database -> Commit fleet_database.json & seed_data.js atomically to GitHub
  if (route === 'database' && method === 'POST') {
    try {
      const bodyText = await request.text();
      // Validate JSON before committing
      JSON.parse(bodyText);

      const seedContent = `// Seed Database for Offline / Standalone Fallback\r\nconst INITIAL_DATABASE = ${bodyText};\r\n`;
      const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const commitSha = await commitFilesToGitHub(
        repo,
        branch,
        env.GITHUB_TOKEN,
        `FleetOps web update: ${timestamp} UTC`,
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

  // 6. POST /api/upload -> Upload image/file directly to uploads/ in GitHub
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

  // 7. POST /api/git-push
  if (route === 'git-push' && method === 'POST') {
    return jsonResponse({
      success: true,
      message: 'All changes and photos are synced to GitHub!'
    });
  }

  return jsonResponse({ error: 'Not found' }, 404);
}
