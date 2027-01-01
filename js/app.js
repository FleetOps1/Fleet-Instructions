/**
 * Freightliner FleetOps Knowledge Base - Core Application
 * Minimal & Clean Edition
 */

const STORAGE_KEY = 'freightliner_fleetops_db_v5';

const AppState = {
  db: {
    categories: [],
    issues: []
  },
  serverMode: false,
  serverType: null,
  selectedCategory: 'all',
  selectedUrgency: 'all',
  searchQuery: '',
  currentIssue: null
};

const SYNC_PWD_STORAGE_KEY = 'fleetops_sync_pwd';
let _syncPwdResolver = null;

function getStoredSyncPassword() {
  try {
    return sessionStorage.getItem(SYNC_PWD_STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
}

function setStoredSyncPassword(pwd) {
  try {
    if (pwd) sessionStorage.setItem(SYNC_PWD_STORAGE_KEY, pwd);
    else sessionStorage.removeItem(SYNC_PWD_STORAGE_KEY);
  } catch (e) {}
}

function getSyncHeaders(extra = {}) {
  const headers = { ...extra };
  if (AppState.serverType === 'cloudflare') {
    const pwd = getStoredSyncPassword();
    if (pwd) headers['X-Sync-Password'] = pwd;
  }
  return headers;
}

function ensureSyncPassword(forcePrompt = false) {
  if (AppState.serverType !== 'cloudflare') return Promise.resolve('');
  const existing = getStoredSyncPassword();
  if (existing && !forcePrompt) return Promise.resolve(existing);

  return new Promise((resolve) => {
    _syncPwdResolver = resolve;
    const modal = document.getElementById('syncPasswordModal');
    const input = document.getElementById('syncPasswordInput');
    const errEl = document.getElementById('syncPasswordError');
    if (!modal || !input) {
      const entered = window.prompt('Enter password to push changes to GitHub:');
      if (entered) setStoredSyncPassword(entered);
      resolve(entered || null);
      return;
    }
    input.disabled = false;
    input.type = 'password';
    input.value = '';
    if (errEl) {
      errEl.style.display = 'none';
      errEl.textContent = '';
    }
    modal.classList.add('active');
    setTimeout(() => input.focus(), 60);
    input.onkeydown = (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submitSyncPasswordModal();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        cancelSyncPasswordModal();
      }
    };
  });
}

async function submitSyncPasswordModal() {
  const modal = document.getElementById('syncPasswordModal');
  const input = document.getElementById('syncPasswordInput');
  const errEl = document.getElementById('syncPasswordError');
  const btn = document.getElementById('syncPasswordSubmitBtn');
  if (!input) return;

  const pwd = input.value.trim();
  if (!pwd) {
    if (errEl) {
      errEl.textContent = 'Please enter the password.';
      errEl.style.display = 'block';
    }
    return;
  }

  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/verify-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Sync-Password': pwd },
      body: JSON.stringify({ password: pwd })
    });
    if (!res.ok) {
      if (errEl) {
        errEl.textContent = 'Incorrect password. Please try again.';
        errEl.style.display = 'block';
      }
      input.select();
      return;
    }
    setStoredSyncPassword(pwd);
    if (modal) modal.classList.remove('active');
    const resolver = _syncPwdResolver;
    _syncPwdResolver = null;
    if (resolver) resolver(pwd);
  } catch (err) {
    if (errEl) {
      errEl.textContent = 'Connection error verifying password.';
      errEl.style.display = 'block';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

function cancelSyncPasswordModal() {
  const modal = document.getElementById('syncPasswordModal');
  const input = document.getElementById('syncPasswordInput');
  if (input) {
    input.value = '';
    input.type = 'text';
    input.disabled = true;
  }
  if (modal) modal.classList.remove('active');
  const resolver = _syncPwdResolver;
  _syncPwdResolver = null;
  if (resolver) resolver(null);
}

// Attachment & Media helper functions (Images, PDFs, Word, Excel, CSV, ZIP, etc.)
function getAttachmentUrl(item) {
  if (!item) return '';
  let url = typeof item === 'string' ? item : (item.url || '');
  if (url.startsWith('/uploads/')) url = url.substring(1);
  if (url.startsWith('/assets/')) url = url.substring(1);
  return url;
}
const getImageUrl = getAttachmentUrl;

const KNOWN_CAPTIONS = {
  '01_Tractor_Truck_Parts_Diagram_1.png': 'Diagram 1: Tractor Front & Cab Anatomy (Exterior Cab, Hood, Bumper, Mirrors)',
  '02_Tractor_Truck_Parts_Diagram_2.png': 'Diagram 2: Chassis & Powertrain Nomenclature (Chassis, Tanks, DPF, Fifth Wheel)',
  '03_Tractor_Truck_Parts_Diagram_3.png': 'Diagram 3: Drive Axles, Suspension & Air Brakes (Tandem Axles, Brakes, Tires)',
  '04_Reset_AC_and_HVAC_Cascadia.png': 'Freightliner Cascadia AC & HVAC Control Panel Reset (A/C + Recirculation Buttons)',
  '05_Freightliner_Coolant_OAT.png': 'Freightliner Approved Coolant / Antifreeze: ELC OAT 50/50 Premix (Red/Pink)',
  '06_Freightliner_Oil_Rotella_T5.png': 'Freightliner Approved Engine Oil: Shell Rotella T5 10W-30 Synthetic Blend',
  '07_PreTrip_Tire_Air_Gauge.png': 'Pre-Trip Inspection: Professional Tire Pressure Air Gauge Tool',
  '08_PreTrip_Tire_Gauge_Measurement.png': 'Pre-Trip Inspection: Valve Stem PSI Pressure Measurement (Target Cold 100-115 PSI)',
  '09_PT30_ELD_Cable.png': 'PT30 ELD Diagnostic Cable for RP1226 Diagnostic Port',
  '10_Samsara_Device_Gateway.png': 'Samsara Vehicle Gateway (VG54 / VG55 Telematics Device)',
  '11_Prepass_Transponder.png': 'PrePass Weigh Station & Toll Bypass Transponder',
  '12_Samsara_Dashcam.png': 'Samsara Dual-Facing AI Dash Cam (CM31 / CM32)',
  '13_Freightliner_Dashboard_Cluster.png': 'Freightliner Cascadia Digital Instrument Dashboard Cluster',
  '14_Message_Fuel_Level_Example.png': 'Rental Sub Unit Drop/Pickup Fuel Level Reporting Example',
  '15_ABA_Carriers_Red_Decals.pdf': 'Official ABA Carriers Red Door Decals Document'
};

function formatImageTitle(rawName) {
  if (!rawName) return 'Photo Attachment';
  const clean = String(rawName).split('?')[0].split('#')[0];
  const parts = clean.split('/');
  const filename = decodeURIComponent(parts[parts.length - 1] || '');
  if (!filename) return 'Photo Attachment';
  if (KNOWN_CAPTIONS[filename]) return KNOWN_CAPTIONS[filename];
  
  // Strip extension
  let base = filename.replace(/\.[^/.]+$/, '');
  // Remove leading numbers/underscores (e.g. 01_ or 123_)
  base = base.replace(/^\d+[\s_-]*/, '');
  // Replace underscores and hyphens with spaces
  base = base.replace(/[_-]+/g, ' ').trim();
  if (!base) return 'Photo Attachment';
  // Capitalize words
  return base.split(' ').map(w => w ? (w.charAt(0).toUpperCase() + w.slice(1)) : '').join(' ');
}

function getAttachmentCaption(item) {
  if (!item) return '';
  if (typeof item === 'object' && item.caption && String(item.caption).trim()) {
    const c = String(item.caption).trim();
    if (c.toLowerCase() === 'image' || c.toLowerCase() === 'photo' || c.toLowerCase() === 'photo attachment') {
      return '';
    }
    return c;
  }
  const raw = typeof item === 'object' ? (item.name || item.url || '') : item;
  const filename = decodeURIComponent(String(raw).split('?')[0].split('#')[0].split('/').pop() || '');
  if (filename && KNOWN_CAPTIONS[filename]) {
    return KNOWN_CAPTIONS[filename];
  }
  return '';
}
const getImageCaption = getAttachmentCaption;

function getAttachmentName(item) {
  if (!item) return 'Attachment';
  if (typeof item === 'object' && item.name) return item.name;
  const url = getAttachmentUrl(item);
  if (!url) return 'Attachment';
  if (url.startsWith('data:')) {
    const mime = url.substring(5, url.indexOf(';') > 0 ? url.indexOf(';') : 25);
    if (mime.includes('pdf')) return 'Document.pdf';
    if (mime.includes('image')) return 'Image.png';
    return 'File';
  }
  const clean = url.split('?')[0].split('#')[0];
  const parts = clean.split('/');
  const last = parts[parts.length - 1];
  return last ? decodeURIComponent(last) : 'Attachment';
}

function getFileType(item) {
  if (item && item.type) return item.type;
  const url = getAttachmentUrl(item);
  const name = getAttachmentName(item);
  const target = (name + ' ' + url).toLowerCase();

  if (target.includes('.pdf') || url.startsWith('data:application/pdf')) return 'pdf';
  if (target.includes('.doc') || target.includes('.docx') || target.includes('.rtf') || target.includes('.txt')) return 'doc';
  if (target.includes('.xls') || target.includes('.xlsx') || target.includes('.csv')) return 'sheet';
  if (target.includes('.zip') || target.includes('.rar') || target.includes('.7z') || target.includes('.tar') || target.includes('.gz')) return 'archive';
  if (target.includes('.png') || target.includes('.jpg') || target.includes('.jpeg') || target.includes('.webp') || target.includes('.svg') || target.includes('.gif') || url.startsWith('data:image/')) return 'image';

  return 'file';
}

function isImageAttachment(item) {
  return getFileType(item) === 'image';
}

function formatFileSize(bytes) {
  if (!bytes || isNaN(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function getFileBadgeInfo(type) {
  switch (type) {
    case 'pdf':
      return { label: 'PDF', colorClass: 'badge-pdf', icon: '📄', ext: 'PDF' };
    case 'doc':
      return { label: 'DOC', colorClass: 'badge-doc', icon: '📝', ext: 'DOC' };
    case 'sheet':
      return { label: 'SHEET', colorClass: 'badge-sheet', icon: '📊', ext: 'XLS' };
    case 'archive':
      return { label: 'ZIP', colorClass: 'badge-archive', icon: '📦', ext: 'ZIP' };
    default:
      return { label: 'FILE', colorClass: 'badge-file', icon: '📎', ext: 'FILE' };
  }
}

function getAttachmentObj(item) {
  if (!item) return { url: '', name: '', size: 0, type: 'file', caption: '' };
  if (typeof item === 'string') {
    const name = getAttachmentName(item);
    return {
      url: item,
      name: name,
      size: 0,
      type: getFileType(item),
      caption: getAttachmentCaption(item)
    };
  }
  const name = item.name || getAttachmentName(item);
  let cap = (item.caption && String(item.caption).trim()) ? String(item.caption).trim() : '';
  if (cap.toLowerCase() === 'image' || cap.toLowerCase() === 'photo' || cap.toLowerCase() === 'photo attachment') {
    cap = '';
  }
  if (!cap && KNOWN_CAPTIONS[name]) {
    cap = KNOWN_CAPTIONS[name];
  }
  return {
    url: item.url || '',
    name: name,
    size: item.size || 0,
    type: item.type || getFileType(item),
    caption: cap
  };
}
const getImageObj = getAttachmentObj;

const blobUrlCache = new Map();

function dataUrlToBlob(dataUrl, defaultMime = 'application/pdf') {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : defaultMime;
    const isBase64 = parts[0].indexOf(';base64') !== -1;
    let byteCharacters;
    if (isBase64) {
      byteCharacters = atob(parts[1]);
    } else {
      byteCharacters = decodeURIComponent(parts[1]);
    }
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mime });
  } catch (err) {
    console.error('Error converting data URL to Blob:', err);
    return null;
  }
}

function getSafeFileUrl(url, mime = 'application/pdf') {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:')) {
    if (blobUrlCache.has(url)) {
      return blobUrlCache.get(url);
    }
    const blob = dataUrlToBlob(url, mime);
    if (blob) {
      const blobUrl = URL.createObjectURL(blob);
      blobUrlCache.set(url, blobUrl);
      return blobUrl;
    }
    return url;
  }
  // If running from file:// protocol and url has leading slash
  if (url.startsWith('/') && window.location.protocol === 'file:') {
    return '.' + url;
  }
  return url;
}

function downloadFile(url, filename = 'download') {
  if (!url) return;
  const safeUrl = getSafeFileUrl(url);
  const a = document.createElement('a');
  a.href = safeUrl;
  a.download = filename || 'download';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try { document.body.removeChild(a); } catch (e) {}
  }, 150);
}

function openAttachmentFile(item) {
  const doc = getAttachmentObj(item);
  if (!doc || !doc.url) return;
  openMediaLightbox(doc);
}

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initIcons();
  await checkServerAndLoadData();
  setupEventListeners();
  renderApp();
});

// Theme Management (Light / Dark)
function initTheme() {
  const savedTheme = localStorage.getItem('freightliner_theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.remove('light-theme');
  }
  updateThemeToggleIcon();
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-theme');
  const currentTheme = isLight ? 'light' : 'dark';
  localStorage.setItem('freightliner_theme', currentTheme);
  updateThemeToggleIcon();
  showToast(isLight ? 'Switched to White / Light Theme' : 'Switched to Dark Theme', 'info');
}

function updateThemeToggleIcon() {
  const iconContainer = document.getElementById('themeToggleIcon');
  const btn = document.getElementById('themeToggleBtn');
  if (!iconContainer || !btn) return;

  const isLight = document.body.classList.contains('light-theme');
  if (isLight) {
    iconContainer.innerHTML = Icons.moon || '🌙';
    btn.title = 'Switch to Dark Theme';
    btn.setAttribute('aria-label', 'Switch to Dark Theme');
  } else {
    iconContainer.innerHTML = Icons.sun || '☀️';
    btn.title = 'Switch to White / Light Theme';
    btn.setAttribute('aria-label', 'Switch to White / Light Theme');
  }
}

// Check if running via local server or standalone
async function checkServerAndLoadData() {
  updateConnectionStatus('checking', 'Connecting...', 'Checking connection to local server...');
  
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data.mode === 'local_server' || data.mode === 'cloudflare') {
        AppState.serverMode = true;
        AppState.serverType = data.mode;
        if (data.mode === 'cloudflare') {
          if (data.loginRequired && !data.authenticated) {
            updateConnectionStatus('checking', 'Login Required', 'Sign in to access Freightliner FleetOps');
            showAppLoginGate();
            return;
          }
          hideAppLoginGate();
          const logoutBtn = document.getElementById('btnAppLogout');
          if (logoutBtn) logoutBtn.style.display = 'inline-flex';
          updateConnectionStatus('server', 'Cloud Auto-Sync', 'Live Cloud Mode: Changes push directly to GitHub');
        } else {
          hideAppLoginGate();
          updateConnectionStatus('server', 'Auto-Sync Active', 'Local Server Active: All edits, categories & files auto-saved to project folder');
          // Auto-pull latest changes from GitHub before loading data
          try {
            await fetch('/api/git-pull', { method: 'POST' });
          } catch (pullErr) {
            console.warn('Auto-pull skipped or failed:', pullErr);
          }
        }
        await loadFromServer();
        await runDatabaseMigrations();
        startServerHeartbeat();
        return;
      }
    }
  } catch (e) {
    // Local server not running, use browser storage / local file fallback
  }

  // Fallback to IndexedDB / localStorage
  const isCloudHost = location.hostname.endsWith('.pages.dev') || location.protocol === 'https:';
  AppState.serverMode = false;
  if (isCloudHost) {
    updateConnectionStatus('server-error', 'Reconnecting...', 'Could not reach Cloudflare API. Check your internet connection or click to retry.');
  } else {
    updateConnectionStatus('server-error', 'Server Offline', 'Local server is closed. Double-click start_server.bat on Desktop to reconnect.');
  }
  await loadFromLocal();
  await runDatabaseMigrations();
  startServerHeartbeat();
}

function showAppLoginGate() {
  const gate = document.getElementById('appLoginGate');
  const userEl = document.getElementById('loginUsernameInput');
  const pwdEl = document.getElementById('loginPasswordInput');
  const errEl = document.getElementById('appLoginError');
  if (errEl) {
    errEl.style.display = 'none';
    errEl.textContent = '';
  }
  if (userEl) userEl.disabled = false;
  if (pwdEl) {
    pwdEl.disabled = false;
    pwdEl.type = 'password';
    pwdEl.value = '';
  }
  if (gate) {
    gate.style.display = 'flex';
    setTimeout(() => {
      if (userEl && !userEl.value) userEl.focus();
      else if (pwdEl) pwdEl.focus();
    }, 60);
  }
}

