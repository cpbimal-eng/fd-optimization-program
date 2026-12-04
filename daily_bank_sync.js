/**
 * Daily RBI 44-Bank Rate & Penalty Verification / Sync Script
 * Executed at 2:00 AM IST (20:30 UTC) via .github/workflows/daily_rate_sync.yml
 *
 * 3-Tier Fetch & Extraction Pipeline:
 *   Tier 1: Direct HTTP fetch with standard browser headers
 *   Tier 2: Playwright headless Chromium rendering for JS-driven bank pages
 *   Tier 3: Gemini Flash + Google Search grounding fallback for blocked/moved URLs
 */
const fs = require("fs");
const path = require("path");
const { sendDailySyncNotificationEmail } = require("./email_notifier");

const BANKS_PATH = path.join(__dirname, "banks_data.js");
const REQUEST_TIMEOUT_MS = 18000;
const PLAYWRIGHT_TIMEOUT_MS = 22000;
const CONCURRENCY = 4;
const SEARCH_DELAY_MS = 2500;

const PREFERRED_MODELS = [
  "gemini-3.5-flash",
  "gemini-3-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite"
];

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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

function isChallengeOrErrorPage(text) {
  const full = String(text || "");
  const head = full.slice(0, 2000);
  if (/perfdrive|radware|botmanager|verify you are human|just a moment|checking your browser/i.test(head)) {
    return true;
  }
  const hasFdKeyword = /fixed deposit|term deposit|interest rate|senior citizen|deposit scheme/i.test(full);
  if (full.length < 2500 && !hasFdKeyword) {
    return /access denied|request blocked|403 forbidden|404 not found|page not found|enable javascript/i.test(head);
  }
  return false;
}

function hasRateSignal(text) {
  return /\b([3-9]\.\d{1,2}|10\.\d{1,2})\s*%/.test(String(text || ""));
}

function isUsableRateText(text) {
  return (
    typeof text === "string" &&
    text.length >= 300 &&
    !isChallengeOrErrorPage(text) &&
    hasRateSignal(text)
  );
}

async function fetchPageText(url) {
  if (!url) return { ok: false, status: 0, text: "" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: {
        "User-Agent": BROWSER_UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en;q=0.9",
        "Upgrade-Insecure-Requests": "1"
      }
    });
    if (!res.ok) return { ok: false, status: res.status, text: "" };
    const html = await res.text();
    const text = stripHtml(html).slice(0, 18000);
    return {
      ok: true,
      status: res.status,
      finalUrl: res.url || url,
      text
    };
  } catch (err) {
    return { ok: false, status: 0, text: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

let browserPromise = null;

async function getPlaywrightBrowser() {
  if (browserPromise) return browserPromise;
  browserPromise = (async () => {
    let playwrightModule;
    try {
      playwrightModule = require("playwright");
    } catch {
      return null;
    }
    try {
      return await playwrightModule.chromium.launch({ headless: true });
    } catch (err) {
      console.warn("Playwright Chromium launch skipped:", err.message);
      return null;
    }
  })();
  return browserPromise;
}

async function closePlaywrightBrowser() {
  if (!browserPromise) return;
  try {
    const browser = await browserPromise;
    if (browser) await browser.close();
  } catch {
    // Ignore close errors on shutdown
  }
  browserPromise = null;
}

async function fetchWithPlaywright(url) {
  if (!url) return { ok: false, status: 0, text: "", error: "no url" };
  const browser = await getPlaywrightBrowser();
  if (!browser) return { ok: false, status: 0, text: "", error: "playwright unavailable" };

  let context;
  try {
    context = await browser.newContext({
      userAgent: BROWSER_UA,
      locale: "en-IN",
      viewport: { width: 1280, height: 800 }
    });
    const page = await context.newPage();
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: PLAYWRIGHT_TIMEOUT_MS
    });
    const status = response ? response.status() : 0;
    if (status >= 400) {
      return { ok: false, status, text: "", finalUrl: page.url() };
    }
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const bodyText = await page.evaluate(() => (document.body ? document.body.innerText : ""));
    const text = String(bodyText || "").replace(/\s+/g, " ").trim().slice(0, 18000);
    if (!isUsableRateText(text)) {
      return { ok: false, status, text: "", finalUrl: page.url(), error: "challenge or no rates" };
    }
    return { ok: true, status: status || 200, text, finalUrl: page.url() };
  } catch (err) {
    return { ok: false, status: 0, text: "", error: err.message };
  } finally {
    if (context) {
      await context.close().catch(() => {});
    }
  }
}

