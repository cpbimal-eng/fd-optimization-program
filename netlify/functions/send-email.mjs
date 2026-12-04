import nodemailer from "nodemailer";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function getEnv(key) {
  if (typeof Netlify !== "undefined" && Netlify.env && typeof Netlify.env.get === "function") {
    return (Netlify.env.get(key) || "").trim();
  }
  return String((process && process.env && process.env[key]) || "").trim();
}

function resolveSmtp() {
  const smtpUser = getEnv("SMTP_USER") || getEnv("GMAIL_USER");
  const smtpPass = getEnv("SMTP_PASS") || getEnv("GMAIL_APP_PASSWORD");
  const smtpHost = getEnv("SMTP_HOST") || (smtpUser.toLowerCase().endsWith("@gmail.com") ? "smtp.gmail.com" : "");
  const smtpPort = parseInt(getEnv("SMTP_PORT") || "465", 10) || 465;
  const smtpFrom = getEnv("SMTP_FROM") || smtpUser;
  return {
    configured: Boolean(smtpHost && smtpUser && smtpPass),
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    smtpFrom
  };
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const body = await req.json().catch(() => null);
    const { to, subject, text, pdfBase64, filename } = body || {};
    if (!to || typeof to !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      return Response.json(
        { success: false, error: "Valid recipient email address is required." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const { configured, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = resolveSmtp();
    if (!configured) {
      return Response.json(
        { success: false, error: "Email service is not configured (missing GMAIL_USER / GMAIL_APP_PASSWORD)." },
        { status: 503, headers: CORS_HEADERS }
      );
    }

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
      to: to.trim(),
      subject: subject || "FD Optimization Program — Action Checklist",
      text: text || "Please find attached your FD checklist.pdf report.",
      attachments: pdfBase64
        ? [{ filename: filename || "FD checklist.pdf", content: Buffer.from(pdfBase64, "base64"), contentType: "application/pdf" }]
        : []
    });

    return Response.json(
      { success: true, messageId: info.messageId },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    return Response.json(
      { success: false, error: err && err.message ? err.message : "Failed to send email" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
};

export const config = {
  path: "/api/send-email",
  method: ["POST", "OPTIONS"]
};