function hideAppLoginGate() {
  const gate = document.getElementById('appLoginGate');
  const userEl = document.getElementById('loginUsernameInput');
  const pwdEl = document.getElementById('loginPasswordInput');
  // Disable & clear hidden login inputs so Chrome never attaches password autofill to the search bar
  if (userEl) {
    userEl.value = '';
    userEl.disabled = true;
  }
  if (pwdEl) {
    pwdEl.value = '';
    pwdEl.type = 'text';
    pwdEl.disabled = true;
  }
  const input = document.getElementById('syncPasswordInput');
  if (input) {
    input.value = '';
    input.type = 'text';
    input.disabled = true;
  }
  if (gate) gate.style.display = 'none';
}

async function submitAppLogin(event) {
  if (event) event.preventDefault();
  const userEl = document.getElementById('loginUsernameInput');
  const pwdEl = document.getElementById('loginPasswordInput');
  const errEl = document.getElementById('appLoginError');
  const btn = document.getElementById('appLoginSubmitBtn');
  if (!userEl || !pwdEl) return;

  const username = userEl.value.trim();
  const password = pwdEl.value.trim();
  if (!username || !password) return;

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Signing in...';
  }
  if (errEl) errEl.style.display = 'none';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      if (errEl) {
        errEl.textContent = data.message || 'Invalid login or password.';
        errEl.style.display = 'block';
      }
      pwdEl.select();
      return;
    }

    setStoredSyncPassword(password);
    hideAppLoginGate();
    const logoutBtn = document.getElementById('btnAppLogout');
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    updateConnectionStatus('server', 'Cloud Auto-Sync', 'Live Cloud Mode: Changes push directly to GitHub');
    await loadFromServer();
    await runDatabaseMigrations();
    startServerHeartbeat();
    showToast('✓ Signed in to Freightliner FleetOps!', 'success');
  } catch (err) {
    if (errEl) {
      errEl.textContent = 'Network error signing in. Please try again.';
      errEl.style.display = 'block';
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  }
}

async function logoutApp() {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch (e) {}
  setStoredSyncPassword('');
  AppState.db = { categories: [], issues: [] };
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();
  const logoutBtn = document.getElementById('btnAppLogout');
  if (logoutBtn) logoutBtn.style.display = 'none';
  updateConnectionStatus('checking', 'Locked', 'Sign in to access Freightliner FleetOps');
  showAppLoginGate();
}

function updateConnectionStatus(type, text, tooltip) {
  const badge = document.getElementById('connectionStatus');
  if (!badge) return;
  
  let cls = 'connection-status';
  if (type === 'server-error' || type === 'error') {
    cls += ' server-error';
  } else if (type === 'offline' || type === 'checking') {
    cls += ' offline-mode';
  }
  badge.className = cls;
  
  if (tooltip) {
    badge.title = tooltip;
  }
  badge.innerHTML = `<span class="status-dot"></span><span>${text}</span>`;
  badge.onclick = () => manualReconnectServer();
}

function startServerHeartbeat() {
  if (window._serverHeartbeatInterval) return;
  let _heartbeatFailures = 0;
  window._serverHeartbeatInterval = setInterval(async () => {
    try {
      const res = await fetch('/api/status', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.mode === 'local_server' || data.mode === 'cloudflare') {
          _heartbeatFailures = 0;
          AppState.serverType = data.mode;
          if (!AppState.serverMode) {
            AppState.serverMode = true;
            if (data.mode === 'cloudflare') {
              updateConnectionStatus('server', 'Cloud Auto-Sync', 'Live Cloud Mode: Changes push directly to GitHub (password protected)');
            } else {
              updateConnectionStatus('server', 'Auto-Sync Active', 'Local Server Active: All edits, categories & files auto-saved to project folder');
            }
            // Auto-persist any offline changes saved while server was offline
            try {
              await persistDatabase(true);
            } catch (err) {}
          }
          return;
        }
      }
    } catch (e) {}

    _heartbeatFailures++;
    if (_heartbeatFailures < 2) return;

    if (AppState.serverMode) {
      AppState.serverMode = false;
      const isCloudHost = AppState.serverType === 'cloudflare' || location.hostname.endsWith('.pages.dev') || location.protocol === 'https:';
      if (isCloudHost) {
        updateConnectionStatus('server-error', 'Reconnecting...', 'Cloudflare API temporarily unreachable. Click to retry.');
      } else {
        updateConnectionStatus('server-error', 'Server Offline', 'Local server was closed. Double-click start_server.bat on Desktop to reconnect.');
      }
    }
  }, 10000);
}

async function manualReconnectServer() {
  updateConnectionStatus('checking', 'Checking...', 'Pinging local server at http://localhost:8080...');
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data.mode === 'local_server' || data.mode === 'cloudflare') {
        AppState.serverMode = true;
        AppState.serverType = data.mode;
        if (data.mode === 'cloudflare') {
          updateConnectionStatus('server', 'Cloud Auto-Sync', 'Live Cloud Mode: Changes push directly to GitHub (password protected)');
          showToast('✓ Connected to Live Cloud FleetOps!', 'success');
        } else {
          updateConnectionStatus('server', 'Auto-Sync Active', 'Connected! All edits & photos save directly to project folder');
          showToast('✓ Connected to Local FleetOps Server!', 'success');
        }
        await persistDatabase(true);
        return;
      }
    }
  } catch (e) {}
  
  AppState.serverMode = false;
  updateConnectionStatus('server-error', 'Server Offline', 'Local server is closed. Double-click start_server.bat on Desktop to start.');
  showToast('Local server is closed. Double-click start_server.bat on your Desktop to start it.', 'warning');
}

// Merge offline cached data from browser IndexedDB into server DB
function mergeOfflineCachedData(serverDb, cached) {
  if (!cached || !Array.isArray(cached.issues) || !serverDb || !Array.isArray(serverDb.issues)) return;
  
  cached.issues.forEach(cachedIssue => {
    const serverIssue = serverDb.issues.find(si => si.id === cachedIssue.id);
    if (serverIssue) {
      if (Array.isArray(cachedIssue.images) && cachedIssue.images.length > 0) {
        if (!serverIssue.images || serverIssue.images.length === 0) {
          serverIssue.images = JSON.parse(JSON.stringify(cachedIssue.images));
        } else {
          cachedIssue.images.forEach(cImg => {
            const cUrl = getAttachmentUrl(cImg);
            const exists = serverIssue.images.some(sImg => getAttachmentUrl(sImg) === cUrl);
            if (!exists) {
              serverIssue.images.push(cImg);
            }
          });
        }
      }
      if (cachedIssue.updatedAt && (!serverIssue.updatedAt || new Date(cachedIssue.updatedAt) > new Date(serverIssue.updatedAt))) {
        if (cachedIssue.driverSteps) serverIssue.driverSteps = cachedIssue.driverSteps;
        if (cachedIssue.symptoms) serverIssue.symptoms = cachedIssue.symptoms;
        if (cachedIssue.notes) serverIssue.notes = cachedIssue.notes;
        if (cachedIssue.shopUrgency) serverIssue.shopUrgency = cachedIssue.shopUrgency;
        if (cachedIssue.title) serverIssue.title = cachedIssue.title;
      }
    } else {
      serverDb.issues.push(cachedIssue);
    }
  });
}

// Automatically convert & save any pasted Base64 images directly into project "uploads/" folder
async function syncBase64ImagesToDisk() {
  if (!AppState.serverMode || !AppState.db || !Array.isArray(AppState.db.issues)) return 0;
  let syncedCount = 0;

  for (const issue of AppState.db.issues) {
    if (!issue.images || !Array.isArray(issue.images)) continue;

    for (let i = 0; i < issue.images.length; i++) {
      const item = issue.images[i];
      const isObj = typeof item === 'object' && item !== null;
      const url = isObj ? item.url : item;

      if (url && typeof url === 'string' && url.startsWith('data:')) {
        const rawName = (isObj && item.name) ? item.name : `pasted_${issue.id}_${i}.png`;
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: rawName,
              base64: url
            })
          });
          if (res.ok) {
            const data = await res.json();
            if (isObj) {
              item.url = data.url;
            } else {
              issue.images[i] = data.url;
            }
            syncedCount++;
          }
        } catch (e) {
          console.warn('Could not sync base64 image to server', e);
        }
      }
    }
  }

  if (syncedCount > 0) {
    await persistDatabase();
    if (AppState.currentIssue) {
      const fresh = AppState.db.issues.find(x => x.id === AppState.currentIssue.id);
      if (fresh) {
        AppState.currentIssue = fresh;
        openIssueDetail(fresh.id);
      }
    }
    renderIssuesList();
    showToast(`Saved ${syncedCount} photo${syncedCount > 1 ? 's' : ''} directly into project "uploads/" folder!`, 'success');
  }
  return syncedCount;
}

// Load from server
async function loadFromServer() {
  try {
    const res = await fetch('/api/database', { cache: 'no-store' });
    if (res.ok) {
      const serverDb = await res.json();

      // Merge any offline images or edits cached in browser's IndexedDB
      try {
        const cached = await getFromIndexedDB();
        if (cached && Array.isArray(cached.issues)) {
          mergeOfflineCachedData(serverDb, cached);
        }
      } catch (e) {
        console.warn('Could not check offline cached data', e);
      }

      AppState.db = serverDb;
      saveToIndexedDB(AppState.db);

      // Automatically convert & save any pasted base64 data to project uploads/ folder
      await syncBase64ImagesToDisk();
    }
  } catch (err) {
    console.warn('Could not load from server API, using local backup', err);
    await loadFromLocal();
  }
}

// Load from local IndexedDB or bundled fallback
async function loadFromLocal() {
  const cached = await getFromIndexedDB();
  if (cached && cached.categories && cached.issues && cached.issues.length > 0) {
    AppState.db = cached;
  } else {
    try {
      const res = await fetch('data/fleet_database.json');
      if (res.ok) {
        AppState.db = await res.json();
        saveToIndexedDB(AppState.db);
        return;
      }
    } catch (e) {}
    
    if (typeof INITIAL_DATABASE !== 'undefined') {
      AppState.db = JSON.parse(JSON.stringify(INITIAL_DATABASE));
      saveToIndexedDB(AppState.db);
    }
  }
}

// Guarantee all essential categories exist in the database
function ensureRequiredCategories(db) {
  if (!db || !Array.isArray(db.categories)) return false;
  let changed = false;

  const REQUIRED_CATEGORIES = [
    {
      id: 'truck_anatomy',
      name: 'Truck Anatomy',
      icon: 'truck',
      color: 'cyan',
      description: 'Truck parts nomenclature, Freightliner Cascadia diagrams, schematics & component photos'
    },
    {
      id: 'fleet_instructions',
      name: 'Fleet Instructions',
      icon: 'clipboard',
      color: 'amber',
      description: 'Unit swap protocols, PTI walkaround SOP, Samsara ELD setup, DVIR & winter operations'
    },
    {
      id: 'brakes',
      name: 'Brakes & Air System',
      icon: 'brake',
      color: 'red',
      description: 'Air leaks, air dryer purge, gladhands, frozen lines, low air warning'
    },
    {
      id: 'trailer',
      name: 'Trailer',
      icon: 'trailer',
      color: 'amber',
      description: 'Trailer doors, landing gear, tandem sliders, reefers, kingpin, seals & roof leaks'
    },
    {
      id: 'accidents',
      name: 'Accidents',
      icon: 'alertTriangle',
      color: 'red',
      description: 'Collision protocol, 911 police/EMS, 360° photo checklist, DOT drug & alcohol testing and towing'
    },
    {
      id: 'engine',
      name: 'Engine & Mechanical',
      icon: 'engine',
      color: 'orange',
      description: 'Cooling, belts, turbo, oil & fuel leaks, water pump, thermostat'
    },
    {
      id: 'tires',
      name: 'Tires & Wheels',
      icon: 'tire',
      color: 'blue',
      description: 'Nails in tire, blowouts, PSI drops, hub seals, tread wear & steer issues'
    },
    {
      id: 'safety_cab',
      name: 'Cab, Glass & Safety Sensors',
      icon: 'truck',
      color: 'cyan',
      description: 'Windshield DOT specs, lane departure camera, radar sensors, fifth wheel'
    },
    {
      id: 'emissions',
      name: 'Emissions & DEF / DPF',
      icon: 'exhaust',
      color: 'purple',
      description: 'Parked regen, DEF quality, doser crystallization, 5 MPH derate timer'
    },
    {
      id: 'electrical',
      name: 'Electrical & Batteries',
      icon: 'battery',
      color: 'yellow',
      description: 'Alternator charging, sleeper inverter, starter click, trailer lights, fuses'
    },
    {
      id: 'transmission',
      name: 'Transmission & Drivetrain',
      icon: 'transmission',
      color: 'indigo',
      description: 'DT12 automated manual, clutch calibration, driveline vibration, diff locks'
    },
    {
      id: 'hvac',
      name: 'HVAC & Cab Comfort',
      icon: 'snowflake',
      color: 'teal',
      description: 'Bunk heaters (Espar/Webasto), A/C compressor, cabin air filters'
    },
    {
      id: 'sops',
      name: 'Fleet SOPs & Procedures',
      icon: 'clipboard',
      color: 'emerald',
      description: 'Roadside breakdown rules, towing safety protocols, emergency dispatch'
    }
  ];

  REQUIRED_CATEGORIES.forEach((req, idx) => {
    const existingIdx = db.categories.findIndex(c => c.id === req.id);
    if (existingIdx === -1) {
      db.categories.splice(idx, 0, { ...req });
      changed = true;
    }
  });

  return changed;
}

// Automatic Migrations & Integrity Checks
async function runDatabaseMigrations() {
  if (!AppState.db || !Array.isArray(AppState.db.categories)) return;
  let needsPersist = false;

  if (ensureRequiredCategories(AppState.db)) {
    needsPersist = true;
  }

  // Check if legacy fleet_tips exists
  const fleetTipsCat = AppState.db.categories.find(c => c.id === 'fleet_tips');
  if (fleetTipsCat) {
    fleetTipsCat.id = 'fleet_instructions';
    fleetTipsCat.name = 'Fleet Instructions';
    fleetTipsCat.icon = 'clipboard';
    fleetTipsCat.color = 'amber';
    fleetTipsCat.description = 'Unit swap protocols, PTI walkaround SOP, Samsara ELD setup, DVIR & winter operations';
    needsPersist = true;
  }

  // Update issues category mapping and shopUrgency
  if (Array.isArray(AppState.db.issues)) {
    AppState.db.issues.forEach(issue => {
      if (issue.id === 'parts-anatomy-guide') {
        if (issue.categoryId !== 'truck_anatomy') {
          issue.categoryId = 'truck_anatomy';
          needsPersist = true;
        }
      } else if (issue.categoryId === 'fleet_tips') {
        issue.categoryId = 'fleet_instructions';
        needsPersist = true;
      } else if (issue.id === 'sop-accident-emergency-protocol' || issue.id === 'sop-roadside-towing') {
        if (issue.categoryId !== 'accidents') {
          issue.categoryId = 'accidents';
          needsPersist = true;
        }
        if (issue.shopUrgency !== 'towing_accident') {
          issue.shopUrgency = 'towing_accident';
          needsPersist = true;
        }
      }

      if (issue.shopUrgency === 'not_mentioned') {
        issue.shopUrgency = '';
        needsPersist = true;
      }

      if (issue.categoryId === 'accidents' && (!issue.shopUrgency || issue.shopUrgency === 'urgent_shop')) {
        issue.shopUrgency = 'towing_accident';
        needsPersist = true;
      }

      // Automatically categorize Trailer worn brake shoes into Trailer category
      if ((issue.id === 'issue-1794345092163' || issue.title === 'Trailer worn brake shoes') && issue.categoryId !== 'trailer') {
        issue.categoryId = 'trailer';
        needsPersist = true;
      }

      // Automatically categorize trailer issues into Trailer category
      if (issue.title && issue.title.toLowerCase().includes('trailer') && issue.categoryId === 'truck_anatomy') {
        issue.categoryId = 'trailer';
        needsPersist = true;
      }
    });

    // Ensure sop-accident-emergency-protocol exists
    if (!AppState.db.issues.some(i => i.id === 'sop-accident-emergency-protocol')) {
      const accidentSeed = (typeof INITIAL_DATABASE !== 'undefined' && Array.isArray(INITIAL_DATABASE.issues))
        ? INITIAL_DATABASE.issues.find(si => si.id === 'sop-accident-emergency-protocol')
        : null;
      if (accidentSeed) {
        const wIdx = AppState.db.issues.findIndex(i => i.id === 'sop-winter-anti-gel');
        if (wIdx >= 0) {
          AppState.db.issues.splice(wIdx + 1, 0, JSON.parse(JSON.stringify(accidentSeed)));
        } else {
          AppState.db.issues.push(JSON.parse(JSON.stringify(accidentSeed)));
        }
        needsPersist = true;
      }
    }
  }

  if (AppState.selectedCategory === 'fleet_tips') {
    AppState.selectedCategory = 'fleet_instructions';
  }

  if (needsPersist) {
    await persistDatabase();
  }
}

