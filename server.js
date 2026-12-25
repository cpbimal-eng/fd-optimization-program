const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 3000;
const APP_ROOT = fs.existsSync(path.join(__dirname, 'index.html')) ? __dirname : process.cwd();
const DB_PATH = process.env.DB_PATH || (process.env.VERCEL ? path.join('/tmp', 'rates.db') : path.join(APP_ROOT, 'data', 'rates.db'));
const AUTH_SECRET = process.env.AUTH_SECRET || crypto
  .createHmac('sha256', 'fd-opt-session-fallback-v1')
  .update(`${process.env.APP_USERS || ''}|${process.env.APP_ACCESS_PASSWORD || ''}|${process.env.VERCEL_PROJECT_ID || ''}`)
  .digest('hex');
const SESSION_COOKIE_NAME = 'fd_auth_session';
const ENTRY_COOKIE_NAME = 'fd_entry_ok';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ENTRY_TTL_MS = 60 * 1000;
const usedEntryTokens = new Map();

const PUBLIC_APP_FILES = new Set([
  '/index.html',
  '/styles.css',
  '/app.js',
  '/banks_data.js',
  '/tenure_slab_utils.js',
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
// SHA-256 hex digest of default admin password (plaintext is never stored)
const DEFAULT_ADMIN_PWD_HASH = 'd838d3c48112b2a58498d5956db34ff6e5fc5e1bffe3f6f99e8d9981bd34c2cf';
const USERS_STORE_PATH = process.env.USERS_STORE_PATH || (process.env.VERCEL ? path.join('/tmp', 'fd_users.json') : path.join(APP_ROOT, 'data', 'fd_users.json'));

function sha256HexServer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex');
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
  const existingAdmin = users.find(u => u && String(u.username || '').toLowerCase() === DEFAULT_ADMIN_USERNAME);
  if (!existingAdmin) {
    users.unshift({
      username: DEFAULT_ADMIN_USERNAME,
      role: 'admin',
      passwordHash: DEFAULT_ADMIN_PWD_HASH,
      mustSetPassword: false,
      builtIn: true,
      createdAt: '2026-12-25',
      prefs: null
    });
  } else {
    existingAdmin.builtIn = true;
    existingAdmin.role = 'admin';
    if (!existingAdmin.passwordHash) {
      existingAdmin.passwordHash = DEFAULT_ADMIN_PWD_HASH;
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
const OTP_TTL_SEC = 600; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;
const otpMemoryStore = new Map();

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

function getEmailProviderConfig() {
  const resendKey = String(process.env.RESEND_API_KEY || '').trim();
  const brevoKey = String(process.env.BREVO_API_KEY || '').trim();
  const fromEmail = String(process.env.OTP_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || 'FD Optimization Program <onboarding@resend.dev>').trim();
  if (resendKey) return { provider: 'resend', apiKey: resendKey, fromEmail };
  if (brevoKey) return { provider: 'brevo', apiKey: brevoKey, fromEmail };
  return null;
}

async function storeOtpRecordAsync(emailKey, record) {
  const redis = getUpstashConfig();
  const k = `fd_opt_otp_v1:${emailKey}`;
  if (redis) {
    try {
      await fetch(`${redis.url}/set/${encodeURIComponent(k)}?EX=${OTP_TTL_SEC}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}`, 'Content-Type': 'text/plain' },
        body: JSON.stringify(record)
      });
      return true;
    } catch (_) {}
  }
  otpMemoryStore.set(k, record);
  return true;
}

async function loadOtpRecordAsync(emailKey) {
  const redis = getUpstashConfig();
  const k = `fd_opt_otp_v1:${emailKey}`;
  if (redis) {
    try {
      const resp = await fetch(`${redis.url}/get/${encodeURIComponent(k)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store'
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data.result === 'string' && data.result) {
          return JSON.parse(data.result);
        }
        return null;
      }
    } catch (_) {}
  }
  const mem = otpMemoryStore.get(k);
  if (mem && mem.expiresAt > Date.now()) return mem;
  return null;
}

async function deleteOtpRecordAsync(emailKey) {
  const redis = getUpstashConfig();
  const k = `fd_opt_otp_v1:${emailKey}`;
  otpMemoryStore.delete(k);
  if (redis) {
    try {
      await fetch(`${redis.url}/del/${encodeURIComponent(k)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` }
      });
    } catch (_) {}
  }
}

async function sendOtpEmailAsync(toEmail, otpCode, username) {
  const cfg = getEmailProviderConfig();
  if (!cfg) {
    return { ok: false, notConfigured: true, error: 'Email OTP delivery is not configured yet. Add RESEND_API_KEY (or BREVO_API_KEY) and OTP_FROM_EMAIL in Vercel Environment Variables and redeploy.' };
  }
  const subject = `${otpCode} is your FD Optimization Program verification code`;
  const html = `<div style="font-family:system-ui,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;">
    <h2 style="margin:0 0 8px;color:#0f172a;">Verify your email</h2>
    <p style="margin:0 0 16px;color:#475569;font-size:14px;">Hi <strong>${String(username || 'there').replace(/[<>&"]/g, '')}</strong>, enter this 6-digit code to finish creating your FD Optimization Program account:</p>
    <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px;background:#f0f9ff;color:#0369a1;border-radius:10px;margin-bottom:16px;">${otpCode}</div>
    <p style="margin:0;color:#64748b;font-size:12px;">This code expires in 10 minutes. If you did not request this, you can safely ignore this email.</p>
  </div>`;

  if (cfg.provider === 'resend') {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from: cfg.fromEmail, to: [toEmail], subject, html })
    });
    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => '');
      return { ok: false, error: `Email provider rejected send (HTTP ${resp.status}). ${errTxt.slice(0, 180)}` };
    }
    return { ok: true };
  }

  if (cfg.provider === 'brevo') {
    const senderMatch = cfg.fromEmail.match(/^(.*)<(.+)>$/);
    const sender = senderMatch
      ? { name: senderMatch[1].trim() || 'FD Optimization Program', email: senderMatch[2].trim() }
      : { name: 'FD Optimization Program', email: cfg.fromEmail };
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': cfg.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sender, to: [{ email: toEmail }], subject, htmlContent: html })
    });
    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => '');
      return { ok: false, error: `Email provider rejected send (HTTP ${resp.status}). ${errTxt.slice(0, 180)}` };
    }
    return { ok: true };
  }

  return { ok: false, notConfigured: true, error: 'Unsupported email provider.' };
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

  const isConfigured = userMap.size > 0 || Boolean(sharedPassword) || Boolean(DEFAULT_ADMIN_PWD_HASH);
  const configDigest = crypto
    .createHash('sha256')
    .update(`${rawUsers}|${sharedPassword}|${DEFAULT_ADMIN_PWD_HASH}`, 'utf8')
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
    cookies[key] = decodeURIComponent(val);
  });
  return cookies;
}

function signSessionToken(username, configDigest, sessionId = '') {
  const payload = Buffer.from(
    JSON.stringify({ u: username, d: configDigest, sid: sessionId || '', exp: Date.now() + SESSION_TTL_MS }),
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

function consumeEntryToken(token, configDigest) {
  const now = Date.now();
  for (const [key, exp] of usedEntryTokens.entries()) {
    if (exp <= now) usedEntryTokens.delete(key);
  }

  const payload = verifySessionToken(token, configDigest);
  if (!payload || !payload.jti || usedEntryTokens.has(payload.jti)) {
    return null;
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

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { blocked: false };
  }
  if (entry.count >= 10) {
    return { blocked: true, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { blocked: false };
}

function recordFailedAttempt(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

let db;

function renderLoginPage({ configured, requireUsername = false, errorMessage = '', mode = 'signin', emailOtpConfigured = false }) {
  const setupBanner = configured
    ? ''
    : '<div class="notice warn">Access credentials are not configured yet. Set <strong>APP_USERS</strong> (e.g. <code>user@example.com:password</code>) or <strong>APP_ACCESS_PASSWORD</strong> in your Vercel Environment Variables.</div>';
  const errBanner = errorMessage
    ? `<div class="notice err">${errorMessage.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]))}</div>`
    : '';
  const isSignup = mode === 'signup';
  const otpSetupNote = emailOtpConfigured
    ? ''
    : '<div class="notice warn" style="font-size:12px;">Email OTP sender not configured yet. Admin must add <code>RESEND_API_KEY</code> (or <code>BREVO_API_KEY</code>) and <code>OTP_FROM_EMAIL</code> in Vercel Environment Variables to send verification codes.</div>';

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
    button.link-btn { width: 100%; margin-top: 8px; background: transparent; border: 0; color: #1d4ed8; font-size: 13px; font-weight: 700; cursor: pointer; }
    .notice { padding: 10px 12px; border-radius: 10px; font-size: 13px; margin-bottom: 12px; line-height: 1.4; }
    .notice.err { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
    .notice.ok { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .notice.warn { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .hint { font-size: 11.5px; color: #64748b; margin: -6px 0 12px; }
    .footer { margin-top: 16px; font-size: 11.5px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">FD Optimization Program</span>
    <h1>Welcome</h1>
    <p class="sub">Sign in or register a new account with email OTP verification.</p>
    ${setupBanner}
    ${errBanner}
    <div class="tabs" role="tablist">
      <button type="button" id="tabSignIn" class="tab-btn ${isSignup ? '' : 'active'}" onclick="switchTab('signin')">Sign In</button>
      <button type="button" id="tabSignUp" class="tab-btn ${isSignup ? 'active' : ''}" onclick="switchTab('signup')">Sign Up</button>
    </div>

    <form id="loginForm" method="POST" action="/api/login" style="display:${isSignup ? 'none' : 'block'};">
      <label for="username">Username or Email</label>
      <input id="username" name="username" type="text" autocomplete="username" placeholder="Enter your username or email" ${requireUsername ? 'required' : ''}>
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter password (leave blank if first login / reset)">
      <div class="hint">First-time user with no password yet? Leave password blank and sign in to create your own.</div>
      <button type="submit" class="primary-btn" ${configured ? '' : 'disabled'}>Sign In</button>
    </form>

    <div id="signupWrap" style="display:${isSignup ? 'block' : 'none'};">
      ${otpSetupNote}
      <div id="suMsg" class="notice" style="display:none;"></div>
      <div id="suStep1">
        <label for="suUsername">Username</label>
        <input id="suUsername" type="text" autocomplete="username" placeholder="3–40 letters, numbers, . _ @ -">
        <label for="suEmail">Email Address</label>
        <input id="suEmail" type="email" autocomplete="email" placeholder="you@example.com">
        <label for="suPassword">Create Password</label>
        <input id="suPassword" type="password" autocomplete="new-password" placeholder="Minimum 6 characters">
        <label for="suConfirm">Confirm Password</label>
        <input id="suConfirm" type="password" autocomplete="new-password" placeholder="Re-enter password">
        <button type="button" id="btnSendOtp" class="primary-btn" onclick="sendSignupOtp()">Send Email OTP</button>
      </div>
      <div id="suStep2" style="display:none;">
        <label for="suOtp">Enter 6-Digit Email OTP</label>
        <input id="suOtp" type="text" inputmode="numeric" maxlength="6" placeholder="000000" style="letter-spacing:6px;text-align:center;font-weight:800;font-size:18px;">
        <button type="button" id="btnVerifyOtp" class="primary-btn" onclick="verifySignupOtp()">Verify OTP &amp; Create Account</button>
        <button type="button" class="link-btn" onclick="resetSignupSteps()">← Edit email / Resend OTP</button>
      </div>
    </div>

    <div class="footer">Protected by server-side SHA-256 authentication • Upstash Redis</div>
  </div>
  <script>
    function switchTab(mode) {
      var isSu = mode === 'signup';
      document.getElementById('loginForm').style.display = isSu ? 'none' : 'block';
      document.getElementById('signupWrap').style.display = isSu ? 'block' : 'none';
      document.getElementById('tabSignIn').className = 'tab-btn' + (isSu ? '' : ' active');
      document.getElementById('tabSignUp').className = 'tab-btn' + (isSu ? ' active' : '');
    }
    function showSuMsg(txt, ok) {
      var el = document.getElementById('suMsg');
      el.textContent = txt;
      el.className = 'notice ' + (ok ? 'ok' : 'err');
      el.style.display = 'block';
    }
    function resetSignupSteps() {
      document.getElementById('suStep1').style.display = 'block';
      document.getElementById('suStep2').style.display = 'none';
    }
    async function sendSignupOtp() {
      var username = document.getElementById('suUsername').value.trim();
      var email = document.getElementById('suEmail').value.trim();
      var password = document.getElementById('suPassword').value;
      var confirmPassword = document.getElementById('suConfirm').value;
      var btn = document.getElementById('btnSendOtp');
      btn.disabled = true;
      btn.textContent = 'Sending OTP...';
      try {
        var r = await fetch('/api/signup/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: username, email: email, password: password, confirmPassword: confirmPassword })
        });
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok) {
          showSuMsg(d.error || 'Could not send OTP.', false);
        } else {
          showSuMsg('A 6-digit verification code was sent to ' + email + '. It expires in 10 minutes.', true);
          document.getElementById('suStep1').style.display = 'none';
          document.getElementById('suStep2').style.display = 'block';
          document.getElementById('suOtp').focus();
        }
      } catch (e) {
        showSuMsg('Network error sending OTP. Please try again.', false);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Email OTP';
      }
    }
    async function verifySignupOtp() {
      var email = document.getElementById('suEmail').value.trim();
      var otp = document.getElementById('suOtp').value.trim();
      var btn = document.getElementById('btnVerifyOtp');
      btn.disabled = true;
      btn.textContent = 'Verifying...';
      try {
        var r = await fetch('/api/signup/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email, otp: otp })
        });
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok) {
          showSuMsg(d.error || 'Invalid OTP code.', false);
          btn.disabled = false;
          btn.textContent = 'Verify OTP & Create Account';
          return;
        }
        showSuMsg('Email verified! Signing you in...', true);
        window.location.href = '/';
      } catch (e) {
        showSuMsg('Network error verifying OTP. Please try again.', false);
        btn.disabled = false;
        btn.textContent = 'Verify OTP & Create Account';
      }
    }
  </script>
</body>
</html>`;
}

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

// Health check endpoint (public for Render health checks)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    connected: !!db
  });
});

app.get('/login', (req, res) => {
  const auth = getAuthConfig();
  clearSessionCookies(req, res);
  const errorMap = {
    invalid: 'Invalid username or password.',
    ratelimit: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
    not_configured: 'Authentication environment variables are not configured yet.'
  };
  return res.status(200).send(renderLoginPage({
    configured: auth.isConfigured,
    requireUsername: auth.userMap.size > 0 && !auth.sharedPassword,
    errorMessage: errorMap[req.query.err] || '',
    mode: req.query.mode === 'signup' ? 'signup' : 'signin',
    emailOtpConfigured: Boolean(getEmailProviderConfig())
  }));
});

app.post('/api/signup/send-otp', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rate = checkRateLimit(clientIp);
  if (rate.blocked) {
    return res.status(429).json({ error: `Too many attempts. Retry in ${rate.retryAfterSec}s.` });
  }
  const body = req.body || {};
  const uname = String(body.username || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const pwd = String(body.password || '');
  const confirm = body.confirmPassword !== undefined ? String(body.confirmPassword) : pwd;

  if (!/^[A-Za-z0-9._@-]{3,40}$/.test(uname)) {
    return res.status(400).json({ error: 'Username must be 3–40 characters (letters, numbers, . _ @ -).' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (pwd.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (pwd !== confirm) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const users = await loadServerUsersAsync();
  if (users.some(u => u && String(u.username || '').toLowerCase() === uname.toLowerCase())) {
    return res.status(409).json({ error: `Username "${uname}" is already registered.` });
  }
  if (users.some(u => u && u.email && String(u.email).toLowerCase() === email)) {
    return res.status(409).json({ error: 'That email address is already registered. Please sign in.' });
  }

  if (!getEmailProviderConfig()) {
    return res.status(503).json({
      error: 'Email OTP delivery is not configured yet. Admin must add RESEND_API_KEY (or BREVO_API_KEY) and OTP_FROM_EMAIL in Vercel Environment Variables and redeploy.'
    });
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const mailResult = await sendOtpEmailAsync(email, otpCode, uname);
  if (!mailResult.ok) {
    return res.status(mailResult.notConfigured ? 503 : 502).json({ error: mailResult.error || 'Could not send OTP email.' });
  }

  await storeOtpRecordAsync(email, {
    username: uname,
    email,
    passwordHash: sha256HexServer(pwd),
    otpHash: sha256HexServer(otpCode),
    attempts: 0,
    expiresAt: Date.now() + OTP_TTL_SEC * 1000
  });
  return res.json({ success: true, message: 'OTP sent to your email.' });
});

app.post('/api/signup/verify-otp', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rate = checkRateLimit(clientIp);
  if (rate.blocked) {
    return res.status(429).json({ error: `Too many attempts. Retry in ${rate.retryAfterSec}s.` });
  }
  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  const otp = String((req.body && req.body.otp) || '').trim();
  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Enter the 6-digit OTP sent to your email.' });
  }

  const rec = await loadOtpRecordAsync(email);
  if (!rec || !rec.expiresAt || rec.expiresAt <= Date.now()) {
    await deleteOtpRecordAsync(email);
    return res.status(400).json({ error: 'OTP expired or not found. Please request a new code.' });
  }
  if ((rec.attempts || 0) >= OTP_MAX_ATTEMPTS) {
    await deleteOtpRecordAsync(email);
    return res.status(429).json({ error: 'Too many wrong OTP attempts. Please request a new code.' });
  }
  if (!safeEqual(sha256HexServer(otp), rec.otpHash)) {
    rec.attempts = (rec.attempts || 0) + 1;
    await storeOtpRecordAsync(email, rec);
    return res.status(401).json({ error: `Incorrect OTP. ${OTP_MAX_ATTEMPTS - rec.attempts} attempts left.` });
  }

  const users = await loadServerUsersAsync();
  if (users.some(u => u && String(u.username || '').toLowerCase() === String(rec.username).toLowerCase())) {
    await deleteOtpRecordAsync(email);
    return res.status(409).json({ error: 'That username is already registered.' });
  }
  if (users.some(u => u && u.email && String(u.email).toLowerCase() === email)) {
    await deleteOtpRecordAsync(email);
    return res.status(409).json({ error: 'That email address is already registered.' });
  }

  const auth = getAuthConfig();
  const sessionId = `sid_${crypto.randomBytes(8).toString('hex')}`;
  const newUser = {
    username: rec.username,
    email,
    emailVerified: true,
    role: 'user',
    passwordHash: rec.passwordHash,
    mustSetPassword: false,
    builtIn: false,
    createdAt: new Date().toISOString().slice(0, 10),
    prefs: null,
    loginHistory: []
  };
  appendLoginSession(newUser, sessionId);
  users.push(newUser);
  await saveServerUsersAsync(users);
  await deleteOtpRecordAsync(email);

  const sessionToken = signSessionToken(newUser.username.toLowerCase(), auth.configDigest, sessionId);
  const entryToken = signEntryToken(newUser.username.toLowerCase(), auth.configDigest);
  setLoginCookies(req, res, sessionToken, entryToken);
  return res.json({ success: true, user: newUser.username, sessionId });
});

app.post('/api/login', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rate = checkRateLimit(clientIp);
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
  const submittedHash = sha256HexServer(password);
  const serverUsers = await loadServerUsersAsync();
  const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);

  if (username === DEFAULT_ADMIN_USERNAME && safeEqual(submittedHash, DEFAULT_ADMIN_PWD_HASH)) {
    authenticatedUser = DEFAULT_ADMIN_USERNAME;
    authenticatedRole = 'admin';
  } else if (dbUser) {
    if (dbUser.mustSetPassword || !dbUser.passwordHash) {
      if (!password) {
        authenticatedUser = dbUser.username.toLowerCase();
        authenticatedRole = dbUser.role === 'admin' ? 'admin' : 'user';
      }
    } else if (password && safeEqual(submittedHash, dbUser.passwordHash)) {
      authenticatedUser = dbUser.username.toLowerCase();
      authenticatedRole = dbUser.role === 'admin' ? 'admin' : 'user';
    }
  }

  if (!authenticatedUser && auth.userMap.size > 0 && username && auth.userMap.has(username)) {
    if (safeEqual(password, auth.userMap.get(username))) {
      authenticatedUser = username;
      authenticatedRole = username === DEFAULT_ADMIN_USERNAME ? 'admin' : 'user';
    }
  } else if (!authenticatedUser && auth.sharedPassword && password && safeEqual(password, auth.sharedPassword)) {
    authenticatedUser = username || 'authorized-user';
    authenticatedRole = authenticatedUser === DEFAULT_ADMIN_USERNAME ? 'admin' : 'user';
  }

  if (!authenticatedUser) {
    recordFailedAttempt(clientIp);
    if (wantsHtml) return res.redirect('/login?err=invalid');
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  loginAttempts.delete(clientIp);
  const sessionId = `sid_${crypto.randomBytes(8).toString('hex')}`;
  await recordUserLoginAsync(authenticatedUser, authenticatedRole, sessionId);
  const sessionToken = signSessionToken(authenticatedUser, auth.configDigest, sessionId);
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

app.get('/logout', async (req, res) => {
  try {
    const auth = getAuthConfig();
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME], auth.configDigest);
    const sid = (session && session.sid) || (req.query && req.query.sid) || '';
    if (session && session.u && sid) {
      await recordUserLogoutAsync(session.u, String(sid));
    }
  } catch (_) {}
  clearSessionCookies(req, res);
  res.redirect('/login');
});

function requireAuth(req, res, next) {
  const auth = getAuthConfig();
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
    const entry = consumeEntryToken(cookies[ENTRY_COOKIE_NAME], auth.configDigest);
    if (!entry) {
      clearSessionCookies(req, res);
      return res.redirect('/login');
    }
    clearEntryCookie(req, res);
  }

  req.authUser = session.u;
  req.authSessionId = session.sid || '';
  return next();
}

app.use(requireAuth);

app.get('/api/me', async (req, res) => {
  const username = String(req.authUser || '').trim().toLowerCase();
  if (!username) return res.status(401).json({ authenticated: false });
  const serverUsers = await loadServerUsersAsync();
  const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);
  const role = (username === DEFAULT_ADMIN_USERNAME || (dbUser && dbUser.role === 'admin')) ? 'admin' : 'user';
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
    const username = String(req.authUser || '').trim().toLowerCase();
    const serverUsers = await loadServerUsersAsync();
    const dbUser = serverUsers.find(u => u && String(u.username || '').toLowerCase() === username);
    const isAdmin = username === DEFAULT_ADMIN_USERNAME || (dbUser && dbUser.role === 'admin');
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
  const rawHash = typeof body.passwordHash === 'string' && /^[a-f0-9]{64}$/i.test(body.passwordHash) ? body.passwordHash.toLowerCase() : '';
  const rawPwd = typeof body.password === 'string' ? body.password : '';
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
  const passwordHash = rawHash || (rawPwd ? sha256HexServer(rawPwd) : '');
  const record = {
    username: uname,
    role,
    passwordHash,
    mustSetPassword: !passwordHash,
    builtIn: false,
    createdAt: new Date().toISOString().slice(0, 10),
    prefs: null
  };
  users.push(record);
  await saveServerUsersAsync(users);
  return res.json({ success: true, user: sanitizeUserForClient(record), storageMode: getStorageMode() });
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
  const users = await loadServerUsersAsync();
  const target = users.find(u => String(u.username || '').toLowerCase() === targetName);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.builtIn && targetName === DEFAULT_ADMIN_USERNAME) {
    target.passwordHash = DEFAULT_ADMIN_PWD_HASH;
    target.mustSetPassword = false;
  } else {
    target.passwordHash = '';
    target.mustSetPassword = true;
  }
  await saveServerUsersAsync(users);
  return res.json({ success: true, user: sanitizeUserForClient(target), storageMode: getStorageMode() });
});

app.post('/api/users/change-password', async (req, res) => {
  const uname = String(req.authUser || '').trim().toLowerCase();
  const rawHash = req.body && typeof req.body.passwordHash === 'string' && /^[a-f0-9]{64}$/i.test(req.body.passwordHash) ? req.body.passwordHash.toLowerCase() : '';
  const rawPwd = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!rawHash && rawPwd.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const users = await loadServerUsersAsync();
  let target = users.find(u => String(u.username || '').toLowerCase() === uname);
  if (!target) {
    target = { username: uname, role: 'user', passwordHash: '', mustSetPassword: false, builtIn: false, createdAt: new Date().toISOString().slice(0, 10), prefs: null };
    users.push(target);
  }
  target.passwordHash = rawHash || sha256HexServer(rawPwd);
  target.mustSetPassword = false;
  await saveServerUsersAsync(users);
  return res.json({ success: true, storageMode: getStorageMode() });
});

app.post('/api/users/prefs', async (req, res) => {
  const uname = String(req.authUser || '').trim().toLowerCase();
  const body = req.body || {};
  const prefs = {
    bankSelectionMode: body.bankSelectionMode === 'selected' ? 'selected' : 'unlimited',
    bankFilterMode: body.bankFilterMode === 'exclude' ? 'exclude' : 'include',
    selectedTargetBanks: Array.isArray(body.selectedTargetBanks) ? body.selectedTargetBanks.slice(0, 60) : []
  };
  const users = await loadServerUsersAsync();
  let target = users.find(u => String(u.username || '').toLowerCase() === uname);
  if (!target) {
    target = { username: uname, role: uname === DEFAULT_ADMIN_USERNAME ? 'admin' : 'user', passwordHash: '', mustSetPassword: false, builtIn: false, createdAt: new Date().toISOString().slice(0, 10), prefs };
    users.push(target);
  } else {
    target.prefs = prefs;
  }
  await saveServerUsersAsync(users);
  return res.json({ success: true, prefs, storageMode: getStorageMode() });
});

app.post('/api/users/set-password', requireAdminUser, async (req, res) => {
  const targetName = String((req.body && req.body.username) || '').trim().toLowerCase();
  const rawHash = req.body && typeof req.body.passwordHash === 'string' && /^[a-f0-9]{64}$/i.test(req.body.passwordHash) ? req.body.passwordHash.toLowerCase() : '';
  const rawPwd = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!targetName || (!rawHash && rawPwd.length < 6)) {
    return res.status(400).json({ error: 'Valid username and password (min 6 chars) required.' });
  }
  const users = await loadServerUsersAsync();
  const target = users.find(u => String(u.username || '').toLowerCase() === targetName);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  target.passwordHash = rawHash || sha256HexServer(rawPwd);
  target.mustSetPassword = false;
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

// API: Trigger rate sync
app.post('/api/sync', (req, res) => {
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
    const { to, subject, text, pdfBase64, filename } = req.body || {};
    if (!to || typeof to !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      return res.status(400).json({ error: 'Valid recipient email address is required.' });
    }
    const { configured, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = resolveSmtpConfig();
    if (!configured) {
      return res.status(503).json({
        error: 'Email service is not configured on the server yet.'
      });
    }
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
      subject: subject || 'FD Optimization Program — Action Checklist',
      text: text || 'Please find attached your FD checklist.pdf report.',
      attachments: pdfBase64
        ? [{ filename: filename || 'FD checklist.pdf', content: Buffer.from(pdfBase64, 'base64'), contentType: 'application/pdf' }]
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