let discoveredModelsPromise = null;

async function getCandidateModels(apiKey) {
  if (!apiKey) return [];
  if (discoveredModelsPromise) return discoveredModelsPromise;

  discoveredModelsPromise = (async () => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      );
      if (res.ok) {
        const data = await res.json();
        const available = (data.models || [])
          .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
          .map(m => String(m.name || "").replace(/^models\//, ""));

        const ordered = [];
        for (const pref of PREFERRED_MODELS) {
          if (available.includes(pref)) ordered.push(pref);
        }
        for (const id of available) {
          if (/^gemini-.*flash/i.test(id) && !/image|audio|tts|thinking|exp/i.test(id) && !ordered.includes(id)) {
            ordered.push(id);
          }
        }
        if (ordered.length > 0) {
          console.log(`Resolved Gemini Flash models: ${ordered.slice(0, 4).join(", ")}`);
          return ordered.slice(0, 4);
        }
      }
    } catch (err) {
      console.warn("Model discovery failed, using defaults:", err.message);
    }
    return PREFERRED_MODELS;
  })();

  return discoveredModelsPromise;
}

function isValidRate(r) {
  return typeof r === "number" && Number.isFinite(r) && r >= 0.03 && r <= 0.11;
}

function parseJsonResponse(raw) {
  if (!raw) return null;
  const cleaned = String(raw)
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function callGemini(apiKey, body, retries = 3) {
  const models = await getCandidateModels(apiKey);
  let lastError = "No Gemini models available";

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (res.ok) {
        const payload = await res.json();
        const parts = payload?.candidates?.[0]?.content?.parts || [];
        const text = parts.map(p => p.text || "").join("\n").trim();
        return parseJsonResponse(text);
      }
      if (res.status === 404) {
        lastError = `HTTP 404 on ${model}`;
        break; // Try next available Flash model
      }
      if ((res.status === 429 || res.status === 503) && attempt < retries) {
        const retryAfterSec = parseInt(res.headers.get("retry-after") || "0", 10);
        const waitMs = Math.max(retryAfterSec * 1000, 5000 * Math.pow(2, attempt));
        await sleep(waitMs);
        continue;
      }
      const errText = await res.text().catch(() => "");
      throw new Error(`Gemini HTTP ${res.status} (${model}): ${errText.replace(/\s+/g, " ").slice(0, 120)}`);
    }
  }

  throw new Error(lastError);
}

function buildBankBaseline(bank) {
  return JSON.stringify({
    senior_rate: bank.senior_rate,
    general_rate: bank.general_rate,
    nro_rate: bank.nro_rate,
    nri_rate: bank.nri_rate,
    penalty: bank.penalty,
    conditions: bank.conditions,
    tenure: bank.tenure
  });
}

async function extractWithGemini(bank, rateText, penaltyText, apiKey) {
  const prompt = [
    `You are verifying Indian RBI retail Fixed Deposit (< Rs 3 Crore, callable) rates and premature withdrawal penalty for "${bank.name}".`,
    `Current stored record:`,
    buildBankBaseline(bank),
    `Fetched rate page text:\n${rateText.slice(0, 9000)}`,
    `Fetched penalty/terms page text:\n${penaltyText.slice(0, 5000)}`,
    `Return JSON with keys: confirmed (boolean, true only if page clearly states retail FD rates), senior_rate (decimal e.g. 0.086 or null), general_rate (decimal or null), nro_rate (decimal or null), nri_rate (decimal or null), penalty (short string e.g. "1.00%" or null), tenure (short string or null), conditions (short string or null). Never guess or use >=3 Cr bulk or super-senior 80+ rates.`
  ].join("\n\n");

  return callGemini(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0 }
  });
}