// Save Database
async function persistDatabase(silent = false) {
  saveToIndexedDB(AppState.db);

  if (AppState.serverMode) {
    if (AppState.serverType === 'cloudflare') {
      const existingPwd = getStoredSyncPassword();
      if (!existingPwd) {
        if (silent) return false;
        const entered = await ensureSyncPassword();
        if (!entered) {
          showToast('Saved locally only — password required to push to GitHub.', 'warning');
          return false;
        }
      }
    }

    try {
      const dbHeaders = getSyncHeaders({ 'Content-Type': 'application/json' });
      if (window._pendingCommitMessage) {
        dbHeaders['X-Commit-Message'] = window._pendingCommitMessage;
      }
      const res = await fetch('/api/database', {
        method: 'POST',
        headers: dbHeaders,
        body: JSON.stringify(AppState.db, null, 2)
      });
      if (res.status === 401 && AppState.serverType === 'cloudflare') {
        setStoredSyncPassword('');
        if (!silent) {
          const retryPwd = await ensureSyncPassword(true);
          if (retryPwd) return persistDatabase(false);
          showToast('Password required to push to GitHub.', 'warning');
        }
        return false;
      }
      if (res.ok) {
        if (!silent) {
          showToast(
            AppState.serverType === 'cloudflare'
              ? '✓ Saved & pushed to GitHub!'
              : 'Saved to data/fleet_database.json',
            'success'
          );
        }
        return true;
      }
    } catch (err) {
      console.error('Server save error', err);
      AppState.serverMode = false;
      updateConnectionStatus('server-error', 'Server Offline', 'Local server unreachable. Edits saved in browser storage.');
    }
  }
  if (!silent) showToast('Saved to local storage', 'success');
  return false;
}

// IndexedDB Helper
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('FreightlinerFleetDB_v5', 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('store')) {
        db.createObjectStore('store');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveToIndexedDB(data) {
  try {
    const db = await openDB();
    const tx = db.transaction('store', 'readwrite');
    tx.objectStore('store').put(data, STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY + '_timestamp', Date.now().toString());
  } catch (e) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (lsErr) {}
  }
}

async function getFromIndexedDB() {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('store', 'readonly');
      const req = tx.objectStore('store').get(STORAGE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    try {
      const ls = localStorage.getItem(STORAGE_KEY);
      return ls ? JSON.parse(ls) : null;
    } catch (lsErr) {
      return null;
    }
  }
}

// Urgency & Shop Action Definitions
const URGENCY_CONFIG = {
  urgent_shop: {
    key: 'urgent_shop',
    label: 'Urgent: Go to Shop',
    badgeClass: 'urgency-urgent-shop',
    pillClass: 'pill-urgent',
    icon: '🚨',
    title: 'CRITICAL: GROUND VEHICLE & DISPATCH TO SHOP IMMEDIATELY',
    desc: 'Do not continue driving under load. Severe risk of catastrophic powertrain failure, sudden air brake loss, or immediate DOT Out-of-Service (OOS) violation. Notify dispatch immediately and route to nearest Freightliner authorized dealer or emergency mobile tech.',
    alertClass: 'alert-urgent-shop'
  },
  towing_accident: {
    key: 'towing_accident',
    label: 'Towing / Accident',
    badgeClass: 'urgency-towing',
    pillClass: 'pill-towing',
    icon: '🚨',
    title: 'EMERGENCY: VEHICLE DISABLED / TOWING & ACCIDENT RESPONSE PROTOCOL',
    desc: 'Commercial motor vehicle is disabled, involved in an accident, or unsafe to move under its own power. Secure scene, set parking brakes and 3 reflective orange triangles (10ft / 100ft / 200ft), call 911 if needed, notify 24/7 safety hotline, and dispatch heavy-duty wrecker. (For Detroit DT12 transmissions, ensure both rear drive axle half-shafts are removed before towing).',
    alertClass: 'alert-towing'
  },
  scheduled_shop: {
    key: 'scheduled_shop',
    label: 'Schedule Shop Visit',
    badgeClass: 'urgency-scheduled-shop',
    pillClass: 'pill-scheduled',
    icon: '⚠️',
    title: 'ATTENTION: SCHEDULE TERMINAL SHOP PM / REPAIR',
    desc: 'Truck is safe and legally drivable for current load and dispatch. However, this component requires diagnostic inspection and repair at the next terminal or scheduled PM maintenance visit.',
    alertClass: 'alert-scheduled-shop'
  },
  driver_fix: {
    key: 'driver_fix',
    label: 'Driver Roadside Fix',
    badgeClass: 'urgency-driver-fix',
    pillClass: 'pill-driver',
    icon: '🔧',
    title: 'DRIVER ROADSIDE RESOLUTION (NO DISPATCH NEEDED)',
    desc: 'This issue is self-resolvable roadside by following the standard driver instructions below. Does not require shop dispatch or commercial road service if resolved.',
    alertClass: 'alert-driver-fix'
  },
  routine_sop: {
    key: 'routine_sop',
    label: 'Fleet SOP',
    badgeClass: 'urgency-routine-sop',
    pillClass: 'pill-sop',
    icon: '📋',
    title: 'FLEET STANDARD OPERATING PROCEDURE & COMPLIANCE',
    desc: 'Official company operating procedure and DOT inspection guidelines. Follow each numbered step to ensure FMCSA regulatory compliance and driver safety.',
    alertClass: 'alert-routine-sop'
  }
};

function issueMatchesCategory(issue, catId) {
  if (!issue) return false;
  if (issue.categoryId === catId) return true;
  // Allow Freightliner Oil and Coolant to appear under both Truck Anatomy and Engine
  if ((issue.id === 'issue-1794148523580' || issue.id === 'issue-1794148785452') && (catId === 'truck_anatomy' || catId === 'engine')) return true;

  // Cross-link Trailer and Brakes: Trailer brake issues appear in BOTH Trailer and Brakes
  const titleLower = (issue.title || '').toLowerCase();
  const isTrailerBrake = (issue.id === 'issue-1794345092163') ||
    (titleLower.includes('trailer') && (titleLower.includes('brake') || titleLower.includes('gladhand'))) ||
    (issue.categoryId === 'trailer' && titleLower.includes('brake')) ||
    (issue.categoryId === 'brakes' && (titleLower.includes('trailer') || issue.id === 'brake-air-gladhand-leak' || issue.id === 'brake-frozen-lines-winter'));

  if (isTrailerBrake && (catId === 'brakes' || catId === 'trailer')) return true;

  return false;
}

// Render Master Interface
function renderApp() {
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();
  updateTrashBadge();
}

function initIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => {
    const iconName = el.getAttribute('data-icon');
    if (Icons[iconName]) {
      el.innerHTML = Icons[iconName];
    }
  });
}

// Check if an issue matches search query across all searchable fields
function issueMatchesSearch(issue, rawQuery) {
  if (!issue || !rawQuery || !rawQuery.trim()) return true;
  const q = rawQuery.toLowerCase().trim();
  const terms = q.split(/\s+/).filter(t => t.length > 0);

  const urg = URGENCY_CONFIG[issue.shopUrgency];
  const urgKeywords = urg ? `${urg.label} ${urg.title} ${urg.key}`.toLowerCase() : '';
  const stepsText = hasInstructions(issue.driverSteps) ? getInstructionsText(issue.driverSteps).toLowerCase() : '';
  const symptomsText = (issue.symptoms || []).join(' ').toLowerCase();
  const notesText = (issue.notes || '').toLowerCase();
  const titleText = (issue.title || '').toLowerCase();
  const dashText = (issue.dashCodes || '').toLowerCase();

  let imgText = '';
  if (issue.images && Array.isArray(issue.images)) {
    imgText = issue.images.map(img => `${getImageCaption(img)} ${getAttachmentName(img)}`).join(' ').toLowerCase();
  }

  const allText = `${titleText} ${dashText} ${symptomsText} ${stepsText} ${notesText} ${imgText} ${urgKeywords}`;

  // Direct match on full phrase
  if (allText.includes(q)) return true;

  // Match all tokens if multi-word
  if (terms.length > 1 && terms.every(t => allText.includes(t))) return true;

  return false;
}

// Render Quick Urgency Filter Pills Bar
function renderUrgencyPills() {
  const bar = document.getElementById('urgencyFilterBar');
  if (!bar) return;

  // Base list filtered by category and search query
  let baseList = AppState.db.issues || [];
  if (AppState.selectedCategory !== 'all') {
    baseList = baseList.filter(i => issueMatchesCategory(i, AppState.selectedCategory));
  }
  if (AppState.searchQuery.trim()) {
    baseList = baseList.filter(i => issueMatchesSearch(i, AppState.searchQuery));
  }

  const counts = {
    all: baseList.length,
    urgent_shop: baseList.filter(i => (i.shopUrgency || (i.categoryId === 'accidents' ? 'towing_accident' : (i.categoryId === 'fleet_instructions' || i.categoryId === 'truck_anatomy' ? 'routine_sop' : 'urgent_shop'))) === 'urgent_shop').length,
    towing_accident: baseList.filter(i => (i.shopUrgency || (i.categoryId === 'accidents' ? 'towing_accident' : '')) === 'towing_accident').length,
    scheduled_shop: baseList.filter(i => i.shopUrgency === 'scheduled_shop').length,
    driver_fix: baseList.filter(i => i.shopUrgency === 'driver_fix').length,
    routine_sop: baseList.filter(i => (i.shopUrgency || (i.categoryId === 'fleet_instructions' || i.categoryId === 'truck_anatomy' ? 'routine_sop' : '')) === 'routine_sop').length
  };

  const pills = [
    { key: 'all', label: 'All Issues', count: counts.all, pillClass: '' },
    { key: 'urgent_shop', label: 'Urgent: Go to Shop', count: counts.urgent_shop, pillClass: 'pill-urgent' },
    { key: 'towing_accident', label: 'Towing / Accident', count: counts.towing_accident, pillClass: 'pill-towing' },
    { key: 'scheduled_shop', label: 'Schedule Shop', count: counts.scheduled_shop, pillClass: 'pill-scheduled' },
    { key: 'driver_fix', label: 'Driver Fix', count: counts.driver_fix, pillClass: 'pill-driver' },
    { key: 'routine_sop', label: 'Fleet SOPs', count: counts.routine_sop, pillClass: 'pill-sop' }
  ];

  bar.innerHTML = pills.map(p => {
    const isActive = AppState.selectedUrgency === p.key;
    return `
      <button type="button" class="urgency-pill ${p.pillClass} ${isActive ? 'active' : ''}" onclick="setUrgencyFilter('${p.key}')">
        <span>${p.label}</span>
        <span class="urgency-pill-count">${p.count}</span>
      </button>
    `;
  }).join('');
}

function setUrgencyFilter(urgencyKey) {
  if (AppState.selectedUrgency === urgencyKey && urgencyKey !== 'all') {
    AppState.selectedUrgency = 'all';
  } else {
    AppState.selectedUrgency = urgencyKey;
  }
  renderUrgencyPills();
  renderIssuesList();
}

