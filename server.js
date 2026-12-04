const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'rates.db');

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});
app.use(express.static(path.join(__dirname), { etag: false, lastModified: false, maxAge: 0 }));

// Ensure database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize SQLite database
let db;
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

  // Seed default 44 banks if empty
  const count = db.prepare('SELECT COUNT(*) as count FROM rbi_banks').get().count;
  if (count === 0) {
    console.log('Seeding initial 44 RBI-scheduled banks into SQLite...');
    try {
      const { syncDatabase } = require('./sync_rates');
      const result = syncDatabase(DB_PATH);
      console.log(`Successfully seeded ${result.banksCount} banks into SQLite.`);
    } catch (seedErr) {
      console.error('Error seeding SQLite data:', seedErr.message);
    }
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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    dbPath: DB_PATH,
    connected: !!db
  });
});

// Catch-all route to serve index.html for SPA/Direct navigation
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`FD Optimization Server running on port ${PORT}`);
  console.log(`SQLite Database Path: ${DB_PATH}`);
});