async function searchWithGemini(bank, apiKey) {
  const prompt = [
    `Use Google Search to find the latest official Indian retail Fixed Deposit (< Rs 3 Crore, callable) interest rates and premature withdrawal penalty for "${bank.name}".`,
    `Check the bank's official website (including .bank.in domains) and recent Indian FD rate tables.`,
    `Current stored baseline (update only if current official figures clearly differ):`,
    buildBankBaseline(bank),
    `Respond with ONLY a raw JSON object (no prose or markdown) with keys:`,
    `confirmed (boolean, true if verified current retail FD rates were found via search),`,
    `senior_rate (decimal e.g. 0.085 for 8.50%, or null),`,
    `general_rate (decimal e.g. 0.08 for 8.00%, or null),`,
    `nro_rate (decimal or null),`,
    `nri_rate (decimal or null),`,
    `penalty (short string e.g. "1.00%" or "0.50%" or null),`,
    `tenure (short string for peak retail rate tenure, or null),`,
    `conditions (short premature withdrawal rule summary <= 240 chars, or null).`,
    `Never use bulk (>= 3 Cr), non-callable, or super-senior (80+) rates.`
  ].join("\n");

  return callGemini(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0 }
  });
}

function applyParsedData(bank, parsed, summary) {
  if (!parsed || !parsed.confirmed) return false;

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
  return true;
}

function summarizeCandidates(text) {
  const rateMatches = [...String(text || "").matchAll(/\b([4-9]\.\d{1,2}|10\.\d{1,2})\s*%/g)].map(
    m => m[1] + "%"
  );
  return [...new Set(rateMatches)].slice(0, 6).join(", ");
}

function formatPct(rate) {
  return typeof rate === "number" ? `${(rate * 100).toFixed(2)}%` : "—";
}