// Render Category Cards
function renderCategoryCards() {
  const container = document.getElementById('categoryGrid');
  if (!container) return;
  ensureRequiredCategories(AppState.db);

  const cardsHtml = AppState.db.categories.map(cat => {
    const count = AppState.db.issues.filter(i => issueMatchesCategory(i, cat.id)).length;
    const isSelected = AppState.selectedCategory === cat.id;
    const iconHtml = Icons[cat.icon] || Icons.truck;

    return `
      <div class="category-card ${isSelected ? 'selected' : ''}" onclick="selectCategory('${cat.id}')" style="--cat-accent: var(--freightliner-${cat.color || 'blue'});">
        <div class="category-header">
          <div class="category-icon-wrapper" style="color: var(--freightliner-${cat.color || 'blue'});">
            ${iconHtml}
          </div>
          <span class="category-count">${count} ${count === 1 ? 'issue' : 'issues'}</span>
        </div>
        <div class="category-name">${escapeHtml(cat.name)}</div>
        <div class="category-desc">${escapeHtml(cat.description || '')}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = cardsHtml;
}

// Select category filter
function selectCategory(catId) {
  if (catId === 'useful_links') {
    openUsefulLinksModal();
    return;
  }
  if (AppState.selectedCategory === catId) {
    AppState.selectedCategory = 'all'; // toggle off
  } else {
    AppState.selectedCategory = catId;
  }
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();

  const issuesSection = document.getElementById('issuesSectionHeader');
  if (issuesSection) {
    issuesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ========================================================
// Useful Websites & Links Big Popup Modal
// ========================================================
function getUsefulLinks() {
  if (!AppState.db.usefulLinks || !Array.isArray(AppState.db.usefulLinks)) {
    AppState.db.usefulLinks = [];
  }
  return AppState.db.usefulLinks;
}

function getDomainFromUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (e) {
    return url;
  }
}

function openUsefulLinksModal() {
  renderUsefulLinksGrid();
  toggleAddWebsiteForm(false);
  openModal('usefulLinksModal');
}

function toggleAddWebsiteForm(forceShow) {
  const form = document.getElementById('addWebsiteForm');
  if (!form) return;
  const shouldShow = typeof forceShow === 'boolean' ? forceShow : form.style.display === 'none';
  form.style.display = shouldShow ? 'block' : 'none';
  if (shouldShow) {
    const titleEl = document.getElementById('newSiteTitle');
    if (titleEl) setTimeout(() => titleEl.focus(), 40);
  }
}

function renderUsefulLinksGrid() {
  const grid = document.getElementById('usefulLinksGrid');
  if (!grid) return;
  const links = getUsefulLinks();

  if (links.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px 20px; color: var(--text-muted); border: 1px dashed var(--border-color); border-radius: 14px;">
        No websites added yet. Click <strong>+ Add Website</strong> above to save your first link.
      </div>
    `;
    return;
  }

  grid.innerHTML = links.map(item => {
    const domain = getDomainFromUrl(item.url);
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
    return `
      <a class="useful-link-tile" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
        <button type="button" class="useful-link-delete" onclick="event.preventDefault(); event.stopPropagation(); deleteUsefulWebsite('${item.id}')" title="Remove website">&times;</button>
        <div class="useful-link-tile-top">
          <div class="useful-link-icon">
            <img src="${faviconUrl}" alt="" onerror="this.style.display='none'; this.parentElement.textContent='🌐';" />
          </div>
          <div style="min-width: 0;">
            <div class="useful-link-title">${escapeHtml(item.title)}</div>
            <div class="useful-link-domain">${escapeHtml(domain)}</div>
          </div>
        </div>
        <div class="useful-link-desc">${escapeHtml(item.description || '')}</div>
        <div class="useful-link-open-row">
          <span>Open Website</span>
          <span>↗</span>
        </div>
      </a>
    `;
  }).join('');
}

async function addUsefulWebsite(event) {
  if (event) event.preventDefault();
  const titleEl = document.getElementById('newSiteTitle');
  const urlEl = document.getElementById('newSiteUrl');
  const descEl = document.getElementById('newSiteDesc');
  if (!titleEl || !urlEl || !descEl) return;

  const title = titleEl.value.trim();
  let url = urlEl.value.trim();
  const description = descEl.value.trim();
  if (!title || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  const links = getUsefulLinks();
  links.unshift({
    id: 'link-' + Date.now(),
    title,
    url,
    description
  });

  titleEl.value = '';
  urlEl.value = '';
  descEl.value = '';
  toggleAddWebsiteForm(false);
  renderUsefulLinksGrid();
  renderCategoryCards();
  await persistDatabase();
  showToast(`Added "${title}" to Useful Websites!`, 'success');
}

async function deleteUsefulWebsite(linkId) {
  const links = getUsefulLinks();
  const idx = links.findIndex(l => l.id === linkId);
  if (idx === -1) return;
  links.splice(idx, 1);
  renderUsefulLinksGrid();
  renderCategoryCards();
  await persistDatabase();
  showToast('Website removed', 'info');
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Highlight matching search terms safely
function highlightSearchTerms(rawText, query) {
  if (!rawText || !query || !query.trim()) return escapeHtml(rawText || '');
  const cleanQ = query.trim();
  const tokens = cleanQ.split(/\s+/).filter(t => t.length > 0);
  if (tokens.length === 0) return escapeHtml(rawText);

  // Match full query phrase first, then individual word tokens of length >= 2
  const allTerms = Array.from(new Set([cleanQ, ...tokens]))
    .filter(t => t.length > 1 || tokens.length === 1)
    .sort((a, b) => b.length - a.length);

  if (allTerms.length === 0) return escapeHtml(rawText);

  const pattern = new RegExp(`(${allTerms.map(escapeRegex).join('|')})`, 'gi');
  const exactPattern = new RegExp(`^(${allTerms.map(escapeRegex).join('|')})$`, 'i');

  return String(rawText).split(pattern).map(part => {
    if (exactPattern.test(part)) {
      return `<mark class="search-match-highlight">${escapeHtml(part)}</mark>`;
    }
    return escapeHtml(part);
  }).join('');
}

// Find all locations inside an issue where search query matches
function findSearchMatchInfo(issue, query) {
  if (!issue || !query || !query.trim()) return [];
  const q = query.toLowerCase().trim();
  const terms = q.split(/\s+/).filter(t => t.length > 0);
  if (terms.length === 0) return [];

  const matches = [];

  const hasMatch = (txt) => {
    if (!txt) return false;
    const lower = String(txt).toLowerCase();
    return lower.includes(q) || terms.some(t => lower.includes(t));
  };

  const getLineSnippet = (fullText, maxLen = 140) => {
    if (!fullText) return '';
    const lines = String(fullText).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const matchedLine = lines.find(l => hasMatch(l));
    const target = matchedLine || String(fullText).replace(/\r?\n/g, ' ').trim();
    if (target.length <= maxLen) return target;

    const lower = target.toLowerCase();
    let idx = lower.indexOf(q);
    if (idx === -1) {
      for (const t of terms) {
        idx = lower.indexOf(t);
        if (idx !== -1) break;
      }
    }
    if (idx === -1) idx = 0;

    const start = Math.max(0, idx - 25);
    const end = Math.min(target.length, start + maxLen);
    let snip = target.substring(start, end).trim();
    if (start > 0) snip = '...' + snip;
    if (end < target.length) snip = snip + '...';
    return snip;
  };

  // 1. Check Additional Notes & Specs (e.g. wheel covers, part specs, links)
  if (issue.notes && hasMatch(issue.notes)) {
    const snippet = getLineSnippet(issue.notes);
    matches.push({
      field: 'notes',
      location: 'Additional Notes & Specs',
      icon: '📝',
      snippet: snippet,
      highlighted: highlightSearchTerms(snippet, query)
    });
  }

  // 2. Check Driver Instructions
  if (hasInstructions(issue.driverSteps)) {
    const rawSteps = getInstructionsText(issue.driverSteps);
    if (hasMatch(rawSteps)) {
      const lines = rawSteps.split(/\r?\n/).map(l => cleanInstructionLine(l)).filter(Boolean);
      const stepIdx = lines.findIndex(l => hasMatch(l));
      const stepText = stepIdx !== -1 ? lines[stepIdx] : rawSteps;
      const snippet = getLineSnippet(stepText);
      matches.push({
        field: 'driverSteps',
        location: stepIdx !== -1 ? `Driver Instructions (Step ${stepIdx + 1})` : 'Driver Instructions',
        icon: '📋',
        snippet: snippet,
        highlighted: highlightSearchTerms(snippet, query)
      });
    }
  }

  // 3. Check Dashboard Fault Code
  if (issue.dashCodes && hasMatch(issue.dashCodes)) {
    matches.push({
      field: 'dashCodes',
      location: 'Dashboard Fault Code',
      icon: '⚠️',
      snippet: issue.dashCodes,
      highlighted: highlightSearchTerms(issue.dashCodes, query)
    });
  }

  // 4. Check Observed Symptoms
  if (issue.symptoms && issue.symptoms.length > 0) {
    const sym = issue.symptoms.find(s => hasMatch(s));
    if (sym) {
      matches.push({
        field: 'symptoms',
        location: 'Observed Symptoms',
        icon: '🔍',
        snippet: sym,
        highlighted: highlightSearchTerms(sym, query)
      });
    }
  }

  // 5. Check Photos & Files (captions/names)
  if (issue.images && issue.images.length > 0) {
    for (const img of issue.images) {
      const cap = getImageCaption(img);
      const name = getAttachmentName(img);
      if (cap && hasMatch(cap)) {
        matches.push({
          field: 'images',
          location: 'Photo Caption',
          icon: '🖼️',
          snippet: cap,
          highlighted: highlightSearchTerms(cap, query)
        });
        break;
      } else if (name && hasMatch(name)) {
        matches.push({
          field: 'images',
          location: 'Attached File',
          icon: '📎',
          snippet: name,
          highlighted: highlightSearchTerms(name, query)
        });
        break;
      }
    }
  }

  // 6. Check Title
  if (issue.title && hasMatch(issue.title)) {
    matches.push({
      field: 'title',
      location: 'Issue Title',
      icon: '📌',
      snippet: issue.title,
      highlighted: highlightSearchTerms(issue.title, query)
    });
  }

  return matches;
}

function jumpToFirstSearchMatch(event) {
  if (event) event.stopPropagation();
  const modalContent = document.getElementById('detailModalContent');
  if (!modalContent) return;
  const firstMark = modalContent.querySelector('mark.search-match-highlight');
  if (firstMark) {
    firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
    firstMark.classList.remove('pulse-focus');
    void firstMark.offsetWidth;
    firstMark.classList.add('pulse-focus');
  }
}

// Filter and Render Issues
function renderIssuesList() {
  const container = document.getElementById('issuesGrid');
  const countBadge = document.getElementById('issuesCountBadge');
  const currentFilterTitle = document.getElementById('currentFilterTitle');
  if (!container) return;

  let filtered = AppState.db.issues.slice();

  // Toggle Categories Section ("middle components") visibility when searching
  const isSearching = !!AppState.searchQuery.trim();
  const catSection = document.getElementById('categoriesSection') || document.querySelector('.categories-section');
  if (catSection) {
    catSection.style.display = isSearching ? 'none' : '';
  }
  if (typeof renderQuickAccessBar === 'function') renderQuickAccessBar();

  // Category filter
  if (AppState.selectedCategory !== 'all') {
    filtered = filtered.filter(i => issueMatchesCategory(i, AppState.selectedCategory));
    const cat = AppState.db.categories.find(c => c.id === AppState.selectedCategory);
    if (currentFilterTitle && cat) {
      currentFilterTitle.textContent = isSearching ? `${cat.name} (Search)` : cat.name;
    }
  } else {
    if (currentFilterTitle) currentFilterTitle.textContent = isSearching ? 'Search Results' : 'All Issues & SOPs';
  }

  // Search query filter
  if (AppState.searchQuery.trim()) {
    filtered = filtered.filter(i => issueMatchesSearch(i, AppState.searchQuery));
  }

  // Urgency filter
  if (AppState.selectedUrgency && AppState.selectedUrgency !== 'all') {
    filtered = filtered.filter(i => {
      const itemUrg = i.shopUrgency || (i.categoryId === 'accidents' ? 'towing_accident' : (i.categoryId === 'fleet_instructions' || i.categoryId === 'truck_anatomy' ? 'routine_sop' : 'urgent_shop'));
      return itemUrg === AppState.selectedUrgency;
    });
  }

  if (countBadge) {
    countBadge.textContent = `${filtered.length} found`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 48px 20px; background: var(--bg-card); border-radius: 14px; border: 1px dashed var(--border-color); box-shadow: var(--shadow-sm);">
        <div style="color: var(--text-muted); margin-bottom: 12px;">${Icons.search}</div>
        <h3 style="font-size: 1.1rem; margin-bottom: 8px; color: var(--text-main);">No issues found</h3>
        <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 16px;">Try adjusting your search terms or urgency filter.</p>
        <button class="btn btn-secondary btn-sm" onclick="resetFilters()">Show All Issues</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(issue => {
    const category = AppState.db.categories.find(c => c.id === issue.categoryId) || { name: 'General', color: 'blue' };

    const searchMatches = isSearching ? findSearchMatchInfo(issue, AppState.searchQuery) : [];
    const nonTitleMatch = searchMatches ? searchMatches.find(m => m.field !== 'title') : null;

    let searchMatchCallout = '';
    if (isSearching && nonTitleMatch) {
      searchMatchCallout = `
        <div class="card-search-match-callout" title="Search matched in: ${escapeHtml(nonTitleMatch.location)}">
          <div class="search-match-badge-loc">
            <span class="search-match-icon">${nonTitleMatch.icon}</span>
            <span>Matched in: <strong>${escapeHtml(nonTitleMatch.location)}</strong></span>
          </div>
          <div class="search-match-text-snippet">
            "${nonTitleMatch.highlighted}"
          </div>
        </div>
      `;
    }

    const renderedTitle = isSearching 
      ? highlightSearchTerms(issue.title, AppState.searchQuery)
      : escapeHtml(issue.title);

    let thumbHtml = '';
    if (issue.images && issue.images.length > 0) {
      const allAtts = issue.images.map(getAttachmentObj);
      const imgAtts = allAtts.filter(isImageAttachment);
      const docAtts = allAtts.filter(a => !isImageAttachment(a));

      let thumbs = '';
      if (imgAtts.length > 0) {
        thumbs = imgAtts.slice(0, 4).map((img, idx) => {
          const url = img.url;
          const caption = img.caption;
          return `
            <img src="${url}" class="issue-thumb" onclick="event.stopPropagation(); openLightbox('${issue.id}', ${idx})" alt="${escapeHtml(caption || 'Preview')}" title="${escapeHtml(caption ? caption + ' (Click to enlarge)' : 'Click to enlarge')}" />
          `;
        }).join('');
      }

      let docThumbs = '';
      if (docAtts.length > 0) {
        docThumbs = docAtts.slice(0, 4).map(doc => {
          const badge = getFileBadgeInfo(doc.type);
          const originalIdx = issue.images.findIndex(x => getAttachmentUrl(x) === doc.url);
          const idxToUse = originalIdx !== -1 ? originalIdx : 0;
          return `
            <div class="issue-thumb issue-thumb-file ${badge.colorClass}" onclick="event.stopPropagation(); viewAttachmentDoc('${issue.id}', ${idxToUse})" title="${escapeHtml(doc.name || 'Document')} (Click to view)">
              <span class="thumb-file-icon">${badge.icon}</span>
              <span class="thumb-file-ext">${badge.ext}</span>
            </div>
          `;
        }).join('');
      }

      if (thumbs || docThumbs) {
        thumbHtml = `
          <div class="issue-thumb-gallery">
            ${thumbs}
            ${docThumbs}
          </div>
        `;
      }
    }

    let highlightsHtml = '';
    if (issue.symptoms && issue.symptoms.length > 0) {
      highlightsHtml = `
        <div class="issue-highlights">
          <ul style="list-style-type: none; padding-left: 0; margin: 0;">
            ${issue.symptoms.slice(0, 2).map(s => `
              <li style="display: flex; gap: 6px; margin-bottom: 4px; font-size: 0.86rem; color: var(--text-muted); line-height: 1.45;">
                <span style="color: #38bdf8; flex-shrink: 0;">•</span>
                <span>${isSearching ? highlightSearchTerms(s, AppState.searchQuery) : escapeHtml(s)}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
    } else if (hasInstructions(issue.driverSteps)) {
      const text = getInstructionsText(issue.driverSteps);
      const lines = text.split(/\r?\n/).map(l => cleanInstructionLine(l)).filter(Boolean).slice(0, 3);
      highlightsHtml = `
        <div class="issue-highlights">
          <ul style="list-style-type: none; padding-left: 0; margin: 0;">
            ${lines.map(l => `
              <li style="display: flex; gap: 6px; margin-bottom: 4px; font-size: 0.86rem; color: var(--text-muted); line-height: 1.45;">
                <span style="color: #38bdf8; flex-shrink: 0;">•</span>
                <span style="overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${isSearching ? highlightSearchTerms(l, AppState.searchQuery) : escapeHtml(l)}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
    } else if (issue.notes && issue.notes.trim()) {
      highlightsHtml = `
        <div class="issue-highlights">
          <p style="margin: 0; font-size: 0.86rem; color: var(--text-muted); line-height: 1.45; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;">
            ${isSearching ? highlightSearchTerms(issue.notes.trim(), AppState.searchQuery) : escapeHtml(issue.notes.trim())}
          </p>
        </div>
      `;
    }

    const stepsBadgeText = hasInstructions(issue.driverSteps)
      ? 'Driver Instructions' 
      : (issue.images && issue.images.length > 0 ? 'Visual Schematic' : 'Reference SOP');

    return `
      <div class="issue-card" onclick="openIssueDetail('${issue.id}')">
        <div class="issue-top-bar">
          <span class="issue-cat-badge" style="color: var(--freightliner-${category.color || 'blue'});">
            ${escapeHtml(category.name)}
          </span>
          ${issue.dashCodes ? `<span class="dash-code-tag">${isSearching ? highlightSearchTerms(issue.dashCodes, AppState.searchQuery) : escapeHtml(issue.dashCodes)}</span>` : ''}
        </div>

        <h3 class="issue-title">${renderedTitle}</h3>

        ${searchMatchCallout}

        ${highlightsHtml}
        ${thumbHtml}

        <div class="issue-actions">
          <span style="font-size: 0.75rem; color: #64748b;">${stepsBadgeText}</span>
          <div style="display: flex; gap: 6px; margin-left: auto;">
            <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); openEditModal('${issue.id}')" title="Edit">
              ${Icons.edit}
            </button>
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); openIssueDetail('${issue.id}')">
              View Guide →
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Reset all search & filters
function resetFilters() {
  AppState.selectedCategory = 'all';
  AppState.selectedUrgency = 'all';
  AppState.searchQuery = '';
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('searchClearBtn');
  if (clearBtn) clearBtn.style.display = 'none';
  const catSection = document.getElementById('categoriesSection') || document.querySelector('.categories-section');
  if (catSection) catSection.style.display = '';
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();
}

// ========================================================
// Quick-Access Bar (Pinned & Recently Viewed Guides)
// ========================================================
const PINNED_STORAGE_KEY = 'fleetops_pinned_issues_v1';
const RECENT_STORAGE_KEY = 'fleetops_recent_issues_v1';
const DEFAULT_PINNED_IDS = [
  'sop-pre-trip-inspection',
  'sop-ryder-swap',
  'issue-1794507888582', // Coolant leak
  'issue-1797955519701', // DVIR
  'issue-1794148523580', // Freightliner Oil
  'links-pdf-tools'      // Useful Websites & PDF Tools
];

function getPinnedIds() {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return DEFAULT_PINNED_IDS.slice();
}

function savePinnedIds(ids) {
  try {
    localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(ids.slice(0, 8)));
  } catch (e) {}
}

function getRecentIds() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

function recordRecentIssue(issueId) {
  if (!issueId) return;
  try {
    const next = [issueId, ...getRecentIds().filter(id => id !== issueId)].slice(0, 6);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

function togglePinIssue(issueId, event) {
  if (event) event.stopPropagation();
  const current = getPinnedIds();
  const isPinned = current.includes(issueId);
  const next = isPinned ? current.filter(id => id !== issueId) : [issueId, ...current];
  savePinnedIds(next);
  renderQuickAccessBar();
  const btn = document.getElementById('detailPinBtn');
  if (btn) {
    btn.classList.toggle('pinned', !isPinned);
    btn.innerHTML = !isPinned ? 'Pinned' : 'Pin';
  }
  showToast(!isPinned ? 'Pinned to Quick Access bar!' : 'Removed from Quick Access bar', 'info');
}

function renderQuickAccessBar() {
  const bar = document.getElementById('quickAccessBar');
  if (!bar) return;
  const issues = (AppState.db && Array.isArray(AppState.db.issues)) ? AppState.db.issues : [];
  if (issues.length === 0) {
    bar.innerHTML = '';
    return;
  }

  const pinnedIds = getPinnedIds();
  const recentIds = getRecentIds();
  const combined = [];

  for (const id of pinnedIds) {
    const found = issues.find(i => i.id === id);
    if (found && !combined.some(x => x.id === found.id)) {
      combined.push({ id: found.id, title: found.title, pinned: true });
    }
  }
  for (const id of recentIds) {
    if (combined.length >= 6) break;
    const found = issues.find(i => i.id === id);
    if (found && !combined.some(x => x.id === found.id)) {
      combined.push({ id: found.id, title: found.title, pinned: false });
    }
  }

  const items = combined.slice(0, 6);
  if (items.length === 0) {
    bar.innerHTML = '';
    return;
  }

  const pinSvg = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
  const clockSvg = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`;

  bar.innerHTML = `
    <span class="quick-access-label">Quick Access</span>
    ${items.map(item => `
      <button type="button" class="quick-access-pill ${item.pinned ? 'is-pinned' : ''}" onclick="openIssueDetail('${item.id}')" title="${escapeHtml(item.title)}">
        <span class="qa-icon">${item.pinned ? pinSvg : clockSvg}</span>
        <span>${escapeHtml(item.title)}</span>
      </button>
    `).join('')}
  `;
}

// Open Issue Detail Modal
function openIssueDetail(issueId) {
  const issue = AppState.db.issues.find(i => i.id === issueId);
  if (!issue) return;

  AppState.currentIssue = issue;
  recordRecentIssue(issueId);
  renderQuickAccessBar();
  const isPinned = getPinnedIds().includes(issueId);

  const modal = document.getElementById('detailModal');
  const modalContent = document.getElementById('detailModalContent');
  if (!modal || !modalContent) return;

  const category = AppState.db.categories.find(c => c.id === issue.categoryId) || { name: 'General', color: 'blue' };
  const urg = (issue.shopUrgency && issue.shopUrgency !== 'not_mentioned') ? URGENCY_CONFIG[issue.shopUrgency] : null;

  const searchQ = (AppState.searchQuery || '').trim();
  const isSearching = Boolean(searchQ);
  const searchMatches = isSearching ? findSearchMatchInfo(issue, searchQ) : [];

  let searchBannerHtml = '';
  if (isSearching && searchMatches.length > 0) {
    const locNames = Array.from(new Set(searchMatches.map(m => m.location))).join(' • ');
    searchBannerHtml = `
      <div class="modal-search-match-banner">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span style="font-size: 1.1rem;">🔍</span>
          <span style="font-size: 0.85rem; color: var(--text-muted);">
            Search &ldquo;<strong style="color: var(--text-main);">${escapeHtml(searchQ)}</strong>&rdquo; matched in:
            <strong style="color: #f59e0b;">${escapeHtml(locNames)}</strong>
          </span>
        </div>
        <button type="button" class="btn-jump-match" onclick="jumpToFirstSearchMatch(event)" title="Scroll directly to the highlighted match">
          Jump to Highlight ↓
        </button>
      </div>
    `;
  }

  modalContent.innerHTML = `
    ${searchBannerHtml}

    <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 4px;">
      <span style="font-size: 0.85rem; color: #94a3b8; font-weight: 600;">
        Category: <strong style="color: var(--freightliner-${category.color || 'blue'});">${escapeHtml(category.name)}</strong>
      </span>
      <button type="button" id="detailPinBtn" class="btn-pin-issue ${isPinned ? 'pinned' : ''}" onclick="togglePinIssue('${issue.id}', event)" title="Pin or unpin this guide in the Quick Access bar">
        ${isPinned ? 'Pinned' : 'Pin'}
      </button>
    </div>

    <div>
      <h1 style="font-size: 1.45rem; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">${isSearching ? highlightSearchTerms(issue.title, searchQ) : escapeHtml(issue.title)}</h1>
    </div>

    ${issue.dashCodes ? `
      <div class="detail-fault-codes-box">
        <span style="color: #f59e0b; font-size: 1.25rem;">⚠️</span>
        <div>
          <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Dashboard Fault Code / Warning Light:</div>
          <div style="font-family: var(--font-mono); font-size: 0.95rem; color: #0284c7; font-weight: 600;">${isSearching ? highlightSearchTerms(issue.dashCodes, searchQ) : escapeHtml(issue.dashCodes)}</div>
        </div>
      </div>
    ` : ''}

    <!-- Driver Instructions -->
    ${hasInstructions(issue.driverSteps) ? `
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
          <h3 style="font-size: 1.1rem; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
            <span>📋</span> Driver Instructions:
          </h3>
          <button class="btn-copy-icon" onclick="copyInstructions('${issue.id}', this)" title="Copy instructions">
            ${Icons.copy}
          </button>
        </div>

        <div class="instructions-text-box">${renderRichTextWithMedia(getInstructionsText(issue.driverSteps), isSearching ? searchQ : '')}</div>
      </div>
    ` : ''}

    <!-- Observed Symptoms -->
    ${(issue.symptoms && issue.symptoms.length > 0) ? `
      <div class="detail-symptoms-box">
        <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
          🔍 Observed Symptoms:
        </div>
        <ul style="padding-left: 18px; margin: 0; color: var(--text-main); font-size: 0.9rem; line-height: 1.6;">
          ${issue.symptoms.map(s => `<li>${isSearching ? highlightSearchTerms(s, searchQ) : escapeHtml(s)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    <!-- Additional Notes & Specifications -->
    ${(issue.notes && issue.notes.trim().length > 0) ? `
      <div class="detail-symptoms-box">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; display: flex; align-items: center; gap: 6px;">
            <span>📝</span> Additional Notes & Technical Specs:
          </div>
          <button class="btn-copy-icon" onclick="copyNotes('${issue.id}', this)" title="Copy text">
            ${Icons.copy}
          </button>
        </div>
        <div style="white-space: pre-wrap; color: var(--text-main); font-size: 0.92rem; line-height: 1.6;">${renderRichTextWithMedia(issue.notes, isSearching ? searchQ : '')}</div>
      </div>
    ` : ''}

    <!-- Photos & Files -->
    <div>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <h3 style="font-size: 1.05rem; font-weight: 700; display: flex; align-items: center; gap: 8px;">
          <span>🖼️</span> Photos & Files (${(issue.images && issue.images.length) || 0})
        </h3>
        <button class="btn btn-secondary btn-sm" id="detailAttachToggleBtn" onclick="toggleDetailDropzone()" title="Attach photos or files">
          ${Icons.image} + Photos & Files
        </button>
      </div>

      <!-- Drag & Drop / Paste Dropzone -->
      <div id="detailDropzoneWrap" style="${(!issue.images || issue.images.length === 0) ? 'display: block;' : 'display: none;'} margin-bottom: 14px;">
        <div id="detailImageDropzone" class="image-dropzone" tabindex="0" title="Click to browse or drag & drop files here (Ctrl+V to paste)">
          <div style="color: #38bdf8; margin-bottom: 6px;">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <div style="font-weight: 600; font-size: 0.95rem; color: var(--text-main);">Drag & drop photos or files here, or click to browse</div>
          <div style="color: var(--text-muted); font-size: 0.78rem; margin-top: 5px;">Supports PDF, Word, Excel, CSV, Text, ZIP, JPG, PNG, WEBP, SVG and instant paste (Ctrl+V)</div>
          <input type="file" id="detailFileInput" accept="*/*" multiple style="display: none;" />
        </div>
      </div>

      ${(() => {
        if (!issue.images || issue.images.length === 0) {
          return '';
        }

        const allAtts = issue.images.map(getAttachmentObj);
        const imgAtts = allAtts.filter(isImageAttachment);
        const docAtts = allAtts.filter(a => !isImageAttachment(a));

        let html = '';

        if (imgAtts.length > 0) {
          html += `
            <div class="detail-photo-grid" style="margin-bottom: ${docAtts.length > 0 ? '14px' : '0'};">
              ${imgAtts.map((img, idx) => {
                const url = img.url;
                const cap = (img.caption || '').trim();
                const hasRealCaption = cap && cap.toLowerCase() !== 'image' && cap.toLowerCase() !== 'photo' && cap.toLowerCase() !== 'photo attachment';
                return `
                  <div class="detail-photo-card" onclick="openLightbox('${issue.id}', ${idx})" title="${escapeHtml(hasRealCaption ? cap + ' (Click to enlarge)' : 'Click to enlarge')}">
                    <div class="detail-photo-thumb">
                      <img src="${url}" alt="${escapeHtml(hasRealCaption ? cap : 'Photo')}" />
                    </div>
                    ${hasRealCaption ? `
                      <div class="detail-photo-caption">
                        <span class="detail-caption-text">${isSearching ? highlightSearchTerms(cap, searchQ) : escapeHtml(cap)}</span>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }

        if (docAtts.length > 0) {
          html += `
            <div class="detail-doc-list">
              ${docAtts.map(doc => {
                const badge = getFileBadgeInfo(doc.type);
                const sizeText = formatFileSize(doc.size);
                const originalIdx = issue.images.findIndex(x => getAttachmentUrl(x) === doc.url);
                return `
                  <div class="detail-file-card" onclick="viewAttachmentDoc('${issue.id}', ${originalIdx})" title="Click to view file">
                    <div class="file-card-icon-badge ${badge.colorClass}">
                      <span class="file-icon-symbol">${badge.icon}</span>
                      <span class="file-ext-tag">${badge.ext}</span>
                    </div>
                    <div class="detail-file-info">
                      <div class="detail-file-title" title="${escapeHtml(doc.name)}">${isSearching ? highlightSearchTerms(doc.name, searchQ) : escapeHtml(doc.name)}</div>
                      ${doc.caption ? `<div class="detail-file-caption">${isSearching ? highlightSearchTerms(doc.caption, searchQ) : escapeHtml(doc.caption)}</div>` : ''}
                      <div class="detail-file-meta">${sizeText ? sizeText : (badge.label + ' File')}</div>
                    </div>
                    <div class="detail-file-actions">
                      <button type="button" class="btn btn-primary btn-sm" title="View document in full preview" onclick="event.stopPropagation(); viewAttachmentDoc('${issue.id}', ${originalIdx})">
                        View 👁️
                      </button>
                      <button type="button" class="btn btn-secondary btn-sm" title="Open document in new browser tab" onclick="event.stopPropagation(); openDocInNewTab('${issue.id}', ${originalIdx})">
                        New Tab ↗
                      </button>
                      <button type="button" class="btn btn-secondary btn-sm" title="Download file to device" onclick="event.stopPropagation(); downloadAttachmentDoc('${issue.id}', ${originalIdx})">
                        Download ⬇
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }

        return html;
      })()}
    </div>
  `;

  // Update Footer buttons
  const modalFooter = document.getElementById('detailModalFooter');
  if (modalFooter) {
    modalFooter.innerHTML = `
      <button class="btn btn-outline-danger btn-sm" onclick="deleteIssue('${issue.id}')" style="margin-right: auto;">
        ${Icons.trash} Delete
      </button>
      <button class="btn btn-secondary btn-sm" onclick="openEditModal('${issue.id}')">
        ${Icons.edit} Edit Issue
      </button>
      <button class="btn btn-primary btn-sm" onclick="closeModal('detailModal')">
        Close
      </button>
    `;
  }

  openModal('detailModal');
  initDetailDropzone();
  if (typeof hydrateYouTubeTitles === 'function') hydrateYouTubeTitles(modalContent);

  if (isSearching && searchMatches.length > 0) {
    setTimeout(() => {
      const firstMark = modalContent.querySelector('mark.search-match-highlight');
      if (firstMark) {
        firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstMark.classList.remove('pulse-focus');
        void firstMark.offsetWidth;
        firstMark.classList.add('pulse-focus');
      }
    }, 280);
  }
}

function copyInstructions(issueId, btnEl = null) {
  const issue = AppState.db.issues.find(i => i.id === issueId);
  if (!issue || !issue.driverSteps) return;
  const text = getInstructionsText(issue.driverSteps);
  copyTextToClipboard(text, btnEl);
}

function copyNotes(issueId, btnEl = null) {
  const issue = AppState.db.issues.find(i => i.id === issueId);
  if (!issue || !issue.notes) return;
  copyTextToClipboard(issue.notes, btnEl);
}

function copyTextToClipboard(text, btnEl = null) {
  if (!text) {
    showToast('Text is empty', 'error');
    return;
  }
  const cleanText = text.trim();

  const showFeedback = () => {
    showToast('Copied to clipboard!', 'success');
    if (btnEl) {
      btnEl.classList.add('copied');
      const origHtml = btnEl.innerHTML;
      btnEl.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
      setTimeout(() => {
        btnEl.classList.remove('copied');
        btnEl.innerHTML = origHtml;
      }, 1500);
    }
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cleanText)
      .then(showFeedback)
      .catch(() => fallbackCopy(cleanText, showFeedback));
  } else {
    fallbackCopy(cleanText, showFeedback);
  }
}

function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    if (cb) cb();
    else showToast('Copied to clipboard!', 'success');
  } catch (err) {
    showToast('Failed to copy text', 'error');
  }
  document.body.removeChild(ta);
}

// Add / Edit Modal Logic & Dynamic Field Management
const FORM_FIELD_CONFIG = [
  { id: 'shopUrgency', name: 'Shop Urgency / Action Level', icon: '🚨', wrapperId: 'fieldWrapper_shopUrgency', inputId: 'editShopUrgency' },
  { id: 'dashCodes', name: 'Dashboard Fault Code', icon: '⚠️', wrapperId: 'fieldWrapper_dashCodes', inputId: 'editDashCodes' },
  { id: 'driverSteps', name: 'Driver Instructions', icon: '📋', wrapperId: 'fieldWrapper_driverSteps', inputId: 'editDriverSteps' },
  { id: 'symptoms', name: 'Observed Symptoms', icon: '🔍', wrapperId: 'fieldWrapper_symptoms', inputId: 'editSymptoms' },
  { id: 'notes', name: 'Additional Notes & Specs', icon: '📝', wrapperId: 'fieldWrapper_notes', inputId: 'editNotes' },
  { id: 'images', name: 'Photos & Files', icon: '🖼️', wrapperId: 'fieldWrapper_images' }
];

let activeFormFields = new Set(['dashCodes', 'driverSteps', 'symptoms', 'images']);

function syncFormFieldsVisibility() {
  FORM_FIELD_CONFIG.forEach(field => {
    const wrapper = document.getElementById(field.wrapperId);
    const chk = document.getElementById(`chkField_${field.id}`);
    const isActive = activeFormFields.has(field.id);

    if (wrapper) {
      if (isActive) {
        wrapper.classList.remove('is-hidden');
      } else {
        wrapper.classList.add('is-hidden');
      }
    }

    if (chk) {
      chk.checked = isActive;
    }
  });

  // Render "+ Add Field" dropdown options (only for inactive fields)
  const addDropdown = document.getElementById('addFieldDropdownMenu');
  if (addDropdown) {
    const inactiveFields = FORM_FIELD_CONFIG.filter(f => !activeFormFields.has(f.id));
    if (inactiveFields.length === 0) {
      addDropdown.innerHTML = `
        <div style="padding: 10px 14px; font-size: 0.8rem; color: var(--text-muted); text-align: center;">
          All standard fields are currently active.
        </div>
      `;
    } else {
      addDropdown.innerHTML = `
        <div class="customizer-title">Add Section to Issue</div>
        ${inactiveFields.map(f => `
          <button type="button" class="add-field-option-btn" onclick="addFormField('${f.id}')">
            <span>${f.icon}</span>
            <span>${escapeHtml(f.name)}</span>
          </button>
        `).join('')}
      `;
    }
  }
}

function removeFormField(fieldId) {
  activeFormFields.delete(fieldId);

  // Clear value when removing
  const config = FORM_FIELD_CONFIG.find(f => f.id === fieldId);
  if (config && config.inputId) {
    const el = document.getElementById(config.inputId);
    if (el) el.value = '';
  }
  if (fieldId === 'images') {
    currentEditImages = [];
    renderEditImagePreviews();
  }

  syncFormFieldsVisibility();
  showToast(`${config ? config.name : 'Field'} removed`, 'info');
}

function addFormField(fieldId) {
  activeFormFields.add(fieldId);
  syncFormFieldsVisibility();
  closeFieldDropdowns();

  // Auto focus input and smoothly scroll modal-body to show the new field
  const config = FORM_FIELD_CONFIG.find(f => f.id === fieldId);
  if (config && config.inputId) {
    setTimeout(() => {
      const el = document.getElementById(config.inputId);
      const modalBody = document.querySelector('#editModal .modal-body');
      if (el) {
        try {
          el.focus({ preventScroll: true });
        } catch (err) {
          el.focus();
        }
      }
      if (modalBody) {
        modalBody.scrollTo({
          top: modalBody.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 60);
  }

  showToast(`${config ? config.name : 'Field'} added`, 'success');
}

let isCustomizeMode = false;

function toggleCustomizeMode() {
  isCustomizeMode = !isCustomizeMode;
  const modal = document.getElementById('editModal');
  const btn = document.getElementById('btnCustomizeFields');

  if (modal) {
    if (isCustomizeMode) {
      modal.classList.add('customize-mode-active');
    } else {
      modal.classList.remove('customize-mode-active');
    }
  }

  if (btn) {
    if (isCustomizeMode) {
      btn.className = 'btn btn-primary btn-sm';
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        <span>Done Customizing</span>
      `;
      btn.title = 'Finish customizing form fields';
    } else {
      btn.className = 'btn btn-secondary btn-sm';
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        <span>Customize Fields</span>
      `;
      btn.title = 'Customize which fields are shown in this form';
    }
  }

  if (!isCustomizeMode) {
    closeFieldDropdowns();
  }
}

function resetCustomizeMode() {
  isCustomizeMode = false;
  const modal = document.getElementById('editModal');
  if (modal) modal.classList.remove('customize-mode-active');
  const btn = document.getElementById('btnCustomizeFields');
  if (btn) {
    btn.className = 'btn btn-secondary btn-sm';
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
      <span>Customize Fields</span>
    `;
    btn.title = 'Customize which fields are shown in this form';
  }
  closeFieldDropdowns();
}

function toggleAddFieldDropdown(e) {
  if (e) e.stopPropagation();
  const addDropdown = document.getElementById('addFieldDropdownMenu');
  if (addDropdown) {
    addDropdown.style.display = addDropdown.style.display === 'none' ? 'block' : 'none';
  }
}

function closeFieldDropdowns() {
  const addDropdown = document.getElementById('addFieldDropdownMenu');
  if (addDropdown) addDropdown.style.display = 'none';
}

// Click outside listener for dropdowns
document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown-wrapper')) {
    closeFieldDropdowns();
  }
});

let currentEditImages = [];

function openAddModal(preselectedCatId = null) {
  resetCustomizeMode();
  currentEditImages = [];
  document.getElementById('editModalTitle').textContent = 'Add New Issue';
  document.getElementById('editIssueId').value = '';
  document.getElementById('editTitle').value = '';
  document.getElementById('editDashCodes').value = '';
  document.getElementById('editSymptoms').value = '';
  document.getElementById('editDriverSteps').value = '';
  const notesEl = document.getElementById('editNotes');
  if (notesEl) notesEl.value = '';
  const targetCatId = preselectedCatId || (AppState.selectedCategory !== 'all' ? AppState.selectedCategory : 'engine');
  const shopUrgEl = document.getElementById('editShopUrgency');
  if (shopUrgEl) {
    if (targetCatId === 'accidents') {
      shopUrgEl.value = 'towing_accident';
    } else if (targetCatId === 'fleet_instructions' || targetCatId === 'truck_anatomy') {
      shopUrgEl.value = 'routine_sop';
    } else {
      shopUrgEl.value = 'urgent_shop';
    }
  }

  activeFormFields = new Set(['dashCodes', 'driverSteps', 'symptoms', 'images']);
  syncFormFieldsVisibility();

  populateCategorySelect(targetCatId);
  renderEditImagePreviews();

  openModal('editModal');
}

function openEditModal(issueId) {
  const issue = AppState.db.issues.find(i => i.id === issueId);
  if (!issue) return;

  resetCustomizeMode();
  closeModal('detailModal');
  currentEditImages = issue.images ? issue.images.map(img => getImageObj(img)) : [];

  document.getElementById('editModalTitle').textContent = 'Edit Issue';
  document.getElementById('editIssueId').value = issue.id;
  document.getElementById('editTitle').value = issue.title || '';
  document.getElementById('editDashCodes').value = issue.dashCodes || '';
  document.getElementById('editSymptoms').value = (issue.symptoms || []).join('\n');
  document.getElementById('editDriverSteps').value = getInstructionsText(issue.driverSteps);
  const notesEl = document.getElementById('editNotes');
  if (notesEl) notesEl.value = issue.notes || '';
  const shopUrgEl = document.getElementById('editShopUrgency');
  if (shopUrgEl) {
    shopUrgEl.value = (issue.shopUrgency && issue.shopUrgency !== 'not_mentioned')
      ? issue.shopUrgency
      : (issue.categoryId === 'accidents' ? 'towing_accident' : (issue.categoryId === 'fleet_instructions' || issue.categoryId === 'truck_anatomy' ? 'routine_sop' : 'urgent_shop'));
  }

  activeFormFields = new Set();
  if (issue.shopUrgency && issue.shopUrgency !== 'not_mentioned') {
    activeFormFields.add('shopUrgency');
  }
  if (issue.dashCodes && issue.dashCodes.trim()) {
    activeFormFields.add('dashCodes');
  }
  if (hasInstructions(issue.driverSteps)) {
    activeFormFields.add('driverSteps');
  }
  if (issue.symptoms && issue.symptoms.length > 0) {
    activeFormFields.add('symptoms');
  }
  if (issue.images && issue.images.length > 0) {
    activeFormFields.add('images');
  }
  if (issue.notes && issue.notes.trim()) {
    activeFormFields.add('notes');
  }

  if (activeFormFields.size === 0) {
    activeFormFields.add('shopUrgency');
    activeFormFields.add('driverSteps');
    activeFormFields.add('images');
  }

  syncFormFieldsVisibility();

  populateCategorySelect(issue.categoryId);
  renderEditImagePreviews();

  openModal('editModal');
}

function populateCategorySelect(selectedId) {
  const sel = document.getElementById('editCategorySelect');
  if (!sel) return;
  ensureRequiredCategories(AppState.db);
  sel.innerHTML = AppState.db.categories.map(c => `
    <option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${escapeHtml(c.name)}</option>
  `).join('');
}

function syncCurrentEditImageCaptionsFromInputs() {
  currentEditImages.forEach((img, idx) => {
    const input = document.getElementById(`imgCaptionInput_${idx}`);
    if (input) {
      const val = input.value.trim();
      const cleanVal = (val.toLowerCase() === 'image' || val.toLowerCase() === 'photo' || val.toLowerCase() === 'photo attachment') ? '' : val;
      if (typeof img === 'object') {
        img.caption = cleanVal;
      } else {
        currentEditImages[idx] = {
          url: img,
          caption: cleanVal
        };
      }
    }
  });
}

function moveEditImage(fromIdx, delta) {
  const toIdx = fromIdx + delta;
  if (toIdx < 0 || toIdx >= currentEditImages.length) return;

  syncCurrentEditImageCaptionsFromInputs();

  const item = currentEditImages.splice(fromIdx, 1)[0];
  currentEditImages.splice(toIdx, 0, item);

  renderEditImagePreviews();
}

let draggedImageIdx = null;

function handleImageDragStart(e, idx) {
  draggedImageIdx = idx;
  syncCurrentEditImageCaptionsFromInputs();
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  }
  const card = e.currentTarget;
  setTimeout(() => card.classList.add('is-dragging'), 0);
}

function handleImageDragOver(e, idx) {
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move';
  }
  const card = e.currentTarget;
  if (!card.classList.contains('drag-over') && draggedImageIdx !== idx) {
    card.classList.add('drag-over');
  }
}

function handleImageDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function handleImageDrop(e, targetIdx) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (draggedImageIdx === null || draggedImageIdx === targetIdx) return;

  syncCurrentEditImageCaptionsFromInputs();

  const item = currentEditImages.splice(draggedImageIdx, 1)[0];
  currentEditImages.splice(targetIdx, 0, item);
  draggedImageIdx = null;

  renderEditImagePreviews();
}

