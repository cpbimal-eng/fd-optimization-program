const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 3000;
const APP_ROOT = fs.existsSync(path.join(__dirname, 'index.html')) ? __dirname : process.cwd();
const DB_PATH = process.env.DB_PATH || (process.env.VERCEL ? path.join('/tmp', 'rates.db') : path.join(APP_ROOT, 'data', 'rates.db'));
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
function resolveSessionSecret() {
  const explicit = String(process.env.AUTH_SECRET || '').trim();
  if (explicit) return explicit;
  const redisSecret = String(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (redisSecret) {
    return crypto.createHmac('sha256', redisSecret).update('fd-opt-session-key-v2').digest('hex');
  }
  const envSeed = `${process.env.APP_USERS || ''}|${process.env.APP_ACCESS_PASSWORD || ''}`.trim();
  if (envSeed && envSeed !== '|') {
    return crypto.createHmac('sha256', envSeed).update('fd-opt-session-key-v2').digest('hex');
  }
  return EPHEMERAL_FALLBACK_SECRET;
}
const AUTH_SECRET = resolveSessionSecret();
// Temporary toggle to disconnect the login screen without deleting any auth code.
// Set LOGIN_SCREEN_ENABLED = true when ready to reconnect the login gate.
const LOGIN_SCREEN_ENABLED = false;
const SESSION_COOKIE_NAME = 'fd_auth_session';
const ENTRY_COOKIE_NAME = 'fd_entry_ok';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ENTRY_TTL_MS = 60 * 1000;
const SETUP_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const usedEntryTokens = new Map();

const PUBLIC_APP_FILES = new Set([
  '/index.html',
  '/styles.css',
  '/app.js',
  '/banks_data.js',
  '/tenure_slab_utils.js',
  '/allocation_engine.js',
  '/vendor/exceljs.min.js',
  '/vendor/xlsx.bundle.js',
  '/vendor/jszip.min.js',
  '/logo.png',
  '/sample_portfolio.xlsx',
  '/sample_portfolio.csv',
  '/blank_template.csv',
  '/FD_checklist_template.html',
  '/FD checklist.pdf'
]);

const loginAttempts = new Map();

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

const DEFAULT_ADMIN_USERNAME = 'admin';
// Bootstrap fallback hash ONLY used if ADMIN_PASSWORD env is unset and no admin record exists yet in storage
const BOOTSTRAP_ADMIN_LEGACY_HASH = 'd838d3c48112b2a58498d5956db34ff6e5fc5e1bffe3f6f99e8d9981bd34c2cf';
const USERS_STORE_PATH = process.env.USERS_STORE_PATH || (process.env.VERCEL ? path.join('/tmp', 'fd_users.json') : path.join(APP_ROOT, 'data', 'fd_users.json'));

function sha256HexServer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex');
}

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password || ''), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasswordAgainstHash(password, storedHash) {
  const pwd = String(password || '');
  const hash = String(storedHash || '').trim();
  if (!pwd || !hash) return { ok: false, needsUpgrade: false };

  if (hash.startsWith('scrypt$')) {
    const parts = hash.split('$');
    if (parts.length !== 3) return { ok: false, needsUpgrade: false };
    const [, saltHex, keyHex] = parts;
    if (!saltHex || !/^[a-f0-9]{128}$/i.test(keyHex)) return { ok: false, needsUpgrade: false };
    try {
      const derived = crypto.scryptSync(pwd, saltHex, 64, { N: 16384, r: 8, p: 1 });
      const storedBuf = Buffer.from(keyHex, 'hex');
      if (derived.length !== storedBuf.length) return { ok: false, needsUpgrade: false };
      return { ok: crypto.timingSafeEqual(derived, storedBuf), needsUpgrade: false };
    } catch (_) {
      return { ok: false, needsUpgrade: false };
    }
  }

  // Legacy unsalted SHA-256 migration path: verify once and immediately upgrade caller to scrypt
  if (/^[a-f0-9]{64}$/i.test(hash)) {
    const ok = safeEqual(sha256HexServer(pwd), hash.toLowerCase());
    return { ok, needsUpgrade: ok };
  }

  return { ok: false, needsUpgrade: false };
}

function issueOneTimeSetupToken(userObj) {
  const token = crypto.randomBytes(9).toString('base64url');
  userObj.passwordHash = '';
  userObj.mustSetPassword = true;
  userObj.setupTokenHash = sha256HexServer(token);
  userObj.setupTokenExp = Date.now() + SETUP_TOKEN_TTL_MS;
  return token;
}

function verifyOneTimeSetupToken(submittedCode, userObj) {
  if (!userObj || !userObj.setupTokenHash || !submittedCode) return false;
  if (typeof userObj.setupTokenExp !== 'number' || userObj.setupTokenExp <= Date.now()) return false;
  return safeEqual(sha256HexServer(submittedCode), String(userObj.setupTokenHash).toLowerCase());
}

const USERS_REDIS_KEY = 'fd_opt_users_v1';