function sanitizeCell(val) {
  return String(val || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim();
}

async function processDirectAndBrowser(bank, nowIso, apiKey) {
  let ratePage = await fetchPageText(bank.rate_url);
  let method = ratePage.ok && isUsableRateText(ratePage.text) ? "Direct HTML" : "Unreachable";

  if (method === "Unreachable") {
    const pwPage = await fetchWithPlaywright(bank.rate_url);
    if (pwPage.ok && isUsableRateText(pwPage.text)) {
      ratePage = pwPage;
      method = "Playwright JS";
    } else if (!ratePage.ok && pwPage.status) {
      ratePage.status = pwPage.status;
    }
  }

  let penaltyPage = ratePage;
  if (bank.penalty_url && bank.penalty_url !== bank.rate_url) {
    const directPenalty = await fetchPageText(bank.penalty_url);
    if (directPenalty.ok && !isChallengeOrErrorPage(directPenalty.text) && directPenalty.text.length >= 200) {
      penaltyPage = directPenalty;
    } else if (method === "Playwright JS") {
      const pwPenalty = await fetchWithPlaywright(bank.penalty_url);
      if (pwPenalty.ok && pwPenalty.text.length >= 200) {
        penaltyPage = pwPenalty;
      }
    }
  }

  const summary = {
    name: bank.name,
    method,
    rateStatus: ratePage.ok ? `HTTP ${ratePage.status}` : `Unreachable (${ratePage.status || ratePage.error || "blocked"})`,
    penaltyStatus: penaltyPage.ok ? `HTTP ${penaltyPage.status}` : `Unreachable (${penaltyPage.status || penaltyPage.error || "blocked"})`,
    updated: false,
    candidates: method !== "Unreachable" ? summarizeCandidates(ratePage.text) : "",
    bankRef: bank
  };

  if (method !== "Unreachable") {
    bank.last_verified = nowIso;
    if (apiKey) {
      try {
        const parsed = await extractWithGemini(bank, ratePage.text, penaltyPage.text || "", apiKey);
        applyParsedData(bank, parsed, summary);
      } catch (err) {
        summary.aiError = sanitizeCell(err.message);
      }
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
  if (apiKey) await getCandidateModels(apiKey);
  const results = [];

  try {
    for (let i = 0; i < banks.length; i += CONCURRENCY) {
      const batch = banks.slice(i, i + CONCURRENCY);
      const batchResults = await Promise.all(
        batch.map(b => processDirectAndBrowser(b, nowIso, apiKey))
      );
      results.push(...batchResults);
    }
  } finally {
    await closePlaywrightBrowser();
  }

  // Tier 3: Gemini Google Search grounding fallback for all banks unreachable via Tier 1 & Tier 2
  const fallbackTargets = results.filter(r => r.method === "Unreachable");
  if (apiKey && fallbackTargets.length > 0) {
    for (let i = 0; i < fallbackTargets.length; i++) {
      const item = fallbackTargets[i];
      if (i > 0) await sleep(SEARCH_DELAY_MS);
      try {
        const parsed = await searchWithGemini(item.bankRef, apiKey);
        if (applyParsedData(item.bankRef, parsed, item)) {
          item.bankRef.last_verified = nowIso;
          item.method = "Gemini Search";
          item.candidates = `${formatPct(item.bankRef.senior_rate)} / ${formatPct(item.bankRef.general_rate)}`;
        }
      } catch (err) {
        item.aiError = sanitizeCell(err.message);
      }
    }
  }

  const output = `const RBI_BANKS = ${JSON.stringify(banks, null, 4)};\nif (typeof module !== 'undefined') module.exports = RBI_BANKS;\n`;
  fs.writeFileSync(BANKS_PATH, output, "utf8");

  const directCount = results.filter(r => r.method === "Direct HTML").length;
  const playwrightCount = results.filter(r => r.method === "Playwright JS").length;
  const searchCount = results.filter(r => r.method === "Gemini Search").length;
  const capturedCount = directCount + playwrightCount + searchCount;
  const updatedCount = results.filter(r => r.updated).length;

  const failedBanks = results.filter(r => {
    const b = r.bankRef || {};
    const hasRates = isValidRate(b.senior_rate) && isValidRate(b.general_rate);
    const hasPenalty = typeof b.penalty === "string" && b.penalty.trim().length > 0;
    const penaltyFetchFailed =
      r.method !== "Gemini Search" &&
      b.penalty_url &&
      b.penalty_url !== b.rate_url &&
      String(r.penaltyStatus || "").startsWith("Unreachable");
    return r.method === "Unreachable" || !hasRates || !hasPenalty || penaltyFetchFailed || Boolean(r.aiError);
  });

  const all44Successful = banks.length >= 44 && failedBanks.length === 0;
  const istTime = new Date(nowIso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  let emailSubject;
  let emailBody;
  if (all44Successful) {
    emailSubject = "The fetch was successful";
    emailBody = [
      `2:00 AM IST RBI Bank Rate & Penalty Sync Report`,
      `Completed at: ${istTime} IST (${nowIso})`,
      ``,
      `Status: All ${banks.length} RBI-scheduled banks' interest rates and premature withdrawal penalties were fetched and verified successfully.`,
      `Source breakdown: ${directCount} Direct HTML, ${playwrightCount} Playwright JS, ${searchCount} Gemini Search.`,
      `Rate/penalty updates applied: ${updatedCount}`,
      ``,
      ...results.map(
        (r, i) =>
          `${i + 1}. ${r.name} [${r.method}] — Senior: ${formatPct(r.bankRef.senior_rate)}, General: ${formatPct(r.bankRef.general_rate)}, Penalty: ${r.bankRef.penalty || "—"}`
      )
    ].join("\n");
  } else {
    const reasons = [];
    if (banks.length < 44) {
      reasons.push(`Expected 44 banks in banks_data.js, but found ${banks.length}.`);
    }
    if (!apiKey && fallbackTargets.length > 0) {
      reasons.push(`GEMINI_API_KEY is not set, so Tier 3 Gemini Search fallback could not run for ${fallbackTargets.length} unreachable bank(s).`);
    }
    if (failedBanks.length > 0) {
      reasons.push(`${failedBanks.length} of ${banks.length} bank(s) failed rate or penalty verification:`);
      failedBanks.forEach(r => {
        const b = r.bankRef || {};
        const missingFields = [];
        if (!isValidRate(b.senior_rate) || !isValidRate(b.general_rate)) missingFields.push("invalid/missing interest rates");
        if (!b.penalty || !String(b.penalty).trim()) missingFields.push("missing penalty");
        const detailParts = [
          `Method: ${r.method}`,
          `Rate fetch: ${r.rateStatus}`,
          `Penalty fetch: ${r.penaltyStatus}`
        ];
        if (r.aiError) detailParts.push(`AI/Error: ${r.aiError}`);
        if (missingFields.length > 0) detailParts.push(`Data issue: ${missingFields.join(", ")}`);
        reasons.push(`- ${r.name}: ${detailParts.join(" | ")}`);
      });
    }

    emailSubject = `2:00 AM RBI Bank Rate Fetch Incomplete (${banks.length - failedBanks.length}/${banks.length} banks)`;
    emailBody = [
      `2:00 AM IST RBI Bank Rate & Penalty Sync Report`,
      `Completed at: ${istTime} IST (${nowIso})`,
      ``,
      `Status: The fetch was NOT fully successful across all 44 banks.`,
      `Summary: ${capturedCount}/${banks.length} rate pages captured (${directCount} Direct HTML, ${playwrightCount} Playwright JS, ${searchCount} Gemini Search), ${failedBanks.length} bank(s) with issues.`,
      ``,
      `Reasons:`,
      ...reasons
    ].join("\n");
  }

  const emailResult = await sendDailySyncNotificationEmail({
    subject: emailSubject,
    text: emailBody
  });

  console.log(
    `Synced ${banks.length} banks at ${nowIso}: ${capturedCount}/${banks.length} captured (${directCount} direct, ${playwrightCount} Playwright, ${searchCount} Gemini Search), ${updatedCount} rate/penalty updates applied. Email: ${emailResult.status}`
  );

  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [
      `## Daily RBI 44-Bank Rate & Penalty Sync (${nowIso})`,
      `- **Captured:** ${capturedCount}/${banks.length} banks (${directCount} Direct HTML, ${playwrightCount} Playwright JS, ${searchCount} Gemini Search)`,
      `- **Updated rates/penalties:** ${updatedCount}`,
      `- **AI extraction & grounding:** ${apiKey ? "enabled" : "disabled"}`,
      `- **Email notification (${emailResult.to}):** ${emailResult.status}${emailResult.reason ? ` (${emailResult.reason})` : ""}`,
      "",
      "| Bank | Source Tier | Fetch Status | Updated | Senior | General | Penalty |",
      "| --- | --- | --- | --- | --- | --- | --- |",
      ...results.map(
        r =>
          `| ${sanitizeCell(r.name)} | ${r.method} | ${sanitizeCell(r.rateStatus)}${r.aiError ? ` (${sanitizeCell(r.aiError).slice(0, 60)})` : ""} | ${r.updated ? "Yes" : "No"} | ${formatPct(r.bankRef.senior_rate)} | ${formatPct(r.bankRef.general_rate)} | ${sanitizeCell(r.bankRef.penalty || "—")} |`
      )
    ];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n", "utf8");
  }
}

main().catch(async err => {
  console.error("Fatal sync error:", err);
  await sendDailySyncNotificationEmail({
    subject: "2:00 AM RBI Bank Rate Fetch Failed — Fatal Error",
    text: [
      `2:00 AM IST RBI Bank Rate & Penalty Sync Failed`,
      `Timestamp: ${new Date().toISOString()}`,
      ``,
      `Failure Reason: ${err && err.message ? err.message : String(err)}`,
      ``,
      err && err.stack ? err.stack : ""
    ].join("\n")
  }).catch(() => {});
  process.exit(1);
});