function handleImageDragEnd(e) {
  draggedImageIdx = null;
  document.querySelectorAll('.image-preview-card, .file-preview-card').forEach(c => {
    c.classList.remove('is-dragging', 'drag-over');
  });
}

function renderEditImagePreviews() {
  const container = document.getElementById('editImagePreviewGrid');
  if (!container) return;

  if (currentEditImages.length === 0) {
    container.innerHTML = '<span style="color: #64748b; font-size: 0.8rem; grid-column: 1/-1;">No photos or documents attached yet. Drag & drop files, browse, or press Ctrl+V to paste.</span>';
    return;
  }

  const total = currentEditImages.length;

  container.innerHTML = currentEditImages.map((img, idx) => {
    const item = getAttachmentObj(img);
    const url = item.url;
    let caption = (item.caption || '').trim();
    if (caption.toLowerCase() === 'image' || caption.toLowerCase() === 'photo' || caption.toLowerCase() === 'photo attachment') {
      caption = '';
    }
    const isImg = isImageAttachment(item);

    const reorderControls = total > 1 ? `
      <div class="reorder-btns-wrap">
        <button type="button" class="reorder-img-btn" onclick="moveEditImage(${idx}, -1)" title="Move left / earlier" ${idx === 0 ? 'disabled' : ''}>◀</button>
        <button type="button" class="reorder-img-btn" onclick="moveEditImage(${idx}, 1)" title="Move right / later" ${idx === total - 1 ? 'disabled' : ''}>▶</button>
      </div>
    ` : '';

    const orderBadge = total > 1 ? `
      <span class="image-order-badge" title="Drag card to reorder">
        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
        #${idx + 1}
      </span>
    ` : '';

    if (isImg) {
      return `
        <div class="image-preview-card" data-idx="${idx}" draggable="${total > 1}" 
             ondragstart="handleImageDragStart(event, ${idx})" 
             ondragover="handleImageDragOver(event, ${idx})" 
             ondragleave="handleImageDragLeave(event)" 
             ondrop="handleImageDrop(event, ${idx})" 
             ondragend="handleImageDragEnd(event)">
          <div class="image-preview-thumb-wrap">
            ${orderBadge}
            <img src="${url}" alt="Preview" onclick="openLightbox(currentEditImages, ${idx})" title="Click to view large" />
            <button type="button" class="remove-img-btn" onclick="removeEditImage(${idx})" title="Remove image">×</button>
            ${reorderControls}
          </div>
          <div class="image-preview-caption-wrap">
            <label class="image-preview-caption-label" for="imgCaptionInput_${idx}">
              Caption:
            </label>
            <input 
              type="text" 
              id="imgCaptionInput_${idx}"
              class="form-input form-input-sm image-caption-input" 
              placeholder="Add description or leave empty..." 
              value="${escapeHtml(caption)}" 
              oninput="updateImageCaption(${idx}, this.value)"
              title="Add a description or leave empty"
            />
          </div>
        </div>
      `;
    } else {
      const badge = getFileBadgeInfo(item.type);
      const sizeText = formatFileSize(item.size);
      return `
        <div class="file-preview-card" data-idx="${idx}" draggable="${total > 1}" 
             ondragstart="handleImageDragStart(event, ${idx})" 
             ondragover="handleImageDragOver(event, ${idx})" 
             ondragleave="handleImageDragLeave(event)" 
             ondrop="handleImageDrop(event, ${idx})" 
             ondragend="handleImageDragEnd(event)">
          ${orderBadge}
          <button type="button" class="remove-img-btn" onclick="removeEditImage(${idx})" title="Remove file">×</button>
          <div class="file-card-main" onclick="openAttachmentFile('${url}')" title="Click to open / view file (new tab)">
            <div class="file-card-icon-badge ${badge.colorClass}">
              <span class="file-icon-symbol">${badge.icon}</span>
              <span class="file-ext-tag">${badge.ext}</span>
            </div>
            <div class="file-card-meta">
              <div class="file-card-filename" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</div>
              <div class="file-card-filesize">${sizeText ? sizeText : badge.label + ' File'}</div>
            </div>
          </div>
          ${reorderControls}
          <div class="image-preview-caption-wrap">
            <label class="image-preview-caption-label" for="imgCaptionInput_${idx}">
              Caption:
            </label>
            <input 
              type="text" 
              id="imgCaptionInput_${idx}"
              class="form-input form-input-sm image-caption-input" 
              placeholder="Add description or leave empty..." 
              value="${escapeHtml(caption)}" 
              oninput="updateImageCaption(${idx}, this.value)"
              title="Description / purpose of this document"
            />
          </div>
        </div>
      `;
    }
  }).join('');
}