function getUpstashConfig() {
  let url = String(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  let token = String(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (!url || !token) {
    const keys = Object.keys(process.env);
    const urlKey = keys.find(k => /(^|_)(UPSTASH_REDIS_REST_URL|KV_REST_API_URL)$/i.test(k) && process.env[k]);
    const tokKey = keys.find(k => /(^|_)(UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN)$/i.test(k) && process.env[k]);
    if (urlKey && tokKey) {
      url = String(process.env[urlKey]).trim().replace(/\/+$/, '');
      token = String(process.env[tokKey]).trim();
    }
  }
  if (url && token) return { url, token };
  return null;
}

function getStorageEnvKeyNames() {
  return Object.keys(process.env).filter(k => /(REDIS|UPSTASH|KV_|POSTGRES|SUPABASE|DATABASE)/i.test(k)).sort();
}

function getStorageMode() {
  return getUpstashConfig() ? 'upstash-redis' : (process.env.VERCEL ? 'ephemeral-tmp' : 'local-file');
}

function ensureBuiltInAdmin(list) {
  const users = Array.isArray(list) ? list.slice() : [];
  const envAdminPwd = String(process.env.ADMIN_PASSWORD || '').trim();
  const existingAdmin = users.find(u => u && String(u.username || '').toLowerCase() === DEFAULT_ADMIN_USERNAME);
  if (!existingAdmin) {
    users.unshift({
      username: DEFAULT_ADMIN_USERNAME,
      role: 'admin',
      passwordHash: envAdminPwd ? hashPasswordScrypt(envAdminPwd) : BOOTSTRAP_ADMIN_LEGACY_HASH,
      mustSetPassword: false,
      builtIn: true,
      createdAt: '2026-12-25',
      prefs: null
    });
  } else {
    existingAdmin.builtIn = true;
    existingAdmin.role = 'admin';
    if (!existingAdmin.passwordHash && !existingAdmin.setupTokenHash) {
      existingAdmin.passwordHash = envAdminPwd ? hashPasswordScrypt(envAdminPwd) : BOOTSTRAP_ADMIN_LEGACY_HASH;
      existingAdmin.mustSetPassword = false;
    }
  }
  return users;
}

function loadServerUsers() {
  let users = [];
  try {
    if (fs.existsSync(USERS_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(USERS_STORE_PATH, 'utf8'));
      if (Array.isArray(parsed)) users = parsed;
    }
  } catch (_) {}
  return ensureBuiltInAdmin(users);
}

function saveServerUsers(users) {
  try {
    const dir = path.dirname(USERS_STORE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(USERS_STORE_PATH, JSON.stringify(ensureBuiltInAdmin(users), null, 2), 'utf8');
    return true;
  } catch (err) {
    console.warn('Could not persist users store:', err.message);
    return false;
  }
}

async function loadServerUsersAsync() {
  const redis = getUpstashConfig();
  if (redis) {
    try {
      const resp = await fetch(`${redis.url}/get/${encodeURIComponent(USERS_REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store'
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data.result === 'string' && data.result) {
          const parsed = JSON.parse(data.result);
          if (Array.isArray(parsed)) return ensureBuiltInAdmin(parsed);
        }
        return ensureBuiltInAdmin([]);
      }
    } catch (err) {
      console.warn('Upstash Redis read failed, falling back to local store:', err.message);
    }
  }
  return loadServerUsers();
}

async function saveServerUsersAsync(users) {
  const normalized = ensureBuiltInAdmin(users);
  saveServerUsers(normalized);
  const redis = getUpstashConfig();
  if (redis) {
    try {
      const resp = await fetch(`${redis.url}/set/${encodeURIComponent(USERS_REDIS_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'text/plain'
        },
        body: JSON.stringify(normalized)
      });
      if (!resp.ok) {
        console.warn('Upstash Redis write returned HTTP', resp.status);
        return false;
      }
      return true;
    } catch (err) {
      console.warn('Upstash Redis write failed:', err.message);
      return false;
    }
  }
  return true;
}

const MAX_LOGIN_HISTORY = 50;

function appendLoginSession(userObj, sessionId) {
  if (!userObj) return;
  const nowIso = new Date().toISOString();
  if (!Array.isArray(userObj.loginHistory)) userObj.loginHistory = [];
  userObj.loginHistory.unshift({
    id: sessionId,
    loginAt: nowIso,
    lastSeenAt: nowIso,
    logoutAt: null,
    durationSec: 0,
    active: true
  });
  if (userObj.loginHistory.length > MAX_LOGIN_HISTORY) {
    userObj.loginHistory = userObj.loginHistory.slice(0, MAX_LOGIN_HISTORY);
  }
}

function updateSessionDuration(userObj, sessionId, isLogout = false) {
  if (!userObj || !sessionId || !Array.isArray(userObj.loginHistory)) return false;
  const sess = userObj.loginHistory.find(s => s && s.id === sessionId);
  if (!sess) return false;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const startMs = Date.parse(sess.loginAt);
  if (!Number.isNaN(startMs)) {
    sess.durationSec = Math.max(0, Math.round((nowMs - startMs) / 1000));
  }
  sess.lastSeenAt = nowIso;
  if (isLogout) {
    sess.logoutAt = nowIso;
    sess.active = false;
  }
  return true;
}

async function recordUserLoginAsync(username, role, sessionId) {
  const uname = String(username || '').trim().toLowerCase();
  if (!uname || !sessionId) return;
  const users = await loadServerUsersAsync();
  let target = users.find(u => u && String(u.username || '').toLowerCase() === uname);
  if (!target) {
    target = {
      username: uname,
      role: role === 'admin' ? 'admin' : 'user',
      passwordHash: '',
      mustSetPassword: false,
      builtIn: uname === DEFAULT_ADMIN_USERNAME,
      createdAt: new Date().toISOString().slice(0, 10),
      prefs: null,
      loginHistory: []
    };
    users.push(target);
  }
  appendLoginSession(target, sessionId);
  await saveServerUsersAsync(users);
}

async function recordUserHeartbeatAsync(username, sessionId) {
  const uname = String(username || '').trim().toLowerCase();
  if (!uname || !sessionId) return false;
  const users = await loadServerUsersAsync();
  const target = users.find(u => u && String(u.username || '').toLowerCase() === uname);
  if (!target) return false;
  const changed = updateSessionDuration(target, sessionId, false);
  if (changed) await saveServerUsersAsync(users);
  return changed;
}

async function recordUserLogoutAsync(username, sessionId) {
  const uname = String(username || '').trim().toLowerCase();
  if (!uname || !sessionId) return false;
  const users = await loadServerUsersAsync();
  const target = users.find(u => u && String(u.username || '').toLowerCase() === uname);
  if (!target) return false;
  const changed = updateSessionDuration(target, sessionId, true);
  if (changed) await saveServerUsersAsync(users);
  return changed;
}

function sanitizeUserForClient(u) {
  const history = Array.isArray(u.loginHistory) ? u.loginHistory.slice(0, MAX_LOGIN_HISTORY) : [];
  return {
    username: String(u.username || ''),
    email: String(u.email || ''),
    emailVerified: Boolean(u.emailVerified),
    role: u.role === 'admin' ? 'admin' : 'user',
    mustSetPassword: Boolean(u.mustSetPassword || !u.passwordHash),
    hasPassword: Boolean(u.passwordHash),
    builtIn: Boolean(u.builtIn),
    createdAt: u.createdAt || '',
    prefs: u.prefs || null,
    loginHistory: history
  };
}

function getAuthConfig() {
  const rawUsers = (process.env.APP_USERS || '').trim();
  const sharedPassword = (process.env.APP_ACCESS_PASSWORD || '').trim();
  const userMap = new Map();

  if (rawUsers) {
    rawUsers.split(/[\r\n,]+/).forEach(entry => {
      const trimmed = entry.trim();
      if (!trimmed) return;
      const sepIndex = trimmed.indexOf(':');
      if (sepIndex <= 0) return;
      const username = trimmed.slice(0, sepIndex).trim().toLowerCase();
      const password = trimmed.slice(sepIndex + 1).trim();
      if (username && password) {
        userMap.set(username, password);
      }
    });
  }

  const isConfigured = userMap.size > 0 || Boolean(sharedPassword) || Boolean(BOOTSTRAP_ADMIN_LEGACY_HASH) || Boolean(process.env.ADMIN_PASSWORD);
  const configDigest = crypto
    .createHash('sha256')
    .update(`${rawUsers}|${sharedPassword}|${process.env.ADMIN_PASSWORD ? 'env-admin' : BOOTSTRAP_ADMIN_LEGACY_HASH}|v2-scrypt`, 'utf8')
    .digest('hex')
    .slice(0, 16);

  return { userMap, sharedPassword, isConfigured, configDigest };
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx <= 0) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch (_) {
      cookies[key] = val;
    }
  });
  return cookies;
}

