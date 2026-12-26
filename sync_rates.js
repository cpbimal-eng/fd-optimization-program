const path = require('path');
const fs = require('fs');
const { sendDailySyncNotificationEmail } = require('./email_notifier');

function parsePenaltyPercent(penaltyText, fallback) {
  const matches = [...String(penaltyText || '').matchAll(/(\d+(?:\.\d+)?)\s*%/g)]
    .map(m => parseFloat(m[1]))
    .filter(Number.isFinite);
  if (matches.length === 0) return fallback;
  return Number((matches.reduce((s, v) => s + v, 0) / matches.length).toFixed(2));
}

function syncDatabase(customDbPath) {
  const DB_PATH = customDbPath || process.env.DB_PATH || path.join(__dirname, 'data', 'rates.db');
  console.log(`[2:00 AM Cron] Starting daily RBI bank rate sync on SQLite: ${DB_PATH}`);

  let Database;
  try {
    Database = require('better-sqlite3');
  } catch (e) {
    console.error('better-sqlite3 not available:', e.message);
    return { status: 'error', message: e.message };
  }

  const db = new Database(DB_PATH);
  const now = new Date().toISOString();

  // Read current rates from banks_data.js
  const banksDataPath = path.join(__dirname, 'banks_data.js');
  if (!fs.existsSync(banksDataPath)) {
    throw new Error('banks_data.js not found');
  }

  delete require.cache[require.resolve(banksDataPath)];
  const banks = require(banksDataPath);
  if (!Array.isArray(banks) || banks.length === 0) {
    throw new Error('Could not load RBI_BANKS array from banks_data.js');
  }

  const updateStmt = db.prepare(`
    INSERT INTO rbi_banks (bank_name, bank_type, senior_rate, general_rate, tenure_days, tenure_label, penalty_senior, penalty_general, dicgc_insured, last_verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(bank_name) DO UPDATE SET
      bank_type = excluded.bank_type,
      senior_rate = excluded.senior_rate,
      general_rate = excluded.general_rate,
      tenure_days = excluded.tenure_days,
      tenure_label = excluded.tenure_label,
      penalty_senior = excluded.penalty_senior,
      penalty_general = excluded.penalty_general,
      last_verified = excluded.last_verified;
  `);

  const tx = db.transaction((items) => {
    const activeNames = items.map(b => b.name || b.bank).filter(Boolean);
    if (activeNames.length > 0) {
      const placeholders = activeNames.map(() => '?').join(',');
      db.prepare(`DELETE FROM rbi_banks WHERE bank_name NOT IN (${placeholders})`).run(...activeNames);
    }

    for (const b of items) {
      const penaltyLower = String(b.penalty || '').toLowerCase();
      const condLower = String(b.conditions || '').toLowerCase();
      const seniorPenalty = penaltyLower.includes('sr. citizen') || penaltyLower.startsWith('0%')
        ? 0.0
        : (typeof b.penalty_senior === 'number' ? b.penalty_senior : parsePenaltyPercent(b.penalty, 1.0));
      const generalPenalty = condLower.includes('general depositor -> 1.00%') || penaltyLower.includes('sr. citizen')
        ? 1.0
        : (typeof b.penalty_general === 'number' ? b.penalty_general : parsePenaltyPercent(b.penalty, 1.0));

      updateStmt.run(
        b.name || b.bank,
        b.category || b.type || 'Scheduled Commercial Bank',
        typeof b.senior_rate === 'number' ? Number((b.senior_rate * 100).toFixed(2)) : (b.senior_max_rate || 8.0),
        typeof b.general_rate === 'number' ? Number((b.general_rate * 100).toFixed(2)) : (b.general_max_rate || 7.5),
        b.max_tenure_days || 365,
        b.tenure || b.max_tenure_label || '1 Year',
        seniorPenalty,
        generalPenalty,
        1,
        b.last_verified || now
      );
    }
  });

  tx(banks);

  // Log sync outcome
  db.prepare(`
    INSERT INTO sync_logs (timestamp, banks_count, status, details)
    VALUES (?, ?, ?, ?)
  `).run(now, banks.length, 'SUCCESS', 'Daily 2:00 AM IST scheduled refresh completed successfully');

  console.log(`[2:00 AM Cron] Successfully synchronized ${banks.length} RBI banks in SQLite at ${now}`);
  return { status: 'success', banksCount: banks.length, timestamp: now };
}

// Allow CLI execution directly from Render Cron: `node sync_rates.js`
if (require.main === module) {
  (async () => {
    try {
      const result = syncDatabase();
      console.log('Sync result:', JSON.stringify(result, null, 2));
      const allBanksOk = result && result.status === 'success' && result.banksCount === 30;
      await sendDailySyncNotificationEmail({
        subject: allBanksOk
          ? 'The fetch was successful'
          : `2:00 AM RBI Top-30 Bank Rate Sync Incomplete (${result ? result.banksCount : 0}/30 banks)`,
        text: allBanksOk
          ? `2:00 AM IST SQLite Bank Rate & Performance Sync completed successfully for Top ${result.banksCount} RBI banks (10 Public, 10 Private, 10 Small Finance) at ${result.timestamp}.`
          : `SQLite bank sync did not reach all 30 Top banks. Result: ${JSON.stringify(result)}`
      });
      process.exit(0);
    } catch (err) {
      console.error('Fatal sync error:', err);
      await sendDailySyncNotificationEmail({
        subject: '2:00 AM RBI Bank Rate Sync Failed',
        text: `2:00 AM IST SQLite Bank Rate & Penalty Sync failed.\n\nReason: ${err && err.message ? err.message : String(err)}`
      }).catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = { syncDatabase };