function updateImageCaption(idx, value) {
  if (currentEditImages[idx]) {
    const val = value.trim();
    const cleanVal = (val.toLowerCase() === 'image' || val.toLowerCase() === 'photo' || val.toLowerCase() === 'photo attachment') ? '' : val;
    if (typeof currentEditImages[idx] === 'object') {
      currentEditImages[idx].caption = cleanVal;
    } else {
      currentEditImages[idx] = {
        url: currentEditImages[idx],
        caption: cleanVal
      };
    }
  }
}

function removeEditImage(idx) {
  syncCurrentEditImageCaptionsFromInputs();
  currentEditImages.splice(idx, 1);
  renderEditImagePreviews();
}

// Handle Attachments (Images, PDFs, Documents, Spreadsheets, etc.) & Clipboard Paste
async function processImageFile(file) {
  if (!file) return;

  const fileName = file.name || (file.type && file.type.startsWith('image/') ? 'clipboard.png' : 'document.bin');
  const detectedType = getFileType({ name: fileName, url: '' });

  const reader = new FileReader();
  reader.onload = async (e) => {
    const base64 = e.target.result;
    let fileUrl = base64;

    if (AppState.serverMode) {
      if (AppState.serverType === 'cloudflare' && !getStoredSyncPassword()) {
        await ensureSyncPassword();
      }
      if (AppState.serverType !== 'cloudflare' || getStoredSyncPassword()) {
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: getSyncHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              fileName: fileName,
              base64: base64
            })
          });
          if (res.ok) {
            const data = await res.json();
            fileUrl = data.url;
          }
        } catch (err) {
          console.warn('Server upload failed, storing base64', err);
        }
      }
    }

    currentEditImages.push({
      url: fileUrl,
      name: fileName,
      size: file.size || 0,
      type: detectedType,
      caption: ''
    });

    renderEditImagePreviews();
    if (AppState.serverMode) {
      showToast(isImageAttachment({ type: detectedType }) ? 'Photo uploaded to project uploads/ folder!' : `Attached "${fileName}"`, 'success');
    } else {
      showToast(`Attached to browser. Run open_app.bat to auto-sync to project folder.`, 'warning');
    }
  };
  reader.readAsDataURL(file);
}

// Global Paste Event (Ctrl+V)
window.addEventListener('paste', async (e) => {
  const files = e.clipboardData && e.clipboardData.files;
  const items = e.clipboardData && e.clipboardData.items;
  if (!files && !items) return;

  const fileList = [];
  if (files && files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      fileList.push(files[i]);
    }
  } else if (items) {
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file') {
        const file = items[i].getAsFile();
        if (file) fileList.push(file);
      }
    }
  }

  if (fileList.length === 0) return; // Pure text paste, let browser handle normally

  const editModal = document.getElementById('editModal');
  const detailModal = document.getElementById('detailModal');

  if (editModal && editModal.classList.contains('active')) {
    e.preventDefault();
    if (!activeFormFields.has('images')) {
      activeFormFields.add('images');
      syncFormFieldsVisibility();
    }
    for (const file of fileList) {
      processImageFile(file);
    }
  } else if (detailModal && detailModal.classList.contains('active') && AppState.currentIssue) {
    e.preventDefault();
    await processFilesAndSaveToCurrent(fileList);
  } else if (!editModal?.classList.contains('active') && !detailModal?.classList.contains('active')) {
    openAddModal();
    setTimeout(() => {
      for (const file of fileList) {
        processImageFile(file);
      }
    }, 200);
  }
});

function initDetailDropzone() {
  const dropzone = document.getElementById('detailImageDropzone');
  const fileInput = document.getElementById('detailFileInput');
  if (!dropzone || !fileInput) return;

  dropzone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFilesAndSaveToCurrent(e.target.files);
    }
  };

  dropzone.ondragenter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.add('dragover');
  };

  dropzone.ondragover = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.add('dragover');
  };

  dropzone.ondragleave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('dragover');
  };

  dropzone.ondrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFilesAndSaveToCurrent(e.dataTransfer.files);
    }
  };

  dropzone.onpaste = (e) => {
    const files = e.clipboardData && e.clipboardData.files;
    const items = e.clipboardData && e.clipboardData.items;
    const fileList = [];
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) fileList.push(files[i]);
    } else if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file') {
          const f = items[i].getAsFile();
          if (f) fileList.push(f);
        }
      }
    }
    if (fileList.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      processFilesAndSaveToCurrent(fileList);
    }
  };

  const modal = document.getElementById('detailModal');
  if (modal) {
    modal.ondragover = (e) => {
      e.preventDefault();
      const wrap = document.getElementById('detailDropzoneWrap');
      if (wrap && wrap.style.display === 'none') {
        wrap.style.display = 'block';
        const btn = document.getElementById('detailAttachToggleBtn');
        if (btn) btn.innerHTML = `${Icons.image} − Close Upload`;
      }
    };
  }
}

function toggleDetailDropzone() {
  const wrap = document.getElementById('detailDropzoneWrap');
  const dropzone = document.getElementById('detailImageDropzone');
  const btn = document.getElementById('detailAttachToggleBtn');
  if (!wrap) return;

  const isHidden = wrap.style.display === 'none';
  if (isHidden) {
    wrap.style.display = 'block';
    dropzone?.focus();
    if (btn) btn.innerHTML = `${Icons.image} − Close Upload`;
    wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    const hasAttachments = AppState.currentIssue && AppState.currentIssue.images && AppState.currentIssue.images.length > 0;
    if (hasAttachments) {
      wrap.style.display = 'none';
      if (btn) btn.innerHTML = `${Icons.image} + Photos & Files`;
    } else {
      const fileInput = document.getElementById('detailFileInput');
      if (fileInput) fileInput.click();
    }
  }
}

async function processFilesAndSaveToCurrent(files) {
  if (!AppState.currentIssue) return;
  const fileArray = Array.from(files).filter(f => f);
  if (fileArray.length === 0) return;

  for (const file of fileArray) {
    const isImg = file.type && file.type.startsWith('image/');
    const fileName = file.name || (isImg ? `pasted_${Date.now()}.png` : 'document.bin');
    const detectedType = getFileType({ name: fileName, url: '' });

    const base64 = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

    if (!base64) continue;

    let fileUrl = base64;
    if (AppState.serverMode) {
      if (AppState.serverType === 'cloudflare' && !getStoredSyncPassword()) {
        await ensureSyncPassword();
      }
      if (AppState.serverType !== 'cloudflare' || getStoredSyncPassword()) {
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: getSyncHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ fileName: fileName, base64: base64 })
          });
          if (res.ok) {
            const data = await res.json();
            fileUrl = data.url;
          }
        } catch (err) {
          console.warn('Server upload failed, using data URL fallback', err);
        }
      }
    }

    if (!AppState.currentIssue.images) AppState.currentIssue.images = [];
    AppState.currentIssue.images.push({
      url: fileUrl,
      name: fileName,
      size: file.size || 0,
      type: detectedType,
      caption: ''
    });
  }

  const idx = AppState.db.issues.findIndex(i => i.id === AppState.currentIssue.id);
  if (idx !== -1) {
    AppState.db.issues[idx] = AppState.currentIssue;
  }

  await persistDatabase();
  openIssueDetail(AppState.currentIssue.id);
  renderIssuesList();
  const count = fileArray.length;
  if (AppState.serverMode) {
    showToast(count === 1 ? 'File saved into project uploads/ folder!' : `Saved ${count} files into project uploads/ folder!`, 'success');
  } else {
    showToast('Saved to browser. Launch open_app.bat to auto-sync files into project folder.', 'warning');
  }
}

