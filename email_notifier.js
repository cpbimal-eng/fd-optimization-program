/**
 * Shared SMTP Notification Helper for Daily 2:00 AM RBI Bank Sync
 */
const DEFAULT_NOTIFY_EMAIL = "cpbimal@gmail.com";

function resolveSmtpConfig() {
  const smtpUser = (
    process.env.SMTP_USER ||
    process.env.GMAIL_USER ||
    (process.env.GMAIL_APP_PASSWORD ? DEFAULT_NOTIFY_EMAIL : "")
  ).trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
  const smtpHost = (
    process.env.SMTP_HOST ||
    (smtpUser.toLowerCase().endsWith("@gmail.com") ? "smtp.gmail.com" : "")
  ).trim();
  const smtpPort = parseInt(process.env.SMTP_PORT || "465", 10) || 465;
  const smtpFrom = (process.env.SMTP_FROM || smtpUser).trim();
  return {
    configured: Boolean(smtpHost && smtpUser && smtpPass),
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    smtpFrom
  };
}

async function sendDailySyncNotificationEmail({ subject, text }) {
  const to = (process.env.NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL).trim();
  const { configured, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = resolveSmtpConfig();

  if (!configured) {
    const reason = "SMTP credentials not configured (set GMAIL_APP_PASSWORD or SMTP_HOST/SMTP_USER/SMTP_PASS)";
    console.warn(`Email notification skipped for ${to}: ${reason}`);
    return { status: "Skipped", to, reason };
  }

  let nodemailer;
  try {
    nodemailer = require("nodemailer");
  } catch (err) {
    const reason = `nodemailer package unavailable: ${err.message}`;
    console.warn(`Email notification skipped for ${to}: ${reason}`);
    return { status: "Skipped", to, reason };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: smtpUser, pass: smtpPass }
    });
    const info = await transporter.sendMail({
      from: smtpFrom || smtpUser,
      to,
      subject,
      text
    });
    console.log(`Notification email sent to ${to} (Subject: "${subject}", MessageId: ${info.messageId})`);
    return { status: "Sent", to, messageId: info.messageId };
  } catch (err) {
    console.error(`Failed to send notification email to ${to}:`, err.message);
    return { status: "Failed", to, reason: err.message };
  }
}

module.exports = { DEFAULT_NOTIFY_EMAIL, resolveSmtpConfig, sendDailySyncNotificationEmail };