function signSessionToken(username, configDigest, sessionId = '', role = 'user') {
  const payload = Buffer.from(
    JSON.stringify({ u: username, r: role === 'admin' ? 'admin' : 'user', d: configDigest, sid: sessionId || '', exp: Date.now() + SESSION_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function signEntryToken(username, configDigest) {
  const jti = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({ u: username, d: configDigest, jti, exp: Date.now() + ENTRY_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

async function consumeEntryTokenAsync(token, configDigest) {
  const now = Date.now();
  for (const [key, exp] of usedEntryTokens.entries()) {
    if (exp <= now) usedEntryTokens.delete(key);
  }

  const payload = verifySessionToken(token, configDigest);
  if (!payload || !payload.jti || usedEntryTokens.has(payload.jti)) {
    return null;
  }

  const redis = getUpstashConfig();
  if (redis) {
    try {
      const ttlSec = Math.max(5, Math.ceil((payload.exp - now) / 1000));
      const resp = await fetch(
        `${redis.url}/set/${encodeURIComponent(`fd_entry_used:${payload.jti}`)}/1/EX/${ttlSec}/NX`,
        { method: 'POST', headers: { Authorization: `Bearer ${redis.token}` }, cache: 'no-store' }
      );
      if (resp.ok) {
        const data = await resp.json();
        if (!data || data.result !== 'OK') {
          return null;
        }
      }
    } catch (_) {
      // Fallback to in-memory map if Redis transient error occurs
    }
  }

  usedEntryTokens.set(payload.jti, payload.exp);
  return payload;
}

function verifySessionToken(token, configDigest) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (!safeEqual(sigB64, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= Date.now()) return null;
    if (payload.d !== configDigest) return null;
    return payload;
  } catch (_) {
    return null;
  }
}

function buildCookie(req, name, value, maxAgeSec = null) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (typeof maxAgeSec === 'number') {
    parts.push(`Max-Age=${maxAgeSec}`);
  }
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function setLoginCookies(req, res, sessionToken, entryToken) {
  res.setHeader('Set-Cookie', [
    buildCookie(req, SESSION_COOKIE_NAME, sessionToken, null),
    buildCookie(req, ENTRY_COOKIE_NAME, entryToken, Math.floor(ENTRY_TTL_MS / 1000))
  ]);
}

function clearEntryCookie(req, res) {
  res.setHeader('Set-Cookie', buildCookie(req, ENTRY_COOKIE_NAME, '', 0));
}

function clearSessionCookies(req, res) {
  res.setHeader('Set-Cookie', [
    buildCookie(req, SESSION_COOKIE_NAME, '', 0),
    buildCookie(req, ENTRY_COOKIE_NAME, '', 0)
  ]);
}

async function checkRateLimitAsync(bucketKey, maxAttempts = 10, windowMs = 15 * 60 * 1000) {
  const redis = getUpstashConfig();
  if (redis) {
    try {
      const rKey = encodeURIComponent(`fd_rl:${bucketKey}`);
      const resp = await fetch(`${redis.url}/get/${rKey}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store'
      });
      if (resp.ok) {
        const data = await resp.json();
        const count = parseInt(data && data.result, 10) || 0;
        if (count >= maxAttempts) {
          const ttlResp = await fetch(`${redis.url}/ttl/${rKey}`, {
            headers: { Authorization: `Bearer ${redis.token}` },
            cache: 'no-store'
          }).catch(() => null);
          const ttlData = ttlResp && ttlResp.ok ? await ttlResp.json().catch(() => null) : null;
          const retryAfterSec = Math.max(10, parseInt(ttlData && ttlData.result, 10) || Math.ceil(windowMs / 1000));
          return { blocked: true, retryAfterSec };
        }
        return { blocked: false };
      }
    } catch (_) {}
  }

  const now = Date.now();
  const entry = loginAttempts.get(bucketKey);
  if (!entry || entry.resetAt <= now) {
    return { blocked: false };
  }
  if (entry.count >= maxAttempts) {
    return { blocked: true, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { blocked: false };
}

async function recordRateLimitAttemptAsync(bucketKey, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = loginAttempts.get(bucketKey);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(bucketKey, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }

  const redis = getUpstashConfig();
  if (redis) {
    try {
      const rKey = encodeURIComponent(`fd_rl:${bucketKey}`);
      const windowSec = Math.max(60, Math.ceil(windowMs / 1000));
      const incrResp = await fetch(`${redis.url}/incr/${rKey}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` }
      });
      if (incrResp.ok) {
        const d = await incrResp.json();
        if (d && Number(d.result) === 1) {
          await fetch(`${redis.url}/expire/${rKey}/${windowSec}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${redis.token}` }
          }).catch(() => {});
        }
      }
    } catch (_) {}
  }
}

async function clearRateLimitAsync(bucketKey) {
  loginAttempts.delete(bucketKey);
  const redis = getUpstashConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/del/${encodeURIComponent(`fd_rl:${bucketKey}`)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` }
      });
    } catch (_) {}
  }
}

function getRequestExpectedHost(req) {
  return String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
}

function verifySameOriginMiddleware(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();

  const expectedHost = getRequestExpectedHost(req);
  const originHeader = String(req.headers.origin || '').trim();
  const refererHeader = String(req.headers.referer || '').trim();

  const matchesHost = (rawUrl) => {
    try {
      return new URL(rawUrl).host.toLowerCase() === expectedHost;
    } catch (_) {
      return false;
    }
  };

  if (originHeader) {
    if (!expectedHost || !matchesHost(originHeader)) {
      return res.status(403).json({ error: 'Cross-origin request rejected.' });
    }
  } else if (refererHeader) {
    if (!expectedHost || !matchesHost(refererHeader)) {
      return res.status(403).json({ error: 'Cross-origin referer rejected.' });
    }
  } else if (!req.path.startsWith('/api/login') && !req.path.startsWith('/api/signup')) {
    return res.status(403).json({ error: 'Missing Origin header for state-changing request.' });
  }

  // Require JSON content-type on state-changing POST/PUT/PATCH API routes to block HTML <form> CSRF (DELETE has no body)
  const formAllowedPaths = new Set(['/api/login', '/api/signup', '/api/session/heartbeat', '/logout']);
  if (req.method !== 'DELETE' && req.path.startsWith('/api/') && !formAllowedPaths.has(req.path)) {
    if (!req.is('application/json')) {
      return res.status(415).json({ error: 'Content-Type application/json required.' });
    }
  }

  return next();
}

let db;

function renderLoginPage({ configured, requireUsername = false, errorMessage = '', mode = 'signin' }) {
  const setupBanner = configured
    ? ''
    : '<div class="notice warn">Access credentials are not configured yet. Set <strong>APP_USERS</strong> (e.g. <code>user@example.com:password</code>) or <strong>APP_ACCESS_PASSWORD</strong> in your Vercel Environment Variables.</div>';
  const errBanner = errorMessage
    ? `<div class="notice err">${errorMessage.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]))}</div>`
    : '';
  const isSignup = mode === 'signup';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" href="data:,">
  <title>${isSignup ? 'Sign Up' : 'Sign In'} — FD Optimization Program</title>
  <style>
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0d9488 100%); color: #0f172a; padding: 20px; }
    .card { width: 100%; max-width: 430px; background: #ffffff; border-radius: 16px; padding: 28px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35); }
    .badge { display: inline-block; font-size: 12px; font-weight: 700; color: #1d4ed8; background: #dbeafe; padding: 4px 10px; border-radius: 999px; margin-bottom: 10px; }
    h1 { margin: 0 0 6px; font-size: 22px; }
    p.sub { margin: 0 0 16px; font-size: 13.5px; color: #475569; }
    .tabs { display: flex; gap: 6px; background: #f1f5f9; padding: 4px; border-radius: 12px; margin-bottom: 16px; }
    .tab-btn { flex: 1; padding: 9px 10px; border: 0; border-radius: 9px; font-size: 13.5px; font-weight: 700; background: transparent; color: #475569; cursor: pointer; }
    .tab-btn.active { background: #fff; color: #1d4ed8; box-shadow: 0 2px 6px rgba(15,23,42,0.1); }
    label { display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 5px; color: #1e293b; }
    input { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14.5px; margin-bottom: 12px; }
    input:focus { outline: 2px solid #2563eb; border-color: #2563eb; }
    button.primary-btn { width: 100%; padding: 11px; border: 0; border-radius: 10px; background: linear-gradient(135deg, #1d4ed8, #0f766e); color: #fff; font-size: 14.5px; font-weight: 700; cursor: pointer; }
    button.primary-btn:hover { opacity: 0.94; }
    button.primary-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .notice { padding: 10px 12px; border-radius: 10px; font-size: 13px; margin-bottom: 12px; line-height: 1.4; }
    .notice.err { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
    .notice.ok { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .notice.warn { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .hint { font-size: 11.5px; color: #64748b; margin: -6px 0 12px; }
    .footer { margin-top: 16px; font-size: 11.5px; color: #64748b; text-align: center; }
    .card-top-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .card-top-row .badge { margin-bottom: 0; }
    .theme-toggle-btn {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 10px; border-radius: 999px; border: 1px solid #cbd5e1;
      background: #f8fafc; color: #0f172a; font-size: 11.5px; font-weight: 700;
      cursor: pointer; transition: all 0.15s ease; white-space: nowrap;
    }
    .theme-toggle-btn:hover { border-color: #2563eb; background: #eff6ff; color: #1d4ed8; }
    body.dark-mode { background: linear-gradient(135deg, #020617 0%, #0f172a 60%, #111827 100%); color: #f1f5f9; }
    body.dark-mode .card { background: #1e293b; color: #f1f5f9; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6); border: 1px solid #334155; }
    body.dark-mode .badge { background: rgba(59, 130, 246, 0.2); color: #93c5fd; }
    body.dark-mode h1 { color: #f8fafc; }
    body.dark-mode p.sub, body.dark-mode .hint, body.dark-mode .footer { color: #94a3b8; }
    body.dark-mode label { color: #e2e8f0; }
    body.dark-mode input { background: #0f172a; border-color: #475569; color: #f8fafc; }
    body.dark-mode input::placeholder { color: #64748b; }
    body.dark-mode input:focus { border-color: #60a5fa; outline-color: #60a5fa; }
    body.dark-mode .tabs { background: #0f172a; }
    body.dark-mode .tab-btn { color: #94a3b8; }
    body.dark-mode .tab-btn.active { background: #1e293b; color: #60a5fa; }
    body.dark-mode .theme-toggle-btn { background: #0f172a; border-color: #475569; color: #fde68a; }
    body.dark-mode .theme-toggle-btn:hover { background: #334155; border-color: #93c5fd; }
    body.dark-mode .notice.err { background: rgba(220, 38, 38, 0.18); color: #fca5a5; border-color: rgba(248, 113, 113, 0.4); }
    body.dark-mode .notice.ok { background: rgba(22, 163, 74, 0.18); color: #86efac; border-color: rgba(74, 222, 128, 0.4); }
    body.dark-mode .notice.warn { background: rgba(217, 119, 6, 0.18); color: #fcd34d; border-color: rgba(251, 191, 36, 0.4); }
  </style>
</head>
<body>
  <div class="card">
    <div class="card-top-row">
      <span class="badge">FD Optimization Program</span>
      <button type="button" id="btnLoginThemeToggle" class="theme-toggle-btn" onclick="toggleLoginTheme()" aria-label="Toggle dark or light mode">🌙 Dark Mode</button>
    </div>
    <h1>Welcome</h1>
    <p class="sub">Sign in or create a new account to continue.</p>
    ${setupBanner}
    ${errBanner}
    <div class="tabs" role="tablist">
      <button type="button" id="tabSignIn" class="tab-btn ${isSignup ? '' : 'active'}" onclick="switchTab('signin')">Sign In</button>
      <button type="button" id="tabSignUp" class="tab-btn ${isSignup ? 'active' : ''}" onclick="switchTab('signup')">Sign Up</button>
    </div>

    <form id="loginForm" method="POST" action="/api/login" style="display:${isSignup ? 'none' : 'block'};">
      <label for="username">Username or Email</label>
      <input id="username" name="username" type="text" autocomplete="username" placeholder="Enter your username or email" ${requireUsername ? 'required' : ''}>
      <label for="password">Password or One-Time Setup Code</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required placeholder="Enter password or admin setup code">
      <div class="hint">First-time user or reset password? Enter the one-time Setup Code from your admin to create your own password.</div>
      <button type="submit" class="primary-btn" ${configured ? '' : 'disabled'}>Sign In</button>
    </form>

    <form id="signupForm" method="POST" action="/api/signup" style="display:${isSignup ? 'block' : 'none'};">
      <label for="suUsername">Username</label>
      <input id="suUsername" name="username" type="text" autocomplete="username" placeholder="3–40 letters, numbers, . _ @ -" required minlength="3" maxlength="40">
      <label for="suEmail">Email Address <span style="font-weight:500;color:#94a3b8;">(optional)</span></label>
      <input id="suEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com">
      <label for="suPassword">Create Password</label>
      <input id="suPassword" name="password" type="password" autocomplete="new-password" placeholder="Minimum 6 characters" required minlength="6">
      <label for="suConfirm">Confirm Password</label>
      <input id="suConfirm" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Re-enter password" required minlength="6">
      <div class="hint">Your Included &amp; Excluded Banks preferences will be saved permanently under your account.</div>
      <button type="submit" class="primary-btn" ${configured ? '' : 'disabled'}>Create Account &amp; Sign In</button>
    </form>

    <div class="footer">Protected by server-side salted scrypt authentication • Upstash Redis</div>
  </div>
  <script>
    function applyLoginTheme(theme) {
      var isDark = theme === 'dark';
      document.body.classList.toggle('dark-mode', isDark);
      var btn = document.getElementById('btnLoginThemeToggle');
      if (btn) {
        btn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
        btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
    }
    function toggleLoginTheme() {
      var next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
      try { localStorage.setItem('fd_opt_theme_v1', next); } catch (_) {}
      applyLoginTheme(next);
    }
    try {
      applyLoginTheme(localStorage.getItem('fd_opt_theme_v1') === 'dark' ? 'dark' : 'light');
    } catch (_) {}
    function switchTab(mode) {
      var isSu = mode === 'signup';
      document.getElementById('loginForm').style.display = isSu ? 'none' : 'block';
      document.getElementById('signupForm').style.display = isSu ? 'block' : 'none';
      document.getElementById('tabSignIn').className = 'tab-btn' + (isSu ? '' : ' active');
      document.getElementById('tabSignUp').className = 'tab-btn' + (isSu ? ' active' : '');
    }
  </script>
</body>
</html>`;
}

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});
app.use(verifySameOriginMiddleware);

// Health check endpoint (public for Render health checks)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    connected: !!db
  });
});

app.get('/login', (req, res) => {
  if (!LOGIN_SCREEN_ENABLED) {
    return res.redirect('/');
  }
  const auth = getAuthConfig();
  clearSessionCookies(req, res);
  const errorMap = {
    invalid: 'Invalid username or password.',
    ratelimit: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
    not_configured: 'Authentication environment variables are not configured yet.',
    exists: 'That username is already registered. Please sign in or choose another username.',
    email_exists: 'That email address is already registered. Please sign in.',
    invalid_user: 'Username must be 3–40 characters (letters, numbers, . _ @ -).',
    invalid_email: 'Please enter a valid email address (or leave it blank).',
    short_pwd: 'Password must be at least 6 characters.',
    pwd_mismatch: 'Passwords do not match. Please try again.'
  };
  const signupErrors = ['exists', 'email_exists', 'invalid_user', 'invalid_email', 'short_pwd', 'pwd_mismatch'];
  return res.status(200).send(renderLoginPage({
    configured: auth.isConfigured,
    requireUsername: auth.userMap.size > 0 && !auth.sharedPassword,
    errorMessage: errorMap[req.query.err] || '',
    mode: req.query.mode === 'signup' || signupErrors.includes(req.query.err) ? 'signup' : 'signin'
  }));
});

app.post('/api/signup', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rate = await checkRateLimitAsync(`auth:${clientIp}`);
  const wantsHtml = (req.headers.accept || '').includes('text/html') && !req.is('application/json');

  if (rate.blocked) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=ratelimit');
    return res.status(429).json({ error: `Too many attempts. Retry in ${rate.retryAfterSec}s.` });
  }

  const body = req.body || {};
  const uname = String(body.username || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const pwd = String(body.password || '');
  const confirm = body.confirmPassword !== undefined ? String(body.confirmPassword) : pwd;

  if (!/^[A-Za-z0-9._@-]{3,40}$/.test(uname)) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=invalid_user');
    return res.status(400).json({ error: 'Username must be 3–40 characters (letters, numbers, . _ @ -).' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=invalid_email');
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (pwd.length < 6) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=short_pwd');
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (pwd !== confirm) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=pwd_mismatch');
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const users = await loadServerUsersAsync();
  if (users.some(u => u && String(u.username || '').toLowerCase() === uname.toLowerCase())) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=exists');
    return res.status(409).json({ error: `Username "${uname}" is already registered.` });
  }
  if (email && users.some(u => u && u.email && String(u.email).toLowerCase() === email)) {
    if (wantsHtml) return res.redirect('/login?mode=signup&err=email_exists');
    return res.status(409).json({ error: 'That email address is already registered. Please sign in.' });
  }

  const auth = getAuthConfig();
  const sessionId = `sid_${crypto.randomBytes(8).toString('hex')}`;
  const newUser = {
    username: uname,
    email,
    emailVerified: false,
    role: 'user',
    passwordHash: hashPasswordScrypt(pwd),
    mustSetPassword: false,
    builtIn: false,
    createdAt: new Date().toISOString().slice(0, 10),
    prefs: null,
    loginHistory: []
  };
  appendLoginSession(newUser, sessionId);
  users.push(newUser);
  await saveServerUsersAsync(users);

  const sessionToken = signSessionToken(newUser.username.toLowerCase(), auth.configDigest, sessionId, 'user');
  const entryToken = signEntryToken(newUser.username.toLowerCase(), auth.configDigest);
  setLoginCookies(req, res, sessionToken, entryToken);

  if (wantsHtml) return res.redirect('/');
  return res.json({ success: true, user: newUser.username, sessionId });
});

app.post('/api/login', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rate = await checkRateLimitAsync(`auth:${clientIp}`);
  const wantsHtml = (req.headers.accept || '').includes('text/html') && !req.is('application/json');

  if (rate.blocked) {
    if (wantsHtml) return res.redirect('/login?err=ratelimit');
    return res.status(429).json({ error: `Too many failed attempts. Retry in ${rate.retryAfterSec}s.` });
  }

  const auth = getAuthConfig();
  if (!auth.isConfigured) {
    if (wantsHtml) return res.redirect('/login?err=not_configured');
    return res.status(503).json({ error: 'Authentication is not configured on the server.' });
  }

  const username = String((req.body && req.body.username) || '').trim().toLowerCase();
  const password = String((req.body && req.body.password) || '').trim();

  let authenticatedUser = null;
  let authenticatedRole = 'user';
  let userRecordNeedsSave = false;
  const serverUsers = await loadServerUsersAsync();
  const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);

  if (password && dbUser) {
    if (dbUser.mustSetPassword || !dbUser.passwordHash) {
      if (verifyOneTimeSetupToken(password, dbUser)) {
        authenticatedUser = dbUser.username.toLowerCase();
        authenticatedRole = dbUser.role === 'admin' ? 'admin' : 'user';
        // Burn one-time setup code immediately; authenticated session now completes password creation
        delete dbUser.setupTokenHash;
        delete dbUser.setupTokenExp;
        dbUser.mustSetPassword = true;
        userRecordNeedsSave = true;
      }
    } else {
      const check = verifyPasswordAgainstHash(password, dbUser.passwordHash);
      if (check.ok) {
        authenticatedUser = dbUser.username.toLowerCase();
        authenticatedRole = dbUser.role === 'admin' ? 'admin' : 'user';
        if (check.needsUpgrade) {
          dbUser.passwordHash = hashPasswordScrypt(password);
          userRecordNeedsSave = true;
        }
      }
    }
  }

  if (!authenticatedUser && auth.userMap.size > 0 && username && auth.userMap.has(username)) {
    if (password && safeEqual(password, auth.userMap.get(username))) {
      authenticatedUser = username;
      authenticatedRole = username === DEFAULT_ADMIN_USERNAME ? 'admin' : 'user';
    }
  } else if (!authenticatedUser && auth.sharedPassword && password && username !== DEFAULT_ADMIN_USERNAME && safeEqual(password, auth.sharedPassword)) {
    // Shared access password strictly grants standard 'user' access (never admin)
    authenticatedUser = username || 'authorized-user';
    authenticatedRole = 'user';
  }

  if (!authenticatedUser) {
    await recordRateLimitAttemptAsync(`auth:${clientIp}`);
    if (wantsHtml) return res.redirect('/login?err=invalid');
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  if (userRecordNeedsSave) {
    await saveServerUsersAsync(serverUsers);
  }
  await clearRateLimitAsync(`auth:${clientIp}`);
  const sessionId = `sid_${crypto.randomBytes(8).toString('hex')}`;
  await recordUserLoginAsync(authenticatedUser, authenticatedRole, sessionId);
  const sessionToken = signSessionToken(authenticatedUser, auth.configDigest, sessionId, authenticatedRole);
  const entryToken = signEntryToken(authenticatedUser, auth.configDigest);
  setLoginCookies(req, res, sessionToken, entryToken);

  if (wantsHtml) {
    return res.redirect('/');
  }
  return res.json({ success: true, user: authenticatedUser, sessionId });
});

app.post('/api/logout', async (req, res) => {
  try {
    const auth = getAuthConfig();
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.configDigest);
    const sid = (session && session.sid) || (req.body && req.body.sessionId) || '';
    if (session && session.u && sid) {
      await recordUserLogoutAsync(session.u, sid);
    }
  } catch (_) {}
  clearSessionCookies(req, res);
  res.json({ success: true });
});

app.post('/logout', async (req, res) => {
  try {
    const auth = getAuthConfig();
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.configDigest);
    const sid = (session && session.sid) || (req.body && req.body.sid) || '';
    if (session && session.u && sid) {
      await recordUserLogoutAsync(session.u, String(sid));
    }
  } catch (_) {}
  clearSessionCookies(req, res);
  res.redirect('/login');
});

app.get('/logout', (req, res) => {
  res.status(200).send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Sign Out</title></head><body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;color:#fff;"><form method="POST" action="/logout" style="background:#1e293b;padding:24px;border-radius:12px;text-align:center;"><p>Click below to sign out safely.</p><button type="submit" style="padding:10px 18px;border:0;border-radius:8px;background:#ef4444;color:#fff;font-weight:700;cursor:pointer;">Confirm Sign Out</button></form></body></html>`);
});

async function requireAuth(req, res, next) {
  try {
    const auth = getAuthConfig();
    if (!LOGIN_SCREEN_ENABLED) {
      const cookies = parseCookies(req.headers.cookie);
      const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.configDigest);
      if (session) {
        req.authUser = session.u;
        req.authRole = session.r === 'admin' ? 'admin' : 'user';
        req.authSessionId = session.sid || '';
      } else {
        req.authUser = null;
        req.authRole = null;
        req.authSessionId = '';
      }
      req.loginScreenBypassed = true;
      return next();
    }
    if (!auth.isConfigured) {
      if (req.path.startsWith('/api/')) {
        return res.status(503).json({ error: 'Server authentication not configured.' });
      }
      return res.redirect('/login?err=not_configured');
    }

    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.configDigest);
    if (!session) {
      if (req.path.startsWith('/api/')) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      const accept = req.headers.accept || '';
      if (req.method === 'GET' && (accept.includes('text/html') || req.path === '/' || req.path === '/index.html')) {
        return res.redirect('/login');
      }
      return res.status(401).type('text/plain').send('Authentication required.');
    }

    let decodedPath = req.path;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch (_) {
      return res.status(400).type('text/plain').send('Invalid request path.');
    }

    // Require a fresh single-use entry token on every top-level document visit (/ or /index.html)
    const isDocumentEntry = (req.method === 'GET' || req.method === 'HEAD') &&
      (decodedPath === '/' || decodedPath === '/index.html' || (!decodedPath.startsWith('/api/') && !decodedPath.includes('.')));

    if (isDocumentEntry) {
      const acceptHeader = req.headers.accept || '';
      if (!acceptHeader.includes('text/html')) {
        return res.status(401).type('text/plain').send('Login required for document access.');
      }
      const entry = await consumeEntryTokenAsync(cookies[ENTRY_COOKIE_NAME], auth.configDigest);
      if (!entry) {
        clearSessionCookies(req, res);
        return res.redirect('/login');
      }
      clearEntryCookie(req, res);
    }

    req.authUser = session.u;
    req.authRole = session.r === 'admin' ? 'admin' : 'user';
    req.authSessionId = session.sid || '';
    return next();
  } catch (err) {
    return next(err);
  }
}

app.use(requireAuth);

app.get('/api/me', async (req, res) => {
  const username = String(req.authUser || '').trim().toLowerCase();
  if (!username) {
    if (!LOGIN_SCREEN_ENABLED || req.loginScreenBypassed) {
      return res.json({
        authenticated: false,
        loginDisabled: true,
        storageMode: getStorageMode()
      });
    }
    return res.status(401).json({ authenticated: false });
  }
  const serverUsers = await loadServerUsersAsync();
  const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);
  const role = (req.authRole === 'admin' && dbUser && dbUser.role === 'admin') ? 'admin' : (req.authRole === 'admin' && username === DEFAULT_ADMIN_USERNAME ? 'admin' : 'user');
  return res.json({
    authenticated: true,
    user: dbUser ? dbUser.username : username,
    role,
    sessionId: req.authSessionId || '',
    mustSetPassword: Boolean(dbUser && (dbUser.mustSetPassword || !dbUser.passwordHash)),
    prefs: (dbUser && dbUser.prefs) ? dbUser.prefs : null,
    storageMode: getStorageMode()
  });
});

app.post('/api/session/heartbeat', async (req, res) => {
  try {
    const username = String(req.authUser || '').trim().toLowerCase();
    const sid = req.authSessionId || String((req.body && req.body.sessionId) || '');
    if (username && sid) {
      await recordUserHeartbeatAsync(username, sid);
    }
    return res.json({ success: true });
  } catch (_) {
    return res.json({ success: false });
  }
});

async function requireAdminUser(req, res, next) {
  try {
    if (req.authRole !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const username = String(req.authUser || '').trim().toLowerCase();
    const auth = getAuthConfig();
    const serverUsers = await loadServerUsersAsync();
    const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);
    const isAdmin = (dbUser && dbUser.role === 'admin') || (username === DEFAULT_ADMIN_USERNAME && auth.userMap.has(username));
    if (!isAdmin) return res.status(403).json({ error: 'Admin access required.' });
    return next();
  } catch (err) {
    return res.status(500).json({ error: 'Failed to verify admin access.' });
  }
}

app.get('/api/users', requireAdminUser, async (req, res) => {
  const users = (await loadServerUsersAsync()).map(sanitizeUserForClient);
  return res.json({ users, storageMode: getStorageMode(), storageEnvKeys: getStorageEnvKeyNames() });
});

app.post('/api/users', requireAdminUser, async (req, res) => {
  const body = req.body || {};
  const uname = String(body.username || '').trim();
  const role = body.role === 'admin' ? 'admin' : 'user';
  const rawPwd = typeof body.password === 'string' ? body.password.trim() : '';
  if (!/^[A-Za-z0-9._@-]{3,40}$/.test(uname)) {
    return res.status(400).json({ error: 'Username must be 3-40 valid characters.' });
  }
  const users = await loadServerUsersAsync();
  if (users.some(u => String(u.username || '').toLowerCase() === uname.toLowerCase())) {
    return res.status(409).json({ error: `User "${uname}" already exists.` });
  }
  if (rawPwd && rawPwd.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const record = {
    username: uname,
    role,
    passwordHash: rawPwd ? hashPasswordScrypt(rawPwd) : '',
    mustSetPassword: !rawPwd,
    builtIn: false,
    createdAt: new Date().toISOString().slice(0, 10),
    prefs: null
  };
  let setupToken = '';
  if (!rawPwd) {
    setupToken = issueOneTimeSetupToken(record);
  }
  users.push(record);
  await saveServerUsersAsync(users);
  return res.json({ success: true, user: sanitizeUserForClient(record), setupToken: setupToken || undefined, storageMode: getStorageMode() });
});

app.delete('/api/users/:username', requireAdminUser, async (req, res) => {
  const target = String(req.params.username || '').trim().toLowerCase();
  if (!target || target === DEFAULT_ADMIN_USERNAME) {
    return res.status(400).json({ error: 'Cannot delete built-in admin account.' });
  }
  const users = (await loadServerUsersAsync()).filter(u => u.builtIn || String(u.username || '').toLowerCase() !== target);
  await saveServerUsersAsync(users);
  return res.json({ success: true, storageMode: getStorageMode() });
});

app.post('/api/users/reset-password', requireAdminUser, async (req, res) => {
  const targetName = String((req.body && req.body.username) || '').trim().toLowerCase();
  if (!targetName) return res.status(400).json({ error: 'Username is required.' });
  if (targetName === DEFAULT_ADMIN_USERNAME) {
    return res.status(400).json({ error: 'Use Set Password or Change Password for the built-in admin account instead of resetting to a default.' });
  }
  const users = await loadServerUsersAsync();
  const target = users.find(u => String(u.username || '').toLowerCase() === targetName);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  const setupToken = issueOneTimeSetupToken(target);
  await saveServerUsersAsync(users);
  return res.json({ success: true, user: sanitizeUserForClient(target), setupToken, storageMode: getStorageMode() });
});

app.post('/api/users/change-password', async (req, res) => {
  const uname = String(req.authUser || '').trim().toLowerCase();
  if (!uname) return res.status(401).json({ error: 'Authentication required.' });
  const currentPwd = req.body && typeof req.body.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
  const rawPwd = req.body && typeof req.body.password === 'string' ? req.body.password.trim() : '';
  if (rawPwd.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const users = await loadServerUsersAsync();
  const target = users.find(u => String(u.username || '').toLowerCase() === uname);
  if (!target) {
    return res.status(404).json({ error: 'User record not found.' });
  }
  if (!target.mustSetPassword) {
    if (!currentPwd) {
      return res.status(400).json({ error: 'Current password is required to change your password.' });
    }
    const check = verifyPasswordAgainstHash(currentPwd, target.passwordHash);
    if (!check.ok) {
      return res.status(403).json({ error: 'Current password is incorrect.' });
    }
  }
  target.passwordHash = hashPasswordScrypt(rawPwd);
  target.mustSetPassword = false;
  delete target.setupTokenHash;
  delete target.setupTokenExp;
  await saveServerUsersAsync(users);
  return res.json({ success: true, storageMode: getStorageMode() });
});

app.post('/api/users/prefs', async (req, res) => {
  const uname = String(req.authUser || '').trim().toLowerCase();
  if (!uname) return res.status(401).json({ error: 'Authentication required.' });
  const body = req.body || {};
  const prefs = {
    bankSelectionMode: body.bankSelectionMode === 'selected' ? 'selected' : 'unlimited',
    bankFilterMode: body.bankFilterMode === 'exclude' ? 'exclude' : 'include',
    selectedTargetBanks: Array.isArray(body.selectedTargetBanks)
      ? body.selectedTargetBanks.filter(b => typeof b === 'string' && b.trim()).map(b => b.trim().slice(0, 120)).slice(0, 60)
      : []
  };
  const users = await loadServerUsersAsync();
  let target = users.find(u => String(u.username || '').toLowerCase() === uname);
  if (!target) {
    target = { username: uname, role: req.authRole === 'admin' ? 'admin' : 'user', passwordHash: '', mustSetPassword: false, builtIn: false, createdAt: new Date().toISOString().slice(0, 10), prefs };
    users.push(target);
  } else {
    target.prefs = prefs;
  }
  await saveServerUsersAsync(users);
  return res.json({ success: true, prefs, storageMode: getStorageMode() });
});

app.post('/api/users/set-password', requireAdminUser, async (req, res) => {
  const targetName = String((req.body && req.body.username) || '').trim().toLowerCase();
  const rawPwd = req.body && typeof req.body.password === 'string' ? req.body.password.trim() : '';
  if (!targetName || rawPwd.length < 6) {
    return res.status(400).json({ error: 'Valid username and password (min 6 chars) required.' });
  }
  const users = await loadServerUsersAsync();
  const target = users.find(u => String(u.username || '').toLowerCase() === targetName);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  target.passwordHash = hashPasswordScrypt(rawPwd);
  target.mustSetPassword = false;
  delete target.setupTokenHash;
  delete target.setupTokenExp;
  await saveServerUsersAsync(users);
  return res.json({ success: true, user: sanitizeUserForClient(target), storageMode: getStorageMode() });
});

// Serve only explicit frontend static files after authentication (never expose server.js/configs)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  let decodedPath = req.path;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch (_) {
    return res.status(400).type('text/plain').send('Invalid request path.');
  }
  if (decodedPath === '/') {
    return res.sendFile(path.join(APP_ROOT, 'index.html'));
  }
  if (PUBLIC_APP_FILES.has(decodedPath)) {
    return res.sendFile(path.join(APP_ROOT, decodedPath.slice(1)));
  }
  return next();
});

// Ensure database directory exists
try {
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
} catch (dirErr) {
  console.warn('SQLite directory setup skipped:', dirErr.message);
}

// Initialize SQLite database
try {
  const Database = require('better-sqlite3');
  db = new Database(DB_PATH);
  console.log(`Connected to SQLite database at: ${DB_PATH}`);
} catch (e) {
  console.error('SQLite initialization fallback:', e.message);
}

// Database schema initialization
function initDatabase() {
  if (!db) return;
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS rbi_banks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bank_name TEXT UNIQUE NOT NULL,
        bank_type TEXT NOT NULL,
        senior_rate REAL NOT NULL,
        general_rate REAL NOT NULL,
        tenure_days INTEGER NOT NULL,
        tenure_label TEXT NOT NULL,
        penalty_senior REAL NOT NULL,
        penalty_general REAL NOT NULL,
        dicgc_insured INTEGER DEFAULT 1,
        last_verified TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        banks_count INTEGER NOT NULL,
        status TEXT NOT NULL,
        details TEXT
      );
    `);

    // Seed initial 30 Top RBI-scheduled banks (10 Public, 10 Private, 10 Small Finance) if empty
    const count = db.prepare('SELECT COUNT(*) as count FROM rbi_banks').get().count;
    if (count === 0) {
      console.log('Seeding initial 30 Top RBI-scheduled banks into SQLite...');
      try {
        const { syncDatabase } = require('./sync_rates');
        const result = syncDatabase(DB_PATH);
        console.log(`Successfully seeded ${result.banksCount} banks into SQLite.`);
      } catch (seedErr) {
        console.error('Error seeding SQLite data:', seedErr.message);
      }
    }
  } catch (initErr) {
    console.error('SQLite schema initialization fallback:', initErr.message);
    db = null;
  }
}

initDatabase();

// API: Get all bank rates from SQLite
app.get('/api/rates', (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database not initialized' });
  }
  try {
    const banks = db.prepare('SELECT * FROM rbi_banks ORDER BY senior_rate DESC').all();
    const lastSync = db.prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 1').get();
    res.json({
      success: true,
      count: banks.length,
      lastSync: lastSync || { timestamp: new Date().toISOString(), status: 'Initial Seed' },
      banks
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const { extractPrematureRatesForPortfolioBanks } = require('./rate_extractor');

// API: Live exact-day premature withdrawal rate & tenure slab lookup (only for portfolio banks)
app.post('/api/premature-rates', async (req, res) => {
  try {
    const body = req.body || {};
    const execDate = typeof body.execDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.execDate)
      ? body.execDate
      : new Date().toISOString().slice(0, 10);
    const fdType = typeof body.fdType === 'string' ? body.fdType : 'senior citizen FD';
    const rawBanks = Array.isArray(body.banks) ? body.banks.slice(0, 50) : [];
    const results = await extractPrematureRatesForPortfolioBanks(rawBanks, {
      appRoot: APP_ROOT,
      execDate,
      fdType,
      apiKey: process.env.GEMINI_API_KEY || '',
      timeoutMs: 6500
    });
    res.json({
      success: true,
      execDate,
      fetchedAt: new Date().toISOString(),
      results
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to extract premature rates' });
  }
});

// API: Trigger rate sync (Admin only)
app.post('/api/sync', requireAdminUser, (req, res) => {
  try {
    const { syncDatabase } = require('./sync_rates');
    const result = syncDatabase(DB_PATH);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const { resolveSmtpConfig } = require('./email_notifier');

// Built-in SMTP email endpoint with PDF attachment
app.get('/api/email-status', (req, res) => {
  const { configured } = resolveSmtpConfig();
  res.json({ configured });
});

app.post('/api/send-email', async (req, res) => {
  try {
    const rlKey = `email:${req.authUser || req.ip || 'anon'}`;
    const rate = await checkRateLimitAsync(rlKey, 5, 15 * 60 * 1000);
    if (rate.blocked) {
      return res.status(429).json({ error: `Email limit reached. Try again in ${rate.retryAfterSec}s.` });
    }
    const { to, subject, text, pdfBase64, filename } = req.body || {};
    if (!to || typeof to !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      return res.status(400).json({ error: 'Valid recipient email address is required.' });
    }
    if (pdfBase64 && (typeof pdfBase64 !== 'string' || pdfBase64.length > 14000000)) {
      return res.status(413).json({ error: 'PDF attachment exceeds 10MB limit.' });
    }
    const { configured, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = resolveSmtpConfig();
    if (!configured) {
      return res.status(503).json({
        error: 'Email service is not configured on the server yet.'
      });
    }
    await recordRateLimitAttemptAsync(rlKey, 15 * 60 * 1000);
    const safeSubject = String(subject || 'FD Optimization Program — Action Checklist').replace(/[\r\n]+/g, ' ').slice(0, 160);
    const safeFilename = String(filename || 'FD checklist.pdf').replace(/[^A-Za-z0-9._ -]/g, '_').slice(0, 80) || 'FD checklist.pdf';
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: smtpUser, pass: smtpPass }
    });
    const mailOptions = {
      from: smtpFrom || smtpUser,
      to: to.trim(),
      subject: safeSubject,
      text: String(text || 'Please find attached your FD checklist.pdf report.').slice(0, 5000),
      attachments: pdfBase64
        ? [{ filename: safeFilename, content: Buffer.from(pdfBase64, 'base64'), contentType: 'application/pdf' }]
        : []
    };
    const info = await transporter.sendMail(mailOptions);
    res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: err.message || 'Failed to send email' });
  }
});

// Catch-all route to serve index.html for SPA/Direct navigation (never expose non-app files)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  if (req.path.includes('.')) {
    return res.status(404).type('text/plain').send('Not found');
  }
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.sendFile(path.join(APP_ROOT, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FD Optimization Server running on port ${PORT}`);
    console.log(`SQLite Database Path: ${DB_PATH}`);
  });
}

module.exports = app;