async function processImageFileAndSaveToCurrent(file) {
  return processFilesAndSaveToCurrent([file]);
}

function triggerAttachPhoto(issueId) {
  toggleDetailDropzone();
}

// Save Add/Edit Form
async function handleSaveIssue(e) {
  e.preventDefault();

  const id = document.getElementById('editIssueId').value.trim() || ('issue-' + Date.now());
  const categoryId = document.getElementById('editCategorySelect').value;
  const title = document.getElementById('editTitle').value.trim();

  if (!title) {
    showToast('Please enter an issue title', 'error');
    return;
  }

  // Only read values from fields that are currently active
  const shopUrgency = activeFormFields.has('shopUrgency') 
    ? (document.getElementById('editShopUrgency')?.value || '') 
    : '';
  const dashCodes = activeFormFields.has('dashCodes') ? document.getElementById('editDashCodes').value.trim() : '';
  const rawDriverSteps = activeFormFields.has('driverSteps') ? document.getElementById('editDriverSteps').value.trim() : '';
  const driverSteps = rawDriverSteps ? rawDriverSteps.split(/\r?\n/) : [];
  const symptoms = activeFormFields.has('symptoms') ? document.getElementById('editSymptoms').value.split('\n').map(s => s.trim()).filter(Boolean) : [];
  syncCurrentEditImageCaptionsFromInputs();
  const images = activeFormFields.has('images') 
    ? currentEditImages.map(img => {
        const item = getAttachmentObj(img);
        const u = item.url;
        const c = (item.caption || '').trim();
        const cleanCaption = (c.toLowerCase() === 'image' || c.toLowerCase() === 'photo' || c.toLowerCase() === 'photo attachment') ? '' : c;
        const n = item.name || '';
        const s = item.size || 0;
        const t = item.type || getFileType(item);
        
        // If it's a document/file (PDF, doc, sheet, zip, etc.), preserve full metadata
        if (t !== 'image') {
          return { url: u, name: n, size: s, type: t, caption: cleanCaption };
        }
        // For images: preserve caption only if present and non-empty
        if (cleanCaption) {
          return { url: u, caption: cleanCaption, name: n, type: 'image' };
        }
        return u;
      })
    : [];
  const notesEl = document.getElementById('editNotes');
  const notes = activeFormFields.has('notes') && notesEl ? notesEl.value.trim() : '';

  const existingIdx = AppState.db.issues.findIndex(i => i.id === id);

  const issueData = {
    id,
    categoryId,
    title,
    shopUrgency,
    dashCodes,
    symptoms,
    driverSteps,
    images,
    notes,
    updatedAt: new Date().toISOString()
  };

  if (existingIdx >= 0) {
    AppState.db.issues[existingIdx] = { ...AppState.db.issues[existingIdx], ...issueData };
    showToast('Issue updated successfully', 'success');
  } else {
    AppState.db.issues.unshift(issueData);
    showToast('New issue added to library!', 'success');
  }

  await persistDatabase();
  closeModal('editModal');
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();

  if (AppState.currentIssue && AppState.currentIssue.id === id) {
    openIssueDetail(id);
  }
}

// Trash / Recycle Bin Management
function getTrashList() {
  try {
    const raw = localStorage.getItem('freightliner_trash');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  if (Array.isArray(AppState.db.trash)) return AppState.db.trash;
  return [];
}

function saveTrashList(list) {
  try {
    localStorage.setItem('freightliner_trash', JSON.stringify(list));
  } catch (e) {}
  AppState.db.trash = list;
  updateTrashBadge();
}

function updateTrashBadge() {
  const badge = document.getElementById('trashCountBadge');
  if (!badge) return;
  const count = getTrashList().length;
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

// Delete Issue (Soft-delete to Trash)
async function deleteIssue(issueId) {
  const issueToDelete = AppState.db.issues.find(i => i.id === issueId);
  if (!issueToDelete) return;

  if (!confirm(`Are you sure you want to move "${issueToDelete.title}" to the Trash? You can restore it anytime.`)) return;

  // Add to trash list (most recent first)
  const trash = getTrashList().filter(t => t.id !== issueId);
  trash.unshift({
    ...issueToDelete,
    deletedAt: new Date().toISOString()
  });
  saveTrashList(trash);

  // Remove from active issues
  AppState.db.issues = AppState.db.issues.filter(i => i.id !== issueId);
  await persistDatabase();

  closeModal('detailModal');
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();
  showToast('Issue moved to Trash. Click 🗑️ to restore.', 'info');
}

function openTrashModal() {
  renderTrashList();
  openModal('trashModal');
}

function renderTrashList() {
  const container = document.getElementById('trashItemsList');
  const emptyState = document.getElementById('trashEmptyState');
  const emptyTrashBtn = document.getElementById('btnEmptyTrash');
  if (!container) return;

  const trash = getTrashList();

  if (trash.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (emptyTrashBtn) emptyTrashBtn.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (emptyTrashBtn) emptyTrashBtn.style.display = 'inline-flex';

  container.innerHTML = trash.map(item => {
    const category = AppState.db.categories.find(c => c.id === item.categoryId) || { name: 'General', color: 'blue' };
    const dateStr = item.deletedAt ? formatDeletedDate(item.deletedAt) : 'Recently';

    return `
      <div class="trash-item-card">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
            <span class="issue-cat-badge" style="color: var(--freightliner-${category.color || 'blue'}); font-size: 0.72rem;">
              ${escapeHtml(category.name)}
            </span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(dateStr)}</span>
          </div>
          <div class="trash-item-title">${escapeHtml(item.title)}</div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          <button class="btn btn-secondary btn-sm" onclick="restoreIssue('${item.id}')" title="Restore this issue back to library">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
            <span>Restore</span>
          </button>
          <button class="btn btn-outline-danger btn-sm" onclick="permanentlyDeleteFromTrash('${item.id}')" title="Delete permanently">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function formatDeletedDate(isoStr) {
  try {
    const d = new Date(isoStr);
    const diffMs = Date.now() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Deleted just now';
    if (diffMins < 60) return `Deleted ${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Deleted ${diffHours}h ago`;
    return `Deleted ${d.toLocaleDateString()}`;
  } catch (e) {
    return 'Deleted';
  }
}

async function restoreIssue(issueId) {
  const trash = getTrashList();
  const item = trash.find(t => t.id === issueId);
  if (!item) return;

  const updatedTrash = trash.filter(t => t.id !== issueId);
  saveTrashList(updatedTrash);

  const restoredItem = { ...item };
  delete restoredItem.deletedAt;

  const existingIdx = AppState.db.issues.findIndex(i => i.id === issueId);
  if (existingIdx >= 0) {
    AppState.db.issues[existingIdx] = restoredItem;
  } else {
    AppState.db.issues.unshift(restoredItem);
  }

  await persistDatabase();
  renderCategoryCards();
  renderUrgencyPills();
  renderIssuesList();
  renderTrashList();
  showToast(`"${restoredItem.title}" restored to library!`, 'success');
}

function permanentlyDeleteFromTrash(issueId) {
  if (!confirm('Permanently delete this issue from trash? This cannot be undone.')) return;
  const trash = getTrashList().filter(t => t.id !== issueId);
  saveTrashList(trash);
  renderTrashList();
  showToast('Issue permanently deleted', 'info');
}

function emptyTrash() {
  const trash = getTrashList();
  if (trash.length === 0) return;
  if (!confirm(`Are you sure you want to permanently delete all ${trash.length} items from the trash?`)) return;
  saveTrashList([]);
  renderTrashList();
  showToast('Trash emptied', 'info');
}

// Add New Category Modal
function openAddCategoryModal() {
  document.getElementById('newCatName').value = '';
  document.getElementById('newCatDesc').value = '';
  document.getElementById('newCatIcon').value = 'engine';
  document.getElementById('newCatColor').value = 'blue';
  openModal('categoryModal');
}

async function handleSaveCategory(e) {
  e.preventDefault();
  const name = document.getElementById('newCatName').value.trim();
  const description = document.getElementById('newCatDesc').value.trim();
  const icon = document.getElementById('newCatIcon').value;
  const color = document.getElementById('newCatColor').value;

  if (!name) {
    showToast('Please enter category name', 'error');
    return;
  }

  const id = 'cat-' + name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  if (AppState.db.categories.some(c => c.id === id)) {
    showToast('Category with this ID already exists', 'error');
    return;
  }

  AppState.db.categories.push({
    id,
    name,
    icon,
    color,
    description
  });

  await persistDatabase();
  closeModal('categoryModal');
  renderCategoryCards();
  showToast(`Category "${name}" created!`, 'success');
}

// Backup / Export / Import
function openBackupModal() {
  openModal('backupModal');
}

function exportDatabaseJSON() {
  const jsonStr = JSON.stringify(AppState.db, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `Freightliner_FleetOps_Backup_${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Backup JSON downloaded to your computer!', 'success');
}

// 1-Click Push to GitHub from Web Dashboard
let _pushNoteResolver = null;

function promptPushNote() {
  return new Promise((resolve) => {
    const modal = document.getElementById('pushNoteModal');
    const input = document.getElementById('pushNoteInput');
    if (!modal || !input) {
      resolve({ action: 'skip', message: '' });
      return;
    }
    _pushNoteResolver = resolve;
    input.value = '';
    modal.classList.add('active');
    setTimeout(() => input.focus(), 60);
    input.onkeydown = (ev) => {
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        resolvePushNoteModal('push');
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        resolvePushNoteModal('cancel');
      }
    };
  });
}

function resolvePushNoteModal(action) {
  const modal = document.getElementById('pushNoteModal');
  const input = document.getElementById('pushNoteInput');
  const message = (input ? input.value : '').trim();
  if (modal) modal.classList.remove('active');
  const resolver = _pushNoteResolver;
  _pushNoteResolver = null;
  if (resolver) resolver({ action, message });
}

async function triggerWebGitPush() {
  const btn = document.getElementById('btnGitPush');
  const originalHtml = btn ? btn.innerHTML : '';

  // Quick check if server is reachable before attempting push
  let serverAlive = false;
  try {
    const statusRes = await fetch('/api/status', { cache: 'no-store' });
    if (statusRes.ok) {
      const statusData = await statusRes.json();
      serverAlive = true;
      AppState.serverMode = true;
      AppState.serverType = statusData.mode || 'local_server';
      if (AppState.serverType === 'cloudflare') {
        updateConnectionStatus('server', 'Cloud Auto-Sync', 'Live Cloud Mode: Changes push directly to GitHub (password protected)');
      } else {
        updateConnectionStatus('server', 'Auto-Sync Active', 'Local Server Active: All edits, categories & files auto-saved to project folder');
      }
    }
  } catch (e) {
    serverAlive = false;
  }

  if (!serverAlive) {
    AppState.serverMode = false;
    updateConnectionStatus('server-error', 'Server Offline', 'Local server was closed. Double-click start_server.bat on Desktop to reconnect.');
    showToast('Local server is closed! Double-click start_server.bat on Desktop to start it, or run git_push.bat to push directly.', 'error');
    return;
  }

  if (AppState.serverType === 'cloudflare') {
    const pwd = await ensureSyncPassword();
    if (!pwd) {
      showToast('Push cancelled — password required.', 'warning');
      return;
    }
  }

  // Ask what was added/changed before pushing (Cancel / Skip Question / Push)
  const noteDecision = await promptPushNote();
  if (noteDecision.action === 'cancel') {
    return;
  }
  const commitMessage = noteDecision.action === 'push' ? noteDecision.message : '';

  try {
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="status-dot" style="background:#38bdf8;animation:pulse 1s infinite;display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;"></span> Pushing...`;
    }
    showToast('Pushing latest edits and photos to GitHub...', 'info');

    // First ensure database and offline cache are cleanly persisted to disk silently
    if (commitMessage) {
      window._pendingCommitMessage = commitMessage;
    }
    await persistDatabase(true);
    window._pendingCommitMessage = '';

    const res = await fetch('/api/git-push', {
      method: 'POST',
      headers: getSyncHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ message: commitMessage })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        showToast('✓ Successfully pushed all issues, categories & files to GitHub!', 'success');
      } else {
        showToast('Git push: ' + (data.message || 'Check terminal / token'), 'warning');
      }
    } else {
      showToast('Could not reach push server (HTTP ' + res.status + '). Double-click git_push.bat to push.', 'error');
    }
  } catch (err) {
    console.error('Git push error:', err);
    showToast('Push connection error. Double-click start_server.bat on your Desktop.', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

// 1-Click Pull from GitHub to sync changes from other computers
async function triggerWebGitPull() {
  const btn = document.getElementById('btnGitPull');
  const originalHtml = btn ? btn.innerHTML : '';

  try {
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="status-dot" style="background:#38bdf8;animation:pulse 1s infinite;display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;"></span> Pulling...`;
    }
    showToast('Checking GitHub for latest updates...', 'info');

    const res = await fetch('/api/git-pull', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        await loadFromServer();
        renderCategoryCards();
        renderUrgencyPills();
        renderIssuesList();
        showToast('✓ Successfully synced & pulled latest updates from GitHub!', 'success');
      } else {
        showToast('Git pull notice: ' + (data.message || 'Already up to date'), 'info');
      }
    } else {
      showToast('Could not reach server (HTTP ' + res.status + '). Make sure server is running.', 'error');
    }
  } catch (err) {
    console.error('Git pull error:', err);
    showToast('Pull error. Make sure local server is running.', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

function importDatabaseJSON(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data && Array.isArray(data.categories) && Array.isArray(data.issues)) {
        AppState.db = data;
        await persistDatabase();
        renderCategoryCards();
        renderUrgencyPills();
        renderIssuesList();
        closeModal('backupModal');
        showToast('Database imported successfully!', 'success');
      } else {
        showToast('Invalid backup file format', 'error');
      }
    } catch (err) {
      showToast('Error parsing JSON backup file', 'error');
    }
  };
  reader.readAsText(file);
}

// Lightbox Media & Document Viewer
let lightboxImages = [];
let lightboxCurrentIndex = 0;
let currentLightboxItem = null;

function openLightbox(source, index = 0) {
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const pdfFrame = document.getElementById('lightboxPdfFrame');
  const newTabBtn = document.getElementById('lightboxNewTabBtn');
  const downloadBtn = document.getElementById('lightboxDownloadBtn');
  if (!modal || !img) return;

  if (Array.isArray(source)) {
    lightboxImages = source.filter(isImageAttachment);
    lightboxCurrentIndex = Math.max(0, Math.min(index, lightboxImages.length - 1));
  } else if (typeof source === 'string') {
    // Check if source matches an issue in AppState.db.issues
    const issue = AppState.db && Array.isArray(AppState.db.issues)
      ? AppState.db.issues.find(i => i.id === source)
      : null;
    if (issue && Array.isArray(issue.images) && issue.images.length > 0) {
      lightboxImages = issue.images.filter(isImageAttachment);
      lightboxCurrentIndex = Math.max(0, Math.min(index, lightboxImages.length - 1));
    } else if (AppState.currentIssue && Array.isArray(AppState.currentIssue.images) && AppState.currentIssue.images.some(img => getImageUrl(img) === source)) {
      lightboxImages = AppState.currentIssue.images.filter(isImageAttachment);
      lightboxCurrentIndex = lightboxImages.findIndex(img => getImageUrl(img) === source);
      if (lightboxCurrentIndex < 0) lightboxCurrentIndex = 0;
    } else {
      lightboxImages = [source];
      lightboxCurrentIndex = 0;
    }
  } else {
    lightboxImages = [];
    lightboxCurrentIndex = 0;
  }

  if (lightboxImages.length === 0) return;

  if (pdfFrame) {
    pdfFrame.src = 'about:blank';
    pdfFrame.style.display = 'none';
  }
  img.style.display = 'block';
  if (newTabBtn) newTabBtn.style.display = 'inline-flex';
  if (downloadBtn) downloadBtn.style.display = 'inline-flex';

  updateLightboxView();
  modal.style.display = 'flex';
}

function updateLightboxView() {
  const img = document.getElementById('lightboxImg');
  const counter = document.getElementById('lightboxCounter');
  const prevBtn = document.getElementById('lightboxPrevBtn');
  const nextBtn = document.getElementById('lightboxNextBtn');
  const captionEl = document.getElementById('lightboxCaption');
  if (!img) return;

  const currentItem = lightboxImages[lightboxCurrentIndex];
  currentLightboxItem = getAttachmentObj(currentItem);
  const currentUrl = getSafeFileUrl(currentLightboxItem.url, 'image/png');
  const cap = (currentLightboxItem.caption || '').trim();
  const hasRealCap = cap && cap.toLowerCase() !== 'image' && cap.toLowerCase() !== 'photo' && cap.toLowerCase() !== 'photo attachment';

  img.src = currentUrl;
  img.alt = hasRealCap ? cap : (currentLightboxItem.name || 'Photo');

  if (captionEl) {
    if (hasRealCap) {
      captionEl.textContent = cap;
      captionEl.style.display = 'inline-flex';
    } else {
      captionEl.style.display = 'none';
      captionEl.textContent = '';
    }
  }

  const total = lightboxImages.length;
  if (counter) {
    if (total > 1) {
      counter.textContent = `${lightboxCurrentIndex + 1} / ${total}`;
      counter.style.display = 'inline-block';
    } else {
      counter.textContent = currentLightboxItem.name || 'Photo';
      counter.style.display = 'inline-block';
    }
  }

  if (prevBtn) {
    prevBtn.style.display = total > 1 ? 'flex' : 'none';
  }
  if (nextBtn) {
    nextBtn.style.display = total > 1 ? 'flex' : 'none';
  }
}

// Open Document (PDF, etc.) in Modal Viewer like a photo
function openMediaLightbox(item) {
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const pdfFrame = document.getElementById('lightboxPdfFrame');
  const counter = document.getElementById('lightboxCounter');
  const captionEl = document.getElementById('lightboxCaption');
  const prevBtn = document.getElementById('lightboxPrevBtn');
  const nextBtn = document.getElementById('lightboxNextBtn');
  const newTabBtn = document.getElementById('lightboxNewTabBtn');
  const downloadBtn = document.getElementById('lightboxDownloadBtn');
  if (!modal) return;

  currentLightboxItem = getAttachmentObj(item);
  const isImg = isImageAttachment(currentLightboxItem);
  const safeUrl = getSafeFileUrl(currentLightboxItem.url, currentLightboxItem.type === 'pdf' ? 'application/pdf' : 'application/octet-stream');

  // Arrow buttons hidden for single document preview
  if (prevBtn) prevBtn.style.display = 'none';
  if (nextBtn) nextBtn.style.display = 'none';
  if (newTabBtn) newTabBtn.style.display = 'inline-flex';
  if (downloadBtn) downloadBtn.style.display = 'inline-flex';

  if (counter) {
    counter.textContent = currentLightboxItem.name || (isImg ? 'Photo' : 'PDF Document');
    counter.style.display = 'inline-block';
  }

  if (captionEl) {
    if (currentLightboxItem.caption) {
      captionEl.textContent = currentLightboxItem.caption;
      captionEl.style.display = 'inline-flex';
    } else {
      captionEl.style.display = 'none';
      captionEl.textContent = '';
    }
  }

  if (isImg) {
    if (pdfFrame) {
      pdfFrame.src = 'about:blank';
      pdfFrame.style.display = 'none';
    }
    if (img) {
      img.src = safeUrl;
      img.alt = currentLightboxItem.caption || currentLightboxItem.name || 'Enlarged photo';
      img.style.display = 'block';
    }
  } else if (currentLightboxItem.type === 'pdf') {
    if (img) {
      img.src = '';
      img.style.display = 'none';
    }
    if (pdfFrame) {
      pdfFrame.src = safeUrl;
      pdfFrame.style.display = 'block';
    }
  } else {
    // Non-PDF documents (Word, Excel, ZIP) that browsers cannot embed in iframe
    downloadFile(currentLightboxItem.url, currentLightboxItem.name);
    showToast(`Downloading "${currentLightboxItem.name}"...`, 'info');
    return;
  }

  modal.style.display = 'flex';
}

function openLightboxCurrentInNewTab() {
  if (!currentLightboxItem || !currentLightboxItem.url) return;
  const safeUrl = getSafeFileUrl(currentLightboxItem.url, currentLightboxItem.type === 'pdf' ? 'application/pdf' : 'application/octet-stream');
  window.open(safeUrl, '_blank');
}

function downloadLightboxCurrent() {
  if (!currentLightboxItem || !currentLightboxItem.url) return;
  downloadFile(currentLightboxItem.url, currentLightboxItem.name || 'file');
}

function viewAttachmentDoc(issueId, docIdx) {
  const issue = AppState.db && Array.isArray(AppState.db.issues)
    ? AppState.db.issues.find(i => i.id === issueId)
    : null;
  if (!issue || !issue.images || !issue.images[docIdx]) return;

  const doc = getAttachmentObj(issue.images[docIdx]);
  if (!doc || !doc.url) return;
  openMediaLightbox(doc);
}

function openDocInNewTab(issueId, docIdx) {
  const issue = AppState.db && Array.isArray(AppState.db.issues)
    ? AppState.db.issues.find(i => i.id === issueId)
    : null;
  if (!issue || !issue.images || !issue.images[docIdx]) return;

  const doc = getAttachmentObj(issue.images[docIdx]);
  if (!doc || !doc.url) return;
  const safeUrl = getSafeFileUrl(doc.url, doc.type === 'pdf' ? 'application/pdf' : 'application/octet-stream');
  window.open(safeUrl, '_blank');
}

function downloadAttachmentDoc(issueId, docIdx) {
  const issue = AppState.db && Array.isArray(AppState.db.issues)
    ? AppState.db.issues.find(i => i.id === issueId)
    : null;
  if (!issue || !issue.images || !issue.images[docIdx]) return;

  const doc = getAttachmentObj(issue.images[docIdx]);
  if (!doc || !doc.url) return;
  downloadFile(doc.url, doc.name || 'document');
}

function prevLightboxImage(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  if (lightboxImages.length <= 1) return;
  lightboxCurrentIndex = (lightboxCurrentIndex - 1 + lightboxImages.length) % lightboxImages.length;
  updateLightboxView();
}

function nextLightboxImage(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  if (lightboxImages.length <= 1) return;
  lightboxCurrentIndex = (lightboxCurrentIndex + 1) % lightboxImages.length;
  updateLightboxView();
}

function closeLightbox(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const pdfFrame = document.getElementById('lightboxPdfFrame');
  const captionEl = document.getElementById('lightboxCaption');
  const newTabBtn = document.getElementById('lightboxNewTabBtn');
  const downloadBtn = document.getElementById('lightboxDownloadBtn');

  if (modal) modal.style.display = 'none';
  if (img) {
    img.src = '';
    img.style.display = 'block';
  }
  if (pdfFrame) {
    pdfFrame.src = 'about:blank';
    pdfFrame.style.display = 'none';
  }
  if (captionEl) {
    captionEl.style.display = 'none';
    captionEl.textContent = '';
  }
  if (newTabBtn) newTabBtn.style.display = 'none';
  if (downloadBtn) downloadBtn.style.display = 'none';

  lightboxImages = [];
  lightboxCurrentIndex = 0;
  currentLightboxItem = null;
}

// Modal open/close helpers
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) {
    el.classList.add('active');
    el.scrollTop = 0;
    const body = el.querySelector('.modal-body');
    if (body) body.scrollTop = 0;
  }
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('active');
  if (modalId === 'editModal') {
    resetCustomizeMode();
  }
  if (modalId === 'detailModal') {
    AppState.currentIssue = null;
  }
}

// Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Setup Event Listeners
function setupEventListeners() {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClearBtn');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.searchQuery = e.target.value;
      // Search bar is global (and hides categories), so clear any prior category filter when typing
      if (AppState.searchQuery.trim() && AppState.selectedCategory !== 'all') {
        AppState.selectedCategory = 'all';
        renderCategoryCards();
      }
      if (clearBtn) {
        clearBtn.style.display = AppState.searchQuery ? 'inline-flex' : 'none';
      }
      renderUrgencyPills();
      renderIssuesList();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      AppState.searchQuery = '';
      clearBtn.style.display = 'none';
      renderUrgencyPills();
      renderIssuesList();
    });
  }

  // Strip rich HTML formatting (like <mark> highlight bolding/colors) when copying text from cards or guides
  document.addEventListener('copy', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;

    const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (anchorEl && (anchorEl.closest('#issuesGrid') || anchorEl.closest('#detailModalContent'))) {
      const plainText = sel.toString();
      if (plainText && e.clipboardData) {
        e.clipboardData.setData('text/plain', plainText);
        e.preventDefault();
      }
    }
  });

  // Quick keyboard shortcut: '/' focuses the pinned search bar
  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      const activeModal = document.querySelector('.modal-backdrop.active');
      if (!activeModal && searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Dropzone for edit modal image uploads
  const dropzone = document.getElementById('imageDropzone');
  const fileInput = document.getElementById('imageFileInput');
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(processImageFile);
      }
    });
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        Array.from(e.target.files).forEach(processImageFile);
      }
    });
  }

  // Backup file input
  const backupInput = document.getElementById('backupFileInput');
  if (backupInput) {
    backupInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        importDatabaseJSON(e.target.files[0]);
      }
    });
  }

  // Auto-adapt shop urgency when category changes
  const catSel = document.getElementById('editCategorySelect');
  if (catSel) {
    catSel.addEventListener('change', () => {
      const urgEl = document.getElementById('editShopUrgency');
      if (urgEl) {
        if (catSel.value === 'accidents') {
          urgEl.value = 'towing_accident';
        } else if (catSel.value === 'fleet_instructions' || catSel.value === 'truck_anatomy') {
          urgEl.value = 'routine_sop';
        } else if (urgEl.value === 'towing_accident' || urgEl.value === 'routine_sop') {
          urgEl.value = 'urgent_shop';
        }
      }
    });
  }

  // Close modals on backdrop click or ESC key, with dedicated lightbox handling
  window.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightboxModal');
    const isLightboxOpen = lightbox && lightbox.style.display !== 'none';

    if (e.key === 'Escape') {
      if (isLightboxOpen) {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox(e);
        return; // Prevents closing underlying detail modal!
      }
      resetCustomizeMode();
      document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
    } else if (e.key === 'ArrowLeft') {
      if (isLightboxOpen) {
        e.preventDefault();
        prevLightboxImage(e);
      }
    } else if (e.key === 'ArrowRight') {
      if (isLightboxOpen) {
        e.preventDefault();
        nextLightboxImage(e);
      }
    }
  });

  // Modals stay open when clicking outside (use Close / Cancel / X buttons instead)

  // Close emoji pack menus when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.emoji-dropdown-wrap')) {
      document.querySelectorAll('.emoji-pack-menu').forEach(m => {
        m.style.display = 'none';
      });
    }
  });

  // Floating Scroll to Top button listener
  initScrollToTop();
}

