/**
 * Daily RBI 44-Bank Rate & Penalty Verification / Sync Script
 * Executed at 2:00 AM IST (20:30 UTC) via .github/workflows/daily_rate_sync.yml
 */
const fs = require("fs");
const path = require("path");

const BANKS_PATH = path.join(__dirname, "banks_data.js");
const REQUEST_TIMEOUT_MS = 15000;
const CONCURRENCY = 5;

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchPageText(url) {
  if (!url) return { ok: false, status: 0, text: "" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RBI-FD-Optimizer-Sync/1.0)",
        "Accept": "text/html,application/xhtml+xml"
      }
    });
    if (!res.ok) return { ok: false, status: res.status, text: "" };
    const html = await res.text();
    return { ok: true, status: res.status, text: stripHtml(html).slice(0, 18000) };
  } catch (err) {
    return { ok: false, status: 0, text: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function isValidRate(r) {
  return typeof r === "number" && Number.isFinite(r) && r >= 0.03 && r <= 0.11;
}

async function extractWithGemini(bank, rateText, penaltyText, apiKey) {
  const prompt = [
    `You are verifying Indian RBI retail Fixed Deposit (< Rs 3 Crore, callable) rates and premature withdrawal penalty for "${bank.name}".`,
    `Current stored record:`,
    JSON.stringify({
      senior_rate: bank.senior_rate,
      general_rate: bank.general_rate,
      nro_rate: bank.nro_rate,
      nri_rate: bank.nri_rate,
      penalty: bank.penalty,
      conditions: bank.conditions,
      tenure: bank.tenure
    }),
    `Fetched rate page text:\n${rateText.slice(0, 9000)}`,
    `Fetched penalty/terms page text:\n${penaltyText.slice(0, 5000)}`,
    `Return JSON with keys: confirmed (boolean, true only if page clearly states retail FD rates), senior_rate (decimal e.g. 0.086 or null), general_rate (decimal or null), nro_rate (decimal or null), nri_rate (decimal or null), penalty (short string e.g. "1.00%" or null), tenure (short string or null), conditions (short string or null). Never guess or use >=3 Cr bulk or super-senior 80+ rates.`
  ].join("\n\n");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 }
      })
    }
  );
  if (!res.ok) return null;
  const payload = await res.json();
  const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;
  return JSON.parse(raw);
}

function summarizeCandidates(text) {
  const rateMatches = [...text.matchAll(/\b([4-9]\.\d{1,2}|10\.\d{1,2})\s*%/g)].map(m => m[1] + "%");
  return [...new Set(rateMatches)].slice(0, 6).join(", ");
}

async function processBank(bank, nowIso, apiKey) {
  const ratePage = await fetchPageText(bank.rate_url);
  const penaltyPage = bank.penalty_url && bank.penalty_url !== bank.rate_url
    ? await fetchPageText(bank.penalty_url)
    : ratePage;

  const summary = {
    name: bank.name,
    rateStatus: ratePage.ok ? `HTTP ${ratePage.status}` : `Unreachable (${ratePage.status || ratePage.error || "blocked"})`,
    penaltyStatus: penaltyPage.ok ? `HTTP ${penaltyPage.status}` : `Unreachable (${penaltyPage.status || penaltyPage.error || "blocked"})`,
    updated: false,
    candidates: ratePage.ok ? summarizeCandidates(ratePage.text) : ""
  };

  if (ratePage.ok) {
    bank.last_verified = nowIso;
  }

  if (apiKey && ratePage.ok && ratePage.text.length > 200) {
    try {
      const parsed = await extractWithGemini(bank, ratePage.text, penaltyPage.text || "", apiKey);
      if (parsed && parsed.confirmed) {
        const nextSenior = isValidRate(parsed.senior_rate) ? parsed.senior_rate : bank.senior_rate;
        const nextGeneral = isValidRate(parsed.general_rate) ? parsed.general_rate : bank.general_rate;
        if (nextGeneral <= nextSenior + 0.0001) {
          if (nextSenior !== bank.senior_rate || nextGeneral !== bank.general_rate) {
            summary.updated = true;
          }
          bank.senior_rate = Number(nextSenior.toFixed(4));
          bank.general_rate = Number(nextGeneral.toFixed(4));
          if (isValidRate(parsed.nro_rate) && parsed.nro_rate <= bank.senior_rate + 0.0001) {
            bank.nro_rate = Number(parsed.nro_rate.toFixed(4));
          }
          if (isValidRate(parsed.nri_rate) && parsed.nri_rate <= bank.senior_rate + 0.0001) {
            bank.nri_rate = Number(parsed.nri_rate.toFixed(4));
          }
        }
        if (typeof parsed.penalty === "string" && parsed.penalty.trim() && parsed.penalty.length <= 40) {
          if (parsed.penalty.trim() !== bank.penalty) summary.updated = true;
          bank.penalty = parsed.penalty.trim();
        }
        if (typeof parsed.tenure === "string" && parsed.tenure.trim() && parsed.tenure.length <= 80) {
          bank.tenure = parsed.tenure.trim();
        }
        if (typeof parsed.conditions === "string" && parsed.conditions.trim() && parsed.conditions.length <= 320) {
          bank.conditions = parsed.conditions.trim();
        }
      }
    } catch (err) {
      summary.aiError = err.message;
    }
  }

  return summary;
}

async function main() {
  const banks = require(BANKS_PATH);
  if (!Array.isArray(banks) || banks.length === 0) {
    throw new Error("Invalid RBI_BANKS array in banks_data.js");
  }

  const nowIso = new Date().toISOString();
  const apiKey = process.env.GEMINI_API_KEY || "";
  const results = [];

  for (let i = 0; i < banks.length; i += CONCURRENCY) {
    const batch = banks.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map(b => processBank(b, nowIso, apiKey)));
    results.push(...batchResults);
  }

  const output = `const RBI_BANKS = ${JSON.stringify(banks, null, 4)};\nif (typeof module !== 'undefined') module.exports = RBI_BANKS;\n`;
  fs.writeFileSync(BANKS_PATH, output, "utf8");

  const reachableCount = results.filter(r => r.rateStatus.startsWith("HTTP 2")).length;
  const updatedCount = results.filter(r => r.updated).length;
  console.log(`Synced ${banks.length} banks at ${nowIso}: ${reachableCount} rate URLs reachable, ${updatedCount} rate/penalty updates applied (AI extraction: ${apiKey ? "enabled" : "disabled"}).`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [
      `## Daily RBI 44-Bank Rate & Penalty Sync (${nowIso})`,
      `- **Mode:** ${apiKey ? "Live fetch + Gemini structured extraction" : "Live URL verification + candidate scan (set \`GEMINI_API_KEY\` secret for automated rate/penalty extraction)"}`,
      `- **Reachable rate URLs:** ${reachableCount}/${banks.length}`,
      `- **Updated rates/penalties:** ${updatedCount}`,
      "",
      "| Bank | Rate URL | Penalty URL | Updated | Observed % |",
      "| --- | --- | --- | --- | --- |",
      ...results.map(r => `| ${r.name} | ${r.rateStatus} | ${r.penaltyStatus} | ${r.updated ? "Yes" : "No"} | ${r.candidates || "—"} |`)
    ];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n", "utf8");
  }
}

main().catch(err => {
  console.error("Fatal sync error:", err);
  process.exit(1);
});