// Floating Scroll-to-Top Button
function initScrollToTop() {
  const btn = document.getElementById('scrollToTopBtn');
  if (!btn) return;

  const toggleVisibility = () => {
    if (window.scrollY > 260) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInstructionsText(steps) {
  if (!steps) return '';
  if (Array.isArray(steps)) {
    return steps.join('\n');
  }
  return String(steps);
}

function hasInstructions(steps) {
  if (!steps) return false;
  if (Array.isArray(steps)) return steps.length > 0;
  return String(steps).trim().length > 0;
}

function cleanInstructionLine(l) {
  if (!l) return '';
  return String(l)
    .trim()
    .replace(/^(\x28?\d+[\.\x29\:\-]+\s*|\d+\s*[\-\:]\s*|step\s*\d+[\:\.\-]?\s*|[•\-\*\>\x29]+\s*)+/i, '')
    .replace(/^[\x29\.\-:\s]+/, '')
    .trim();
}

// ==========================================================================
// Emoji & Warning Quick Toolbar Handlers
// ==========================================================================

function insertEmojiTemplate(targetId, template) {
  const el = document.getElementById(targetId);
  if (!el) return;

  el.focus();
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const val = el.value;

  const selectedText = val.substring(start, end);
  const insertion = selectedText ? `${template}${selectedText}` : template;

  el.value = val.substring(0, start) + insertion + val.substring(end);
  const nextPos = start + insertion.length;
  el.focus();
  el.setSelectionRange(nextPos, nextPos);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function insertEmojiChar(targetId, emojiChar) {
  const el = document.getElementById(targetId);
  if (!el) return;

  el.focus();
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const val = el.value;

  // Insert emoji with trailing space for convenient immediate typing
  const insertion = `${emojiChar} `;
  el.value = val.substring(0, start) + insertion + val.substring(end);
  const nextPos = start + insertion.length;
  el.focus();
  el.setSelectionRange(nextPos, nextPos);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function toggleEmojiPack(e, targetId) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  const menuId = `emojiPack_${targetId}`;
  const menu = document.getElementById(menuId);
  if (!menu) return;

  const isHidden = menu.style.display === 'none' || !menu.style.display;

  // Close all other emoji packs first
  document.querySelectorAll('.emoji-pack-menu').forEach(m => {
    m.style.display = 'none';
  });

  if (isHidden) {
    menu.style.display = 'block';
  }
}

// Make accessible to inline onclick handlers
window.insertEmojiTemplate = insertEmojiTemplate;
window.insertEmojiChar = insertEmojiChar;
window.toggleEmojiPack = toggleEmojiPack;
window.moveEditImage = moveEditImage;
window.handleImageDragStart = handleImageDragStart;
window.handleImageDragOver = handleImageDragOver;
window.handleImageDragLeave = handleImageDragLeave;
window.handleImageDrop = handleImageDrop;
window.handleImageDragEnd = handleImageDragEnd;

// ==========================================================================
// YouTube & Rich Media Link & Preview Formatter
// ==========================================================================

const _ytTitleCache = {};

async function hydrateYouTubeTitles(container) {
  if (!container) return;
  const banners = container.querySelectorAll('.yt-title-banner[data-yt-id]');
  for (const banner of banners) {
    const id = banner.getAttribute('data-yt-id');
    const url = banner.getAttribute('data-yt-url') || `https://www.youtube.com/watch?v=${id}`;
    const textEl = banner.querySelector('.yt-title-text');
    if (!id || !textEl) continue;

    if (_ytTitleCache[id]) {
      textEl.textContent = _ytTitleCache[id];
      continue;
    }

    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.title) {
          _ytTitleCache[id] = data.title;
          textEl.textContent = data.title;
        }
      }
    } catch (e) {}
  }
}

function extractYouTubeVideoId(url) {
  if (!url) return null;
  const match = url.match(/(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  return match ? match[1] : null;
}

function renderRichTextWithMedia(text, highlightQuery = '') {
  if (!text) return '';

  const lines = String(text).split(/\r?\n/);
  const urlRegex = /(https?:\/\/[^\s<]+)/gi;

  const processedLines = lines.map(rawLine => {
    const ytVideos = [];
    let lastIdx = 0;
    let lineHtml = '';
    let match;

    while ((match = urlRegex.exec(rawLine)) !== null) {
      const matchIndex = match.index;
      const fullMatch = match[0];

      if (matchIndex > lastIdx) {
        const textSegment = rawLine.substring(lastIdx, matchIndex);
        lineHtml += highlightQuery ? highlightSearchTerms(textSegment, highlightQuery) : escapeHtml(textSegment);
      }

      let cleanUrl = fullMatch;
      let trailing = '';
      const punctMatch = fullMatch.match(/[.,;:!?)]+$/);
      if (punctMatch) {
        trailing = punctMatch[0];
        cleanUrl = fullMatch.substring(0, fullMatch.length - trailing.length);
      }

      const videoId = extractYouTubeVideoId(cleanUrl);
      const isYt = !!videoId;

      if (videoId && !ytVideos.some(v => v.videoId === videoId)) {
        ytVideos.push({
          videoId,
          url: cleanUrl
        });
      }

      const ytSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="#ef4444" style="vertical-align: -2px; margin-right: 4px; display: inline-block; flex-shrink: 0;"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`;
      if (isYt) {
        lineHtml += `<div class="yt-title-banner" data-yt-id="${escapeHtml(videoId)}" data-yt-url="${encodeURI(cleanUrl)}"><span class="yt-title-text">YouTube Video</span></div><a href="${encodeURI(cleanUrl)}" target="_blank" rel="noopener noreferrer" class="rich-text-link">${ytSvg}${escapeHtml(cleanUrl)}</a>${escapeHtml(trailing)}`;
      } else {
        const domain = getDomainFromUrl(cleanUrl);
        const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
        lineHtml += `<a href="${encodeURI(cleanUrl)}" target="_blank" rel="noopener noreferrer" class="site-link-chip" title="${escapeHtml(cleanUrl)}"><img src="${faviconUrl}" alt="" class="site-link-chip-icon" onerror="this.style.display='none';" /><span>${escapeHtml(domain)}</span><span class="site-link-chip-arrow">↗</span></a>${escapeHtml(trailing)}`;
      }

      lastIdx = matchIndex + fullMatch.length;
    }

    if (lastIdx < rawLine.length) {
      const textSegment = rawLine.substring(lastIdx);
      lineHtml += highlightQuery ? highlightSearchTerms(textSegment, highlightQuery) : escapeHtml(textSegment);
    }

    if (ytVideos.length > 0) {
      const cards = ytVideos.map(v => `<div class="youtube-preview-card"><div class="youtube-player-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${v.videoId}?rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div><div class="youtube-preview-footer"><div class="yt-badge"><svg viewBox="0 0 24 24" width="15" height="15" fill="#ef4444"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg><span>YouTube Preview</span></div><a href="${encodeURI(v.url)}" target="_blank" rel="noopener noreferrer" class="yt-external-btn"><span>Watch on YouTube</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a></div></div>`).join('');
      return lineHtml + cards;
    }

    return lineHtml;
  });

  return processedLines.join('\n');
}


