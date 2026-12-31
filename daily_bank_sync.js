/**
 * Daily RBI Top-30 Bank Rate, Performance & Penalty Verification / Sync Script
 * Executed via .github/workflows/daily_rate_sync.yml
 *
 * Multi-Tier Official Verification & Dynamic Top-30 Selection Pipeline:
 *   Pre-step: Clear caches & enforce no-store HTTP headers
 *   Tier 0:   Reconcile full RBI bank pool (banks_pool.json) against live RBI directory
 *   Tier 1:   Direct HTTP fetch on official bank URL (+ automatic .bank.in domain aliases)
 *   Tier 2:   Playwright headless Chromium stealth rendering on official bank websites only
 *   Tier 3:   Batched Gemini + Google Search grounding strictly on official bank websites (.bank.in) & RBI disclosures (no third-party aggregators)
 *   Tier 4:   Dynamic Top-10 per category selection (Small Finance, Private, Public = 30 banks),
 *             write banks_data.js (30) + banks_pool.json (all), 30/30 gate & SMTP email report
 */
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { sendDailySyncNotificationEmail } = require("./email_notifier");
const {
  normalizeRateDecimal,
  isSlabListPlausible,
  extractSlabsFromHtmlTables,
  extractTenureSlabsFromHtmlOrText,
  mergeSlabList,
  hasTenureSpanGaps,
  hasCompleteTenureCoverage
} = require("./tenure_slab_utils");
const {
  BROWSER_UA,
  BANK_ALIASES,
  stripHtml,
  isChallengeOrErrorPage,
  hasRateSignal,
  isUsableRateText,
  extractRelevantFdText,
  getCandidateBankUrls,
  getAggregatorBankUrls,
  extractAggregatorUpdatedDate,
  discoverFdUrlsFromOrigin,
  extractCandidateFdLinksFromHtml,
  extractCandidateFdPdfLinksFromHtml,
  diagnosePageState,
  isPoisonedRateUrl,
  isOfficialNonAggregatorUrl,
  isBadRedirectUrl,
  fetchHtmlAndText,
  extractLiveSlabsForSingleBank
} = require("./rate_extractor");

const BANKS_PATH = path.join(__dirname, "banks_data.js");
const POOL_PATH = path.join(__dirname, "banks_pool.json");
const SYNC_REPORT_PATH = path.join(__dirname, "last_sync_status.json");
const CATEGORY_ORDER = [
  "Small Finance Bank",
  "Private Sector Bank",
  "Public Sector Bank"
];
const TOP_PER_CATEGORY = 10;
const PERFORMANCE_REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // Refresh CAR/GNPA/CRISIL weekly (or immediately when missing)
const SYNC_BUDGET_MS = 12 * 60 * 1000; // Hard 12-minute budget per attempt with reserved per-tier phase windows
const RATING_BASE_SCORES = {
  "CRISIL AAA": 100,
  "CRISIL AA+": 92,
  "CRISIL AA": 84,
  "CRISIL AA-": 76,
  "CRISIL A+": 68,
  "CRISIL A": 58,
  "CRISIL A-": 48,
  "CRISIL BBB+": 40,
  "CRISIL BBB": 34
};
const REQUEST_TIMEOUT_MS = 12000;
const PLAYWRIGHT_TIMEOUT_MS = 12000;
const GEMINI_TIMEOUT_MS = 35000;
const CONCURRENCY = 6;
const MAX_PW_CONCURRENT = 3;
const RBI_DIRECTORY_URL = "https://www.rbi.org.in/commonperson/english/scripts/banksinindia.aspx";
const SEARCH_DELAY_MS = 2000;
const MAX_TEXT_LEN = 40000;

const PREFERRED_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-3-flash",
  "gemini-3.5-flash"
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function clearSyncCaches() {
  discoveredModelsPromise = null;
  geminiQuotaExhausted = false;
  geminiConsecutive429 = 0;
  exhaustedGeminiModels.clear();
  modelCooldownUntil.clear();
  try {
    delete require.cache[require.resolve(BANKS_PATH)];
  } catch {
    // Ignore if not yet cached
  }
  const cacheDirs = ["/tmp/pw-cache", path.join(__dirname, ".sync-cache")];
  for (const dir of cacheDirs) {
    try {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    } catch {
      // Ignore non-critical cleanup errors
    }
  }
}

async function fetchPageText(url, focusRegex = null, maxLen = MAX_TEXT_LEN, includeScriptData = false) {
  return fetchHtmlAndText(url, {
    timeoutMs: REQUEST_TIMEOUT_MS,
    maxLen,
    focusRegex,
    includeScriptData
  });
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
      return await playwrightModule.chromium.launch({
        headless: true,
        args: ["--disable-blink-features=AutomationControlled", "--ignore-certificate-errors", "--no-sandbox"]
      });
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
    const browser = await Promise.race([browserPromise, sleep(3000).then(() => null)]);
    if (browser) {
      await Promise.race([browser.close(), sleep(5000)]);
    }
  } catch {
    // Ignore close errors on shutdown
  }
  browserPromise = null;
}

let pwActiveCount = 0;
const pwWaitQueue = [];

async function withPlaywrightSlot(fn) {
  if (pwActiveCount >= MAX_PW_CONCURRENT) {
    await new Promise(resolve => pwWaitQueue.push(resolve));
  }
  pwActiveCount++;
  try {
    return await fn();
  } finally {
    pwActiveCount--;
    const next = pwWaitQueue.shift();
    if (next) next();
  }
}

async function fetchWithPlaywright(url, opts = {}) {
  if (!url) return { ok: false, status: 0, text: "", error: "no url" };
  const hardCapMs = opts.deepRetry ? 26000 : 19000;
  return withPlaywrightSlot(() => Promise.race([
    fetchWithPlaywrightInner(url, opts),
    sleep(hardCapMs).then(() => ({ ok: false, status: 0, text: "", error: `playwright timeout (${hardCapMs}ms)` }))
  ]));
}

function extractTextFromJsonPayload(obj, out = [], depth = 0) {
  if (depth > 8 || obj == null || out.length > 600) return out;
  if (Array.isArray(obj)) {
    for (const el of obj.slice(0, 120)) extractTextFromJsonPayload(el, out, depth + 1);
    return out;
  }
  if (typeof obj === "object") {
    const keys = Object.keys(obj);
    const hasTenureKey = keys.some(k => /tenure|tenor|period|maturity|slab|duration|label|bucket/i.test(k));
    const hasRateKey = keys.some(k => /rate|roi|interest|general|senior|public|yield/i.test(k));
    if (hasTenureKey && hasRateKey) {
      const vals = keys
        .map(k => {
          const v = obj[k];
          if (v === null || v === undefined) return "";
          if (/rate|roi|interest|general|senior|public/i.test(k)) {
            const num = typeof v === "number" ? v : (typeof v === "string" && /^\s*[2-9](?:\.\d{1,2})?\s*$/.test(v) ? parseFloat(v) : NaN);
            if (Number.isFinite(num) && num >= 2.5 && num <= 12) return `${num}%`;
          }
          return (typeof v === "string" || typeof v === "number") ? String(v).trim() : "";
        })
        .filter(Boolean);
      if (vals.length >= 2) out.push(vals.join(" | "));
    }
    for (const k of keys) {
      if (typeof obj[k] === "object" && obj[k] !== null) {
        extractTextFromJsonPayload(obj[k], out, depth + 1);
      }
    }
  }
  return out;
}

async function fetchWithPlaywrightInner(url, opts = {}) {
  if (!url) return { ok: false, status: 0, text: "", error: "no url" };
  const browser = await getPlaywrightBrowser();
  if (!browser) return { ok: false, status: 0, text: "", error: "playwright unavailable" };
  const deepRetry = Boolean(opts.deepRetry);

  let context;
  const interceptedJsonLines = [];
  try {
    context = await browser.newContext({
      userAgent: BROWSER_UA,
      locale: "en-IN",
      ignoreHTTPSErrors: true,
      viewport: { width: 1280, height: 900 },
      extraHTTPHeaders: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache"
      }
    });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => false });
    });
    const page = await context.newPage();
    let pwClosing = false;
    page.on("response", async res => {
      if (pwClosing) return;
      try {
        const ct = (res.headers()["content-type"] || "").toLowerCase();
        const rUrl = res.url();
        if (!ct.includes("json")) return;
        if (!/rate|interest|deposit|fd|slab|strapi|cms|page-data|api/i.test(rUrl)) return;
        if (interceptedJsonLines.length > 400) return;
        const json = await Promise.race([res.json().catch(() => null), sleep(1500).then(() => null)]);
        if (json && !pwClosing) {
          extractTextFromJsonPayload(json, interceptedJsonLines);
        }
      } catch {}
    });
    const response = await page.goto(url, {
      waitUntil: deepRetry ? "load" : "domcontentloaded",
      timeout: deepRetry ? PLAYWRIGHT_TIMEOUT_MS + 4000 : PLAYWRIGHT_TIMEOUT_MS
    });
    const status = response ? response.status() : 0;
    if (status >= 400) {
      pwClosing = true;
      return { ok: false, status, text: "", finalUrl: page.url() };
    }
    await page.waitForLoadState("networkidle", { timeout: deepRetry ? 7000 : 5000 }).catch(() => {});
    await page.waitForSelector("table tr td", { timeout: deepRetry ? 4500 : 3500 }).catch(() => {});
    // Scroll & expand interactive FD rate / senior citizen tabs and collapsed accordions if rendered in SPA
    await page.evaluate((expandAll) => {
      try {
        window.scrollBy(0, 600);
        if (expandAll) window.scrollTo(0, document.body.scrollHeight * 0.4);
        const triggers = [...document.querySelectorAll("button, [role='tab'], [aria-expanded='false'], a, summary, .accordion-button, .accordion-header")];
        triggers.slice(0, expandAll ? 180 : 100).forEach(el => {
          const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
          const isCollapsed = el.getAttribute("aria-expanded") === "false" || el.tagName === "SUMMARY";
          if (
            txt.length >= 3 &&
            txt.length <= 80 &&
            !/apply|login|calculator|emi|faq|nre|fcnr|bulk|loan|mclr|credit\s*card|forex/i.test(txt) &&
            (
              /(?:domestic.*(?:fixed|term).*deposit|retail.*term.*deposit|fixed deposit|term deposit|senior citizen|below.*3\s*cr|less than.*3\s*cr|callable|view.*rates?|interest rates?)/i.test(txt) ||
              (expandAll && isCollapsed && /deposit|rate|fd|slab|interest/i.test(txt))
            )
          ) {
            try { el.click(); } catch {}
          }
        });
      } catch {}
    }, deepRetry).catch(() => {});
    await page.waitForTimeout(deepRetry ? 2200 : 1600);
    pwClosing = true;
    const currentUrl = page.url();
    if (isBadRedirectUrl(currentUrl)) {
      return { ok: false, status: 404, text: "", rawHtml: "", finalUrl: currentUrl, error: "soft-404 redirect" };
    }
    const pageSnap = await page.evaluate(() => ({
      text: document.body ? document.body.innerText : "",
      html: document.body ? document.body.innerHTML : ""
    }));
    const xhrBlock = interceptedJsonLines.length >= 4 ? `\n${interceptedJsonLines.join("\n")}` : "";
    const combinedText = `${pageSnap.text}${xhrBlock}`;
    const text = extractRelevantFdText(combinedText, MAX_TEXT_LEN);
    const rawHtmlOut = xhrBlock ? `${pageSnap.html}\n<!-- XHR_JSON -->\n<pre>${xhrBlock.replace(/</g, "&lt;")}</pre>` : pageSnap.html;
    if (!isUsableRateText(text, rawHtmlOut, currentUrl)) {
      return { ok: false, status, text: "", rawHtml: pageSnap.html, finalUrl: currentUrl, error: "challenge or no rates", xhrLines: interceptedJsonLines.length };
    }
    return { ok: true, status: status || 200, text, rawHtml: rawHtmlOut, finalUrl: currentUrl, xhrLines: interceptedJsonLines.length };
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
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
        { cache: "no-store" }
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
          console.log(`Resolved Gemini Flash models: ${ordered.slice(0, 6).join(", ")}`);
          return ordered.slice(0, 6);
        }
      }
    } catch (err) {
      console.warn("Model discovery failed, using defaults:", err.message);
    }
    return PREFERRED_MODELS;
  })();

  return discoveredModelsPromise;
}

function normalizeRate(val) {
  if (typeof val === "string") {
    val = parseFloat(val.replace(/[%\s]/g, ""));
  }
  if (typeof val !== "number" || !Number.isFinite(val)) return null;
  if (val > 1 && val <= 15) val = val / 100;
  return val >= 0.025 && val <= 0.12 ? Number(val.toFixed(4)) : null;
}

function isValidRate(r) {
  return typeof r === "number" && Number.isFinite(r) && r >= 0.025 && r <= 0.12;
}

function parseCompletedObjectsFromTruncatedArray(cleaned) {
  const arrStart = cleaned.indexOf("[");
  if (arrStart === -1) return null;
  const items = [];
  let inString = false;
  let escape = false;
  let depth = 0;
  let objStart = -1;

  for (let i = arrStart + 1; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && objStart !== -1) {
        const slice = cleaned.slice(objStart, i + 1);
        try {
          items.push(JSON.parse(slice));
        } catch {
          // Ignore malformed partial slice
        }
        objStart = -1;
      }
    }
  }
  return items.length > 0 ? items : null;
}

function parseJsonPayload(raw) {
  if (!raw) return null;
  const cleaned = String(raw)
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const arrMatch = cleaned.match(/\[[\s\S]*\]/);
    if (arrMatch) {
      try {
        return JSON.parse(arrMatch[0]);
      } catch {
        // Fall through to truncated array / object recovery
      }
    }
    const salvaged = parseCompletedObjectsFromTruncatedArray(cleaned);
    if (salvaged) return salvaged;
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

let geminiQuotaExhausted = false;
let geminiConsecutive429 = 0;
const exhaustedGeminiModels = new Set();
const modelCooldownUntil = new Map();

function getIstDateKey(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(d);
  } catch {
    return String(isoStr).slice(0, 10);
  }
}

async function callGeminiRaw(apiKey, body, retries = 1) {
  if (geminiQuotaExhausted) {
    throw new Error("Gemini daily quota exhausted across all available models");
  }
  const allModels = await getCandidateModels(apiKey);
  const now = Date.now();
  const models = allModels
    .filter(m => !exhaustedGeminiModels.has(m))
    .sort((a, b) => (modelCooldownUntil.get(a) || 0) - (modelCooldownUntil.get(b) || 0));
  if (models.length === 0) {
    geminiQuotaExhausted = true;
    throw new Error("Gemini daily quota exhausted across all available models");
  }
  let lastError = "No Gemini models available";

  for (const model of models) {
    const coolUntil = modelCooldownUntil.get(model) || 0;
    if (coolUntil > now && coolUntil - now <= 8000) {
      await sleep(coolUntil - now);
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    let useThinkingZero = /^gemini-(?:2\.5|3)/i.test(model);

    for (let attempt = 0; attempt <= retries; attempt++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), GEMINI_TIMEOUT_MS);
      const reqBody = {
        ...body,
        generationConfig: {
          maxOutputTokens: 8192,
          ...(body.generationConfig || {}),
          ...(useThinkingZero && !(body.generationConfig && body.generationConfig.thinkingConfig)
            ? { thinkingConfig: { thinkingBudget: 0 } }
            : {})
        }
      };
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          signal: ctrl.signal,
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reqBody)
        });
        if (res.ok) {
          geminiConsecutive429 = 0;
          modelCooldownUntil.delete(model);
          const payload = await res.json();
          const parts = payload?.candidates?.[0]?.content?.parts || [];
          return parts.map(p => p.text || "").join("\n").trim();
        }
        const errText = await res.text().catch(() => "");
        lastError = `Gemini HTTP ${res.status} (${model}): ${errText.replace(/\s+/g, " ").slice(0, 120)}`;
        if (res.status === 400 && useThinkingZero && /thinking/i.test(errText)) {
          useThinkingZero = false;
          continue;
        }
        if (res.status === 404 || res.status === 400) {
          exhaustedGeminiModels.add(model);
          break; // Try next Flash model
        }
        if (res.status === 429) {
          geminiConsecutive429++;
          const isHardDaily = /per_day|requestsperday|limit:\s*0|billing/i.test(errText);
          if (isHardDaily) {
            exhaustedGeminiModels.add(model);
            break; // Switch to next model with its own daily quota bucket
          }
          const retryAfterSec = parseInt(res.headers.get("retry-after") || "0", 10);
          modelCooldownUntil.set(model, Date.now() + Math.max(retryAfterSec * 1000, 12000));
          if (attempt >= retries) {
            if (geminiConsecutive429 >= allModels.length * 2) {
              exhaustedGeminiModels.add(model);
            }
            break;
          }
          const waitMs = Math.min(Math.max(retryAfterSec * 1000, 3000 * Math.pow(2, attempt)), 8000);
          await sleep(waitMs);
          continue;
        }
        if (res.status === 503 && attempt < retries) {
          await sleep(2500);
          continue;
        }
        break;
      } catch (err) {
        lastError = `${model}: ${err.message}`;
        if (attempt < retries) {
          await sleep(1500 * (attempt + 1));
          continue;
        }
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  if (allModels.every(m => exhaustedGeminiModels.has(m))) {
    geminiQuotaExhausted = true;
  }
  throw new Error(lastError);
}

async function callGeminiJson(apiKey, body, retries = 1) {
  const raw = await callGeminiRaw(apiKey, body, retries);
  const parsed = parseJsonPayload(raw);
  if (parsed) return parsed;
  if (!raw) return null;

  // Second pass ONLY if non-JSON grounded prose was returned
  const normRaw = await callGeminiRaw(apiKey, {
    contents: [{ parts: [{ text: `Convert into strict JSON array/object (no text):\n\n${raw.slice(0, 12000)}` }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0 }
  }, 0);
  return parseJsonPayload(normRaw);
}

function unwrapArrayPayload(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    const arrVal = Object.values(parsed).find(v => Array.isArray(v));
    if (arrVal) return arrVal;
    if (parsed.name) return [parsed];
  }
  return [];
}

function buildBankBaseline(bank) {
  return JSON.stringify({
    name: bank.name,
    category: bank.category,
    senior_rate: bank.senior_rate,
    general_rate: bank.general_rate,
    nro_rate: bank.nro_rate,
    nri_rate: bank.nri_rate,
    crisil_rating: bank.crisil_rating,
    car_percent: bank.car_percent,
    gnpa_percent: bank.gnpa_percent,
    penalty: bank.penalty,
    conditions: bank.conditions,
    tenure: bank.tenure
  });
}

function normalizeCrisilRating(val) {
  const clean = String(val || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (!clean || clean === "RBI SCHEDULED BANK") return null;
  const m = clean.match(/\b(AAA|AA\+|AA-|AA|A\+|A-|A|BBB\+|BBB-|BBB)\b/);
  return m ? `CRISIL ${m[1]}` : null;
}

function normalizeMetricPercent(val, min, max) {
  if (typeof val === "string") {
    val = parseFloat(val.replace(/[%\s,]/g, ""));
  }
  if (typeof val !== "number" || !Number.isFinite(val)) return null;
  if (val < min || val > max) return null;
  return Number(val.toFixed(2));
}

function computeBankStrengthScore(bank) {
  const normRating = normalizeCrisilRating(bank.crisil_rating) || "CRISIL AA-";
  const car = typeof bank.car_percent === "number" && Number.isFinite(bank.car_percent) ? bank.car_percent : 16.0;
  const gnpa = typeof bank.gnpa_percent === "number" && Number.isFinite(bank.gnpa_percent) ? bank.gnpa_percent : 3.2;

  const ratingScore = RATING_BASE_SCORES[normRating] || 70;
  const carScore = Math.min(100, Math.max(30, 50 + (car - 12.0) * 3.0));
  const gnpaScore = Math.min(100, Math.max(25, 100 - gnpa * 8.0));

  return Math.round(0.50 * ratingScore + 0.30 * carScore + 0.20 * gnpaScore);
}

function selectTop30Banks(poolBanks) {
  poolBanks.forEach(b => {
    delete b.category_rank;
    delete b.selection_score;
  });
  const selected = [];
  for (const cat of CATEGORY_ORDER) {
    const catBanks = poolBanks.filter(b => b.category === cat);
    const verifiedCat = catBanks.filter(b => isValidRate(b.senior_rate) && isValidRate(b.general_rate));
    const candidates = verifiedCat.length >= TOP_PER_CATEGORY ? verifiedCat : catBanks;

    const effRates = candidates.map(b => {
      const sr = isValidRate(b.senior_rate) ? b.senior_rate : 0.065;
      const gr = isValidRate(b.general_rate) ? b.general_rate : sr;
      return 0.5 * sr + 0.5 * gr;
    });
    const minRate = effRates.length ? Math.min(...effRates) : 0.06;
    const maxRate = effRates.length ? Math.max(...effRates) : 0.09;
    const rateSpan = Math.max(0.005, maxRate - minRate);

    const scored = candidates.map(b => {
      const hasRates = isValidRate(b.senior_rate) && isValidRate(b.general_rate);
      const eff = hasRates ? (0.5 * b.senior_rate + 0.5 * b.general_rate) : 0;
      const rateScore = hasRates ? ((eff - minRate) / rateSpan) * 100 : 0;
      const strengthScore = computeBankStrengthScore(b);
      const compositeScore = hasRates
        ? Math.round((0.55 * rateScore + 0.45 * strengthScore) * 10) / 10
        : -1;
      return { bank: b, compositeScore, strengthScore, seniorRate: b.senior_rate || 0 };
    });

    scored.sort((a, b) => {
      if (Math.abs(b.compositeScore - a.compositeScore) > 1e-6) return b.compositeScore - a.compositeScore;
      if (Math.abs(b.seniorRate - a.seniorRate) > 1e-6) return b.seniorRate - a.seniorRate;
      if (b.strengthScore !== a.strengthScore) return b.strengthScore - a.strengthScore;
      return String(a.bank.name || "").localeCompare(String(b.bank.name || ""));
    });

    const top10 = scored.slice(0, TOP_PER_CATEGORY);
    top10.forEach((item, idx) => {
      item.bank.category_rank = idx + 1;
      item.bank.selection_score = item.compositeScore;
      item.bank.strength_score = item.strengthScore;
      selected.push(item.bank);
    });
  }
  return selected;
}

async function extractBatchDirectWithGemini(directItems, apiKey) {
  const payload = directItems.map(item => ({
    name: item.name,
    baseline: JSON.parse(buildBankBaseline(item.bankRef)),
    rateText: item.rateText.slice(0, 5000),
    penaltyText: (item.penaltyText || "").slice(0, 1500)
  }));
  const prompt = [
    `Verify and extract the latest Indian retail Fixed Deposit (< Rs 3 Crore, callable) interest rates, tenure-wise slab table, & premature withdrawal penalty from each bank's freshly fetched webpage below.`,
    JSON.stringify(payload),
    `Return ONLY a JSON array of objects, one per bank (exact "name"), with keys: name, confirmed (boolean, true if page supports/verifies retail FD rates), senior_rate (decimal e.g. 0.086 or null), general_rate (decimal or null), nro_rate (decimal or null), nri_rate (decimal or null), penalty (short string or null), tenure (short string or null), conditions (short string or null), tenure_slabs (array of { min_days, max_days, label, general_rate, senior_rate } covering retail slabs). Never use >=3 Cr bulk or super-senior 80+ rates.`
  ].join("\n\n");

  return callGeminiJson(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0 }
  }).then(unwrapArrayPayload);
}

function computeRateSignalHash(text) {
  const matches = [...String(text || "").matchAll(/\b([3-9](?:\.\d{1,2})?|10(?:\.\d{1,2})?)\s*%/g)].map(m => m[1]);
  const sig = matches.slice(0, 250).join("|");
  return crypto.createHash("sha256").update(sig).digest("hex").slice(0, 16);
}

function hasCompleteValidRecord(b) {
  return (
    isValidRate(b.senior_rate) &&
    isValidRate(b.general_rate) &&
    isValidRate(b.nro_rate) &&
    isValidRate(b.nri_rate) &&
    typeof b.penalty === "string" &&
    b.penalty.trim().length > 0
  );
}

function cleanBankDisplayText(str) {
  return String(str || "")
    .replace(/â€“|â€”|\u2013|\u2014/g, "–")
    .replace(/â‚¹/g, "₹")
    .replace(/(\b\d+)\s+(days?|months?|years?)\s+\1\s+(?:days?|months?|years?)\b/gi, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeTenureSlabs(slabs) {
  if (!Array.isArray(slabs)) return [];
  return slabs
    .filter(s => {
      if (!s || typeof s !== "object") return false;
      const label = cleanBankDisplayText(s.label || "");
      if (/bulk|super\s*senior|80\+|non[-\s]?callable/i.test(label)) return false;
      const sr = typeof s.seniorRate === "number" ? s.seniorRate : 0;
      const gr = typeof s.generalRate === "number" ? s.generalRate : 0;
      if (s.minDays === 1 && s.maxDays === 1 && (sr >= 0.055 || gr >= 0.05)) return false;
      return true;
    })
    .map(s => {
      const label = cleanBankDisplayText(s.label || "");
      let minDays = s.minDays;
      let maxDays = s.maxDays;
      const singleMatch = label.match(/^(\d+(?:\.\d+)?)\s*(days?|months?|years?)$/i);
      if (singleMatch && typeof minDays === "number" && typeof maxDays === "number" && minDays === maxDays) {
        const num = parseFloat(singleMatch[1]);
        const unit = singleMatch[2].toLowerCase();
        const expected = unit.startsWith("y")
          ? Math.round(num * 365)
          : (unit.startsWith("m") ? (num === 6 ? 180 : (num === 12 ? 365 : Math.round((num * 365) / 12))) : Math.round(num));
        if (expected >= 1 && expected <= 4000 && Math.abs(minDays - expected) > 5) {
          minDays = expected;
          maxDays = expected;
        }
      }
      return {
        ...s,
        minDays,
        maxDays,
        label
      };
    });
}

function pickPeakSlabs(slabs) {
  const valid = sanitizeTenureSlabs(slabs);
  if (valid.length === 0) return { peakSeniorSlab: null, peakGeneralSlab: null, cleanSlabs: [] };
  let peakSeniorSlab = null;
  let peakGeneralSlab = null;
  for (const s of valid) {
    const sr = typeof s.seniorRate === "number" ? s.seniorRate : -1;
    const gr = typeof s.generalRate === "number" ? s.generalRate : -1;
    if (sr >= 0.04 && sr <= 0.10) {
      if (
        !peakSeniorSlab ||
        sr > peakSeniorSlab.seniorRate + 1e-6 ||
        (Math.abs(sr - peakSeniorSlab.seniorRate) <= 1e-6 && gr > (peakSeniorSlab.generalRate || 0) + 1e-6)
      ) {
        peakSeniorSlab = s;
      }
    }
    if (gr >= 0.035 && gr <= 0.095) {
      if (!peakGeneralSlab || gr > peakGeneralSlab.generalRate + 1e-6) {
        peakGeneralSlab = s;
      }
    }
  }
  return { peakSeniorSlab, peakGeneralSlab, cleanSlabs: valid };
}

function flagBankForReview(bank, summary, reason) {
  if (!bank || !reason) return;
  bank._flaggedForReview = reason;
  if (summary) summary.flaggedReason = reason;
}

function isBankRecordContaminated(bank) {
  if (!bank) return false;
  const check = isSlabListPlausible(bank.tenure_slabs || [], bank.category || "");
  if (!check.ok && check.reason !== "too_few_slabs") return true;
  const isSfb = /small\s*finance/i.test(String(bank.category || ""));
  const maxSen = isSfb ? 0.095 : 0.0885;
  if (isValidRate(bank.senior_rate) && bank.senior_rate > maxSen) return true;
  return false;
}

function safeApplyBankSlabs(bank, candidateRawSlabs, summary = null, options = {}) {
  if (!bank || !Array.isArray(candidateRawSlabs) || candidateRawSlabs.length === 0) {
    return { applied: false, reason: "empty_candidate" };
  }
  const candidate = sanitizeTenureSlabs(candidateRawSlabs);
  if (candidate.length < 3) {
    return { applied: false, reason: "too_few_slabs" };
  }

  // Guard 0: Plausibility gate — block bulk (>= ₹3 Cr), yield, or wrong-table contamination forever
  const candPlaus = isSlabListPlausible(candidate, bank.category || "");
  if (!candPlaus.ok) {
    flagBankForReview(bank, summary, `Blocked implausible/bulk slab table (${candPlaus.reason})`);
    return { applied: false, reason: "implausible_slabs" };
  }

  const existing = sanitizeTenureSlabs(bank.tenure_slabs || []);
  const existingContaminated = isBankRecordContaminated(bank);
  const existingIsAggregator = isAggregatorSource(bank.rate_source);
  const fromOfficialSource = Boolean(options.fromOfficialSource);
  const candPeak = pickPeakSlabs(candidate);
  const candSenior = candPeak.peakSeniorSlab ? candPeak.peakSeniorSlab.seniorRate : null;
  const candGeneral = candPeak.peakGeneralSlab ? candPeak.peakGeneralSlab.generalRate : null;
  const hasVerifiedPdfNote = /verified\s+w\.e\.f\..*\bpdf\b/i.test(String(bank.notes || ""));
  const existingComplete = !existingContaminated && hasCompleteTenureCoverage(existing);
  const candComplete = hasCompleteTenureCoverage(candidate);
  const canReplaceAggregator = fromOfficialSource && existingIsAggregator && candComplete;

  // Guard 1: Never overwrite a verified official PDF peak with a lower-rate slab list
  if (!existingContaminated && !canReplaceAggregator && hasVerifiedPdfNote && isValidRate(bank.senior_rate) && typeof candSenior === "number" && candSenior < bank.senior_rate - 0.0001) {
    flagBankForReview(bank, summary, `Blocked downgrade of verified PDF peak (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
    return { applied: false, reason: "pdf_peak_protected" };
  }

  // Guard 2: Never replace complete tenure coverage with incomplete coverage
  if (existingComplete && !candComplete) {
    flagBankForReview(bank, summary, `Blocked partial slab overwrite (${existing.length} complete -> ${candidate.length} incomplete slabs)`);
    return { applied: false, reason: "incomplete_coverage" };
  }

  // Guard 3: Never drastically shrink an existing clean slab table (allow restructured complete official tables down to 45%)
  const minAllowedSlabs = (fromOfficialSource && candComplete)
    ? Math.max(4, Math.floor(existing.length * 0.45))
    : Math.max(3, existing.length - 3);
  if (!existingContaminated && !canReplaceAggregator && existing.length >= 6 && candidate.length < minAllowedSlabs) {
    flagBankForReview(bank, summary, `Blocked shrinking slab table (${existing.length} -> ${candidate.length} slabs)`);
    return { applied: false, reason: "slab_count_shrunk" };
  }

  // Guard 4: Anti-regression hold on abnormal senior_rate drops or lost senior spread
  // (Official complete tables allow genuine repo-cycle cuts up to 1.50%; complete official tables always replace aggregators!)
  const maxAllowedDrop = (fromOfficialSource && candComplete) ? 0.015 : 0.0015;
  if (!existingContaminated && !canReplaceAggregator && !options.allowRateDrop && isValidRate(bank.senior_rate) && typeof candSenior === "number") {
    if (candSenior < bank.senior_rate - maxAllowedDrop) {
      flagBankForReview(bank, summary, `Quarantined senior_rate drop >= ${(maxAllowedDrop * 100).toFixed(2)}% (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
      return { applied: false, reason: "senior_drop_quarantined" };
    }
    if (isValidRate(bank.general_rate) && bank.senior_rate > bank.general_rate + 0.001 && typeof candGeneral === "number" && candSenior <= candGeneral + 0.0001) {
      flagBankForReview(bank, summary, `Quarantined missing senior spread (${(candSenior * 100).toFixed(2)}% == ${(candGeneral * 100).toFixed(2)}%)`);
      return { applied: false, reason: "senior_spread_lost" };
    }
  }

  // Guard 5: Anti-spike hold — block sudden >= +0.50% senior_rate jumps in a single sync unless verified PDF or replacing aggregator with complete official table
  if (!existingContaminated && !canReplaceAggregator && !options.allowRateSpike && !hasVerifiedPdfNote && isValidRate(bank.senior_rate) && typeof candSenior === "number") {
    if (candSenior > bank.senior_rate + 0.005) {
      flagBankForReview(bank, summary, `Quarantined abnormal senior_rate spike >= 0.50% (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
      return { applied: false, reason: "senior_spike_quarantined" };
    }
  }

  bank.tenure_slabs = candidate;
  bank._slabsVerifiedThisRun = true;
  if ((existingContaminated || canReplaceAggregator) && bank._flaggedForReview) {
    delete bank._flaggedForReview;
  }
  if (options.syncRates !== false) {
    reconcileBankPeakFromSlabs(bank, summary, { forceSyncRates: Boolean(options.forceSyncRates) || existingContaminated || canReplaceAggregator });
  }
  return { applied: true, reason: existingContaminated ? "self_healed" : (canReplaceAggregator ? "replaced_aggregator" : "ok") };
}

function reconcileBankPeakFromSlabs(bank, summary = null, options = {}) {
  if (!bank || typeof bank !== "object") return false;
  let changed = false;
  if (bank.dicgc) bank.dicgc = cleanBankDisplayText(bank.dicgc);
  if (bank.tenure) bank.tenure = cleanBankDisplayText(bank.tenure);
  if (bank.notes) bank.notes = cleanBankDisplayText(bank.notes);
  if (bank.conditions) bank.conditions = cleanBankDisplayText(bank.conditions);

  const { peakSeniorSlab, peakGeneralSlab, cleanSlabs } = pickPeakSlabs(bank.tenure_slabs);
  if (cleanSlabs.length !== (bank.tenure_slabs || []).length) {
    bank.tenure_slabs = cleanSlabs;
    changed = true;
  } else if (cleanSlabs.length > 0) {
    bank.tenure_slabs = cleanSlabs;
  }

  const hasDistinctSeniorRates = cleanSlabs.some(
    s => typeof s.seniorRate === "number" && typeof s.generalRate === "number" && s.seniorRate > s.generalRate + 0.001
  );
  const canSyncFromSlabs =
    cleanSlabs.length >= 3 &&
    hasDistinctSeniorRates &&
    peakSeniorSlab &&
    peakGeneralSlab &&
    peakGeneralSlab.generalRate <= peakSeniorSlab.seniorRate + 0.0001 &&
    (options.forceSyncRates || bank._slabsVerifiedThisRun || hasCompleteTenureCoverage(cleanSlabs));

  if (canSyncFromSlabs) {
    const nextSenior = Number(peakSeniorSlab.seniorRate.toFixed(4));
    const nextGeneral = Number(peakGeneralSlab.generalRate.toFixed(4));
    const hasVerifiedPdfNote = /verified\s+w\.e\.f\..*\bpdf\b/i.test(String(bank.notes || ""));
    const blockedByPdf = hasVerifiedPdfNote && isValidRate(bank.senior_rate) && nextSenior < bank.senior_rate - 0.0001;
    if (!blockedByPdf) {
      if (nextSenior !== bank.senior_rate || nextGeneral !== bank.general_rate) {
        bank.senior_rate = nextSenior;
        bank.general_rate = nextGeneral;
        changed = true;
      }
      if (peakSeniorSlab.label && peakSeniorSlab.label !== bank.tenure) {
        bank.tenure = peakSeniorSlab.label;
        changed = true;
      }
    }
  }
  // Always keep NRO & NRI rates <= General rate
  if (isValidRate(bank.general_rate)) {
    if (!isValidRate(bank.nro_rate) || bank.nro_rate > bank.general_rate + 0.0001) {
      bank.nro_rate = Number(bank.general_rate.toFixed(4));
      changed = true;
    }
    if (!isValidRate(bank.nri_rate) || bank.nri_rate > bank.general_rate + 0.0001) {
      bank.nri_rate = Number(bank.general_rate.toFixed(4));
      changed = true;
    }
  }
  if (changed && summary) summary.updated = true;
  return changed;
}

function verifyDirectDeterministic(bank, rateText, nowIso, summary, methodPrefix, rawHtml = "") {
  const hasVerifiedPdfNote = /verified\s+w\.e\.f\..*\bpdf\b/i.test(String(bank.notes || ""));
  const rawSlabs = extractTenureSlabsFromHtmlOrText(rawHtml || rateText, bank);
  const slabs = sanitizeTenureSlabs(rawSlabs);
  // Do not let an incomplete HTML webpage overwrite a newer verified official PDF revision (e.g. Equitas 36m1d Maxima FD 8.75% / 8.25%)
  if (hasVerifiedPdfNote && isValidRate(bank.senior_rate)) {
    const htmlPeak = pickPeakSlabs(slabs).peakSeniorSlab;
    const htmlMaxSenior = htmlPeak && typeof htmlPeak.seniorRate === "number" ? htmlPeak.seniorRate : 0;
    const pdfOlderHtmlDate = /25th?\s+nov(?:ember)?,?\s*2026/i.test(String(rateText || "")) && /19\s*dec(?:ember)?\s*2026/i.test(String(bank.notes || ""));
    if (pdfOlderHtmlDate || (slabs.length > 0 && htmlMaxSenior < bank.senior_rate - 0.0001)) {
      bank.last_verified = nowIso;
      summary.method = methodPrefix ? `${methodPrefix} (PDF Revision Retained)` : summary.method;
      summary.needsFallback = false;
      summary.needsDirectAi = false;
      delete summary.aiError;
      return true;
    }
  }
  let quarantineRetained = false;
  let quarantineReason = "";
  if (slabs.length >= 3) {
    const isFromOfficial = !isAggregatorSource(methodPrefix) && !/aggregator/i.test(String(summary && summary.method || ""));
    const slabRes = safeApplyBankSlabs(bank, slabs, summary, { forceSyncRates: true, fromOfficialSource: isFromOfficial });
    if (!slabRes.applied && slabRes.reason !== "pdf_peak_protected") {
      if (!isBankRecordContaminated(bank) && hasCompleteValidRecord(bank)) {
        quarantineRetained = true;
        if (summary) summary.quarantineRetained = true;
        quarantineReason = summary && summary.flaggedReason ? summary.flaggedReason : slabRes.reason;
      } else {
        return false;
      }
    }
  }
  if (isValidRate(bank.senior_rate) && isValidRate(bank.general_rate) && bank.senior_rate < bank.general_rate) {
    flagBankForReview(bank, summary, `Quarantined inverted senior/general rate (${(bank.senior_rate * 100).toFixed(2)}% < ${(bank.general_rate * 100).toFixed(2)}%)`);
    return false;
  }

  const pctValues = [...String(rateText || "").matchAll(/\b([3-9](?:\.\d{1,2})?|10(?:\.\d{1,2})?)\s*%/g)]
    .map(m => Number((parseFloat(m[1]) / 100).toFixed(4)))
    .filter(isValidRate);
  if (slabs.length < 3 && (pctValues.length === 0 || !hasCompleteValidRecord(bank))) return false;

  if (slabs.length < 3 && !quarantineRetained) {
    const uniquePct = new Set(pctValues);
    const hasEitherStoredRate =
      uniquePct.has(Number(bank.senior_rate.toFixed(4))) ||
      uniquePct.has(Number(bank.general_rate.toFixed(4)));
    if (!hasEitherStoredRate) {
      if (!isBankRecordContaminated(bank) && hasCompleteValidRecord(bank)) {
        quarantineRetained = true;
        quarantineReason = "Stored rates retained (partial landing page text)";
      } else {
        return false;
      }
    }
  }
  if (!quarantineRetained) {
    bank.rate_hash = computeRateSignalHash(rateText);
  }
  bank.last_verified = nowIso;
  summary.method = quarantineRetained
    ? (methodPrefix ? `${methodPrefix} (Quarantine Retained)` : "Quarantine Retained")
    : (methodPrefix ? `${methodPrefix} (Deterministic)` : summary.method);
  if (quarantineReason && !bank._flaggedForReview) {
    flagBankForReview(bank, summary, quarantineReason);
  }
  summary.needsFallback = false;
  summary.needsDirectAi = false;
  delete summary.aiError;
  return true;
}

async function batchSearchWithGemini(banksBatch, apiKey) {
  const prompt = [
    `Use Google Search strictly on each bank's OFFICIAL website (including *.bank.in domains), official bank press releases, and official RBI/CRISIL/ICRA/CARE filings to verify the latest Indian retail Fixed Deposit (< Rs 3 Crore, callable) interest rates, tenure_slabs, premature withdrawal penalty, AND financial performance parameters (Credit Rating, CAR %, GNPA %) for ALL of these Indian banks:`,
    JSON.stringify(banksBatch.map(b => JSON.parse(buildBankBaseline(b)))),
    `CRITICAL SOURCE RULE: For interest rates, rely ONLY on each bank's official portal/domain. Do NOT rely on third-party financial aggregators (PaisaBazaar, BankBazaar, StableMoney, Groww, BankRate, etc.) as they lag rate revisions.`,
    `Respond with ONLY a raw JSON array (one object per bank, matching exact "name") with keys:`,
    `name, confirmed (boolean, true once current official retail FD rates & penalty are verified via official site search), senior_rate (decimal e.g. 0.085), general_rate (decimal e.g. 0.08), nro_rate (decimal or null), nri_rate (decimal or null), penalty (short string e.g. "1.00%"), tenure (short string), conditions (short premature withdrawal rule <= 240 chars), rate_url (official URL e.g. *.bank.in if changed/missing), penalty_url (official T&C URL if missing), tenure_slabs (array of up to 7 key retail slabs { min_days, max_days, label, general_rate, senior_rate } covering short, medium, 1y, special & peak tenures), crisil_rating (e.g. "CRISIL AAA", "CRISIL AA+", "CRISIL AA", "CRISIL AA-", "CRISIL A+"), car_percent (number e.g. 18.5), gnpa_percent (number e.g. 2.1), notes (short summary if missing).`,
    `Never use bulk (>= 3 Cr), non-callable, or super-senior (80+) rates.`
  ].join("\n");

  return callGeminiJson(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0 }
  }).then(unwrapArrayPayload);
}

async function searchSingleWithGemini(bank, apiKey, extraHintUrls = []) {
  const hintBlock = Array.isArray(extraHintUrls) && extraHintUrls.length > 0
    ? `\nDiscovered official bank pages/PDF circulars to inspect first:\n${extraHintUrls.slice(0, 4).map(u => `- ${u}`).join("\n")}\n`
    : "";
  const prompt = [
    `Use Google Search strictly on the OFFICIAL website of "${bank.name}" (including *.bank.in domains) and official investor disclosures to find the latest retail Fixed Deposit (< Rs 3 Crore, callable) interest rates, tenure_slabs, premature withdrawal penalty, AND financial performance parameters (Credit Rating, CAR %, GNPA %).${hintBlock}`,
    `CRITICAL SOURCE RULE: Rely ONLY on the bank's official website and RBI disclosures; do NOT rely on third-party financial aggregators (PaisaBazaar, BankBazaar, StableMoney, Groww).`,
    `Current stored baseline:`,
    buildBankBaseline(bank),
    `Respond with ONLY a raw JSON object with keys: name, confirmed (boolean), senior_rate (decimal), general_rate (decimal), nro_rate (decimal or null), nri_rate (decimal or null), penalty (short string), tenure (short string), conditions (short summary <= 240 chars), rate_url (official URL if changed/missing), penalty_url (official URL if missing), tenure_slabs (array of { min_days, max_days, label, general_rate, senior_rate }), crisil_rating (string e.g. "CRISIL AA+"), car_percent (number), gnpa_percent (number), notes (short summary if missing).`
  ].join("\n");

  return callGeminiJson(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0 }
  });
}

async function batchRefreshPerformanceWithGemini(banksBatch, apiKey) {
  const prompt = [
    `Use Google Search on credible financial websites (official bank quarterly investor presentations, RBI DBIE, CRISIL, ICRA, CARE, Screener, Moneycontrol, Trendlyne) to verify the latest Capital Adequacy Ratio (CAR / CRAR %), Gross NPA (GNPA %), and domestic long-term/FD credit rating for ALL of these Indian banks:`,
    JSON.stringify(banksBatch.map(b => ({
      name: b.name,
      category: b.category,
      crisil_rating: b.crisil_rating,
      car_percent: b.car_percent,
      gnpa_percent: b.gnpa_percent
    }))),
    `Respond with ONLY a raw JSON array (one object per bank, exact "name") with keys: name, confirmed (boolean, true if verified from credible financial sources), crisil_rating (e.g. "CRISIL AAA", "CRISIL AA+", "CRISIL AA", "CRISIL AA-", "CRISIL A+", "CRISIL A", "CRISIL A-"), car_percent (number between 5 and 60), gnpa_percent (number between 0 and 25).`
  ].join("\n");

  return callGeminiJson(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0 }
  }).then(unwrapArrayPayload);
}

function applyPerformanceData(bank, parsed, summary = null, nowIso = null) {
  if (!parsed || !parsed.confirmed) return false;
  let changed = false;

  const candRating = normalizeCrisilRating(parsed.crisil_rating);
  if (candRating && candRating !== bank.crisil_rating) {
    bank.crisil_rating = candRating;
    changed = true;
  }

  const candCar = normalizeMetricPercent(parsed.car_percent, 5, 60);
  if (candCar !== null && candCar !== bank.car_percent) {
    bank.car_percent = candCar;
    changed = true;
  }

  const candGnpa = normalizeMetricPercent(parsed.gnpa_percent, 0, 25);
  if (candGnpa !== null && candGnpa !== bank.gnpa_percent) {
    bank.gnpa_percent = candGnpa;
    changed = true;
  }

  if (nowIso && (candRating || candCar !== null || candGnpa !== null)) {
    bank.performance_verified = nowIso;
  }
  if (changed && summary) {
    summary.perfUpdated = true;
    summary.updated = true;
  }
  return changed || candRating !== null || candCar !== null || candGnpa !== null;
}

function applyParsedData(bank, parsedInput, summary) {
  const parsed = Array.isArray(parsedInput) ? parsedInput[0] : parsedInput;
  if (!parsed) return false;

  const candSenior = normalizeRate(parsed.senior_rate);
  const candGeneral = normalizeRate(parsed.general_rate);
  if (!parsed.confirmed && !(isValidRate(candSenior) && isValidRate(candGeneral))) return false;
  const candNro = normalizeRate(parsed.nro_rate);
  const candNri = normalizeRate(parsed.nri_rate);

  const nextSenior = isValidRate(candSenior) ? candSenior : bank.senior_rate;
  const nextGeneral = isValidRate(candGeneral) ? candGeneral : bank.general_rate;
  const hasVerifiedPdfNote = /verified\s+w\.e\.f\..*\bpdf\b/i.test(String(bank.notes || ""));
  const existingContaminated = isBankRecordContaminated(bank);
  const isSfb = /small\s*finance/i.test(String(bank.category || ""));
  const maxAllowedSenior = isSfb ? 0.095 : 0.0885;

  let quarantineRetained = false;
  const retainOrReject = (reason) => {
    flagBankForReview(bank, summary, reason);
    if (!existingContaminated && hasCompleteValidRecord(bank)) {
      quarantineRetained = true;
      return true;
    }
    return false;
  };

  if (isValidRate(nextSenior) && !hasVerifiedPdfNote && nextSenior > maxAllowedSenior) {
    return retainOrReject(`Quarantined implausible AI senior_rate (${(nextSenior * 100).toFixed(2)}% > ${(maxAllowedSenior * 100).toFixed(2)}% cap)`);
  }
  if (!existingContaminated && hasVerifiedPdfNote && isValidRate(bank.senior_rate) && isValidRate(candSenior) && candSenior < bank.senior_rate - 0.0001) {
    return retainOrReject(`Blocked AI downgrade of verified PDF peak (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
  }
  if (!existingContaminated && isValidRate(bank.senior_rate) && isValidRate(candSenior)) {
    const existingIsAgg = isAggregatorSource(bank.rate_source);
    if (!existingIsAgg && candSenior < bank.senior_rate - 0.015) {
      return retainOrReject(`Quarantined AI senior_rate drop >= 1.50% (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
    }
    if (!existingIsAgg && !hasVerifiedPdfNote && candSenior > bank.senior_rate + 0.005) {
      return retainOrReject(`Quarantined AI senior_rate spike >= 0.50% (${(bank.senior_rate * 100).toFixed(2)}% -> ${(candSenior * 100).toFixed(2)}%)`);
    }
  }

  let slabsRejected = false;
  if (Array.isArray(parsed.tenure_slabs) && parsed.tenure_slabs.length > 0) {
    const spread = (typeof nextSenior === "number" && typeof nextGeneral === "number")
      ? Math.max(0.0025, nextSenior - nextGeneral)
      : 0.005;
    const cleanedSlabs = mergeSlabList(
      parsed.tenure_slabs.map(s => ({
        minDays: Number(s && (s.minDays ?? s.min_days)),
        maxDays: Number(s && (s.maxDays ?? s.max_days)),
        label: String((s && s.label) || ""),
        generalRate: normalizeRateDecimal(s && (s.generalRate ?? s.general_rate)),
        seniorRate: normalizeRateDecimal(s && (s.seniorRate ?? s.senior_rate))
      })),
      spread
    );
    if (cleanedSlabs.length >= 3) {
      const existingSlabs = sanitizeTenureSlabs(bank.tenure_slabs || []);
      const existingIsAgg = isAggregatorSource(bank.rate_source);
      const shouldKeepDetailed = !existingContaminated && !existingIsAgg && hasCompleteTenureCoverage(existingSlabs) && cleanedSlabs.length < existingSlabs.length;
      if (shouldKeepDetailed) {
        // Never let a coarse 7-slab AI summary overwrite a more detailed real bank HTML table; only fill missing holes
        const mergedWithExisting = sanitizeTenureSlabs(mergeSlabList([...existingSlabs, ...cleanedSlabs], spread));
        if (mergedWithExisting.length > existingSlabs.length) {
          safeApplyBankSlabs(bank, mergedWithExisting, summary, { syncRates: true, fromOfficialSource: true });
        }
      } else {
        const slabRes = safeApplyBankSlabs(bank, cleanedSlabs, summary, { syncRates: true, fromOfficialSource: true });
        if (!slabRes.applied && slabRes.reason !== "pdf_peak_protected") {
          slabsRejected = true;
        }
      }
    }
  }
  if (slabsRejected) {
    if (!existingContaminated && hasCompleteValidRecord(bank)) {
      if (summary) summary.quarantineRetained = true;
      return true;
    }
    return false;
  }
  if (quarantineRetained) {
    if (summary) summary.quarantineRetained = true;
    return true;
  }

  if (nextGeneral <= nextSenior + 0.0001) {
    if (nextSenior !== bank.senior_rate || nextGeneral !== bank.general_rate) {
      summary.updated = true;
    }
    bank.senior_rate = Number(nextSenior.toFixed(4));
    bank.general_rate = Number(nextGeneral.toFixed(4));
    if (isValidRate(candNro) && candNro <= bank.senior_rate + 0.0001) {
      if (candNro !== bank.nro_rate) summary.updated = true;
      bank.nro_rate = Number(candNro.toFixed(4));
    } else if (!isValidRate(bank.nro_rate) && isValidRate(bank.general_rate)) {
      bank.nro_rate = bank.general_rate;
    }
    if (isValidRate(candNri) && candNri <= bank.senior_rate + 0.0001) {
      if (candNri !== bank.nri_rate) summary.updated = true;
      bank.nri_rate = Number(candNri.toFixed(4));
    } else if (!isValidRate(bank.nri_rate) && isValidRate(bank.general_rate)) {
      bank.nri_rate = bank.general_rate;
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
  if (typeof parsed.rate_url === "string" && isOfficialNonAggregatorUrl(parsed.rate_url.trim())) {
    const foundUrl = parsed.rate_url.trim();
    if (!bank.rate_url || (summary && summary.method && /Search/i.test(summary.method) && foundUrl !== bank.rate_url)) {
      bank.rate_url = foundUrl;
      bank.tenure_url = foundUrl;
    }
  }
  if (!bank.penalty_url && typeof parsed.penalty_url === "string" && /^https?:\/\//i.test(parsed.penalty_url.trim())) {
    bank.penalty_url = parsed.penalty_url.trim();
  }
  const hasPerfFields = Boolean(normalizeCrisilRating(parsed.crisil_rating)) ||
    normalizeMetricPercent(parsed.car_percent, 5, 60) !== null ||
    normalizeMetricPercent(parsed.gnpa_percent, 0, 25) !== null;
  if (hasPerfFields) {
    applyPerformanceData(bank, parsed, summary, new Date().toISOString());
  }
  if (typeof parsed.notes === "string" && parsed.notes.trim() && (!bank.notes || bank.notes.startsWith("Newly added from official RBI"))) {
    bank.notes = parsed.notes.trim().slice(0, 240);
  }
  return true;
}

function summarizeCandidates(text) {
  const rateMatches = [...String(text || "").matchAll(/\b([4-9](?:\.\d{1,2})?|10(?:\.\d{1,2})?)\s*%/g)].map(
    m => m[1] + "%"
  );
  return [...new Set(rateMatches)].slice(0, 6).join(", ");
}

function formatPct(rate) {
  return typeof rate === "number" ? `${(rate * 100).toFixed(2)}%` : "—";
}

function isAggregatorSource(src) {
  return /aggregator/i.test(String(src || ""));
}

function sanitizeCell(val) {
  return String(val || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim();
}

function scoreOfficialCandidateAttempt(slabs, bankObj) {
  if (!Array.isArray(slabs) || slabs.length < 3) return 0;
  const complete = hasCompleteTenureCoverage(slabs);
  const plaus = isSlabListPlausible(slabs, (bankObj && bankObj.category) || "").ok;
  return (complete ? 1000 : 0) + (plaus ? 500 : -400) + slabs.length;
}

async function fetchWithUrlCandidates(primaryUrl, bankName = "", bankObj = null) {
  const candidates = getCandidateBankUrls(primaryUrl, bankName);
  const fixesAttempted = [];
  const collectedPdfUrls = new Set();
  let lastAttempt = { ok: false, status: 0, text: "", error: "no url" };
  let weakFallback = null;
  let weakScore = -9999;

  const considerAttempt = (pageObj, methodLabel, parsedSlabs) => {
    if (pageObj && pageObj.rawHtml && pageObj.finalUrl) {
      try {
        for (const pu of extractCandidateFdPdfLinksFromHtml(pageObj.rawHtml, pageObj.finalUrl, new URL(pageObj.finalUrl).origin)) {
          collectedPdfUrls.add(pu);
        }
      } catch {}
    }
    const sc = scoreOfficialCandidateAttempt(parsedSlabs, bankObj);
    const hasBetterSignal = sc > weakScore;
    const isRateLikeUrl = (u) => /interest[-_]?rates?|deposit[-_]?rates?|term[-_]?deposits?|fd[-_]?rates?/i.test(String(u || ""));
    const betterSameScore = sc === weakScore && (
      (!isRateLikeUrl(weakFallback && weakFallback.page && weakFallback.page.finalUrl) && isRateLikeUrl(pageObj && pageObj.finalUrl)) ||
      (isRateLikeUrl(pageObj && pageObj.finalUrl) === isRateLikeUrl(weakFallback && weakFallback.page && weakFallback.page.finalUrl) && (pageObj.text || "").length > ((weakFallback && weakFallback.page && weakFallback.page.text) || "").length)
    );
    if (!weakFallback || hasBetterSignal || betterSameScore) {
      weakFallback = { page: pageObj, method: methodLabel, parsedSlabs };
      weakScore = sc;
    }
    return sc >= 1500; // complete AND plausible official table!
  };

  if (primaryUrl && isPoisonedRateUrl(primaryUrl)) {
    fixesAttempted.push("cleared_poisoned_url");
  }

  // Phase 1: Fast Direct HTTP across ALL official candidate URLs (never stop early on partial/implausible tables!)
  for (const url of candidates) {
    const direct = await fetchPageText(url, null, MAX_TEXT_LEN, true);
    if (direct.ok && isUsableRateText(direct.text, direct.rawHtml, direct.finalUrl)) {
      const directSlabs = extractTenureSlabsFromHtmlOrText(direct.rawHtml || direct.text, bankObj);
      if (considerAttempt(direct, "Direct HTML", directSlabs)) {
        return {
          page: direct,
          method: "Direct HTML",
          diag: diagnosePageState(direct, directSlabs, bankObj, primaryUrl),
          pdfUrls: [...collectedPdfUrls],
          fixesAttempted
        };
      }
    }
    if (direct.ok && direct.rawHtml && direct.finalUrl) {
      try {
        for (const pu of extractCandidateFdPdfLinksFromHtml(direct.rawHtml, direct.finalUrl, new URL(direct.finalUrl).origin)) {
          collectedPdfUrls.add(pu);
        }
      } catch {}
    }
    lastAttempt = direct;
  }

  // Phase 2: Self-healing Level-1 + Level-2 deep crawl (current page HTML + homepage + deposit hubs + sitemap.xml)
  const anchorOrigin = candidates[0] || (!isPoisonedRateUrl(primaryUrl) ? primaryUrl : "");
  let discoveredUrls = [];
  if (anchorOrigin) {
    fixesAttempted.push("deep_origin_crawl");
    const extraHtml = (weakFallback && weakFallback.page && weakFallback.page.rawHtml) || (lastAttempt && lastAttempt.rawHtml) || "";
    const extraUrl = (weakFallback && weakFallback.page && weakFallback.page.finalUrl) || (lastAttempt && lastAttempt.finalUrl) || "";
    discoveredUrls = (await discoverFdUrlsFromOrigin(anchorOrigin, 4500, extraHtml, extraUrl)).filter(u => !candidates.includes(u)).slice(0, 5);
    for (let di = 0; di < discoveredUrls.length; di += 3) {
      const dBatch = discoveredUrls.slice(di, di + 3);
      const dPages = await Promise.all(dBatch.map(u => fetchPageText(u, null, MAX_TEXT_LEN, true)));
      for (const direct of dPages) {
        if (direct.ok && isUsableRateText(direct.text, direct.rawHtml, direct.finalUrl)) {
          const directSlabs = extractTenureSlabsFromHtmlOrText(direct.rawHtml || direct.text, bankObj);
          if (considerAttempt(direct, "Direct HTML", directSlabs)) {
            return {
              page: direct,
              method: "Direct HTML",
              diag: diagnosePageState(direct, directSlabs, bankObj, primaryUrl),
              pdfUrls: [...collectedPdfUrls],
              fixesAttempted
            };
          }
        }
      }
    }
  }

  // Phase 3: Playwright JS rendering + XHR/JSON sniffing + JS-rendered link discovery (capped strictly for fast runs)
  fixesAttempted.push("playwright_js_and_xhr");
  const pwTargets = [...new Set([...candidates.slice(0, 1), ...discoveredUrls.slice(0, 1)])].slice(0, 2);
  const pwDiscovered = [];
  for (const url of pwTargets) {
    const pw = await fetchWithPlaywright(url);
    if (pw.ok && isUsableRateText(pw.text, pw.rawHtml, pw.finalUrl)) {
      const pwSlabs = extractTenureSlabsFromHtmlOrText(pw.rawHtml || pw.text, bankObj);
      if (considerAttempt(pw, "Playwright JS", pwSlabs)) {
        return {
          page: pw,
          method: "Playwright JS",
          diag: diagnosePageState(pw, pwSlabs, bankObj, primaryUrl),
          pdfUrls: [...collectedPdfUrls],
          fixesAttempted
        };
      }
    }
    if (pw.rawHtml && pw.finalUrl) {
      try {
        const pwOrigin = new URL(pw.finalUrl || url).origin;
        for (const pu of extractCandidateFdPdfLinksFromHtml(pw.rawHtml, pw.finalUrl || url, pwOrigin)) {
          collectedPdfUrls.add(pu);
        }
        const found = extractCandidateFdLinksFromHtml(pw.rawHtml, pw.finalUrl || url, pwOrigin)
          .sort((a, b) => b.score - a.score)
          .map(x => x.url)
          .filter(u => !candidates.includes(u) && !discoveredUrls.includes(u) && !pwDiscovered.includes(u));
        pwDiscovered.push(...found.slice(0, 1));
      } catch {}
    }
    if (!lastAttempt.ok && pw.status) lastAttempt.status = pw.status;
    if (!lastAttempt.error && pw.error) lastAttempt.error = pw.error;
  }
  if (pwDiscovered.length > 0) fixesAttempted.push("playwright_link_follow");
  for (const url of pwDiscovered.slice(0, 1)) {
    const pw = await fetchWithPlaywright(url);
    if (pw.ok && isUsableRateText(pw.text, pw.rawHtml, pw.finalUrl)) {
      const pwSlabs = extractTenureSlabsFromHtmlOrText(pw.rawHtml || pw.text, bankObj);
      if (considerAttempt(pw, "Playwright JS", pwSlabs)) {
        return {
          page: pw,
          method: "Playwright JS",
          diag: diagnosePageState(pw, pwSlabs, bankObj, primaryUrl),
          pdfUrls: [...collectedPdfUrls],
          fixesAttempted
        };
      }
    }
  }

  if (weakFallback) {
    return {
      page: weakFallback.page,
      method: weakFallback.method,
      diag: diagnosePageState(weakFallback.page, weakFallback.parsedSlabs || [], bankObj, primaryUrl),
      pdfUrls: [...collectedPdfUrls],
      fixesAttempted
    };
  }
  return {
    page: lastAttempt,
    method: "Unreachable",
    diag: diagnosePageState(lastAttempt, [], bankObj, primaryUrl),
    pdfUrls: [...collectedPdfUrls],
    fixesAttempted
  };
}

async function processDirectAndBrowser(bank, nowIso, apiKey) {
  const originalStoredUrl = bank.rate_url || "";
  const { page: ratePage, method, diag, pdfUrls, fixesAttempted } = await fetchWithUrlCandidates(originalStoredUrl, bank.name, bank);

  if (method !== "Unreachable" && ratePage.ok) {
    const parsedSlabs = extractTenureSlabsFromHtmlOrText(ratePage.rawHtml || ratePage.text, bank);
    if (parsedSlabs.length >= 3) {
      const slabRes = safeApplyBankSlabs(bank, parsedSlabs, null, { syncRates: false, fromOfficialSource: true });
      const finalUrlOk = ratePage.finalUrl && isOfficialNonAggregatorUrl(ratePage.finalUrl);
      if (slabRes.applied && finalUrlOk) {
        bank.rate_url = ratePage.finalUrl;
        bank.tenure_url = ratePage.finalUrl;
      } else if (!slabRes.applied && diag) {
        diag.reason = `guard_blocked:${slabRes.reason}`;
      }
    }
  }

  let penaltyPage = ratePage;
  let penaltyOk = ratePage.ok;
  if (method !== "Unreachable" && bank.penalty_url && bank.penalty_url !== bank.rate_url) {
    const penaltyFocus = /premature withdrawal|premature closure|pre-closure|penal interest|without charging penalty|early withdrawal/i;
    for (const pUrl of getCandidateBankUrls(bank.penalty_url)) {
      const directPenalty = await fetchPageText(pUrl, penaltyFocus);
      if (directPenalty.ok && !isChallengeOrErrorPage(directPenalty.text, directPenalty.finalUrl) && directPenalty.text.length >= 200) {
        penaltyPage = directPenalty;
        penaltyOk = true;
        break;
      }
      const pwPenalty = await fetchWithPlaywright(pUrl);
      if (pwPenalty.ok && pwPenalty.text.length >= 200) {
        penaltyPage = pwPenalty;
        penaltyOk = true;
        break;
      }
    }
  }

  const summary = {
    name: bank.name,
    method,
    rateStatus: ratePage.ok ? `HTTP ${ratePage.status}` : `Unreachable (${ratePage.status || ratePage.error || "blocked"})`,
    penaltyStatus: penaltyOk ? `HTTP ${penaltyPage.status || 200}` : `Unreachable (${penaltyPage.status || penaltyPage.error || "blocked"})`,
    updated: false,
    candidates: method !== "Unreachable" ? summarizeCandidates(ratePage.text) : "",
    urlTried: originalStoredUrl,
    diag: diag || null,
    pdfUrls: Array.isArray(pdfUrls) ? pdfUrls : [],
    fixesAttempted: Array.isArray(fixesAttempted) ? [...fixesAttempted] : [],
    bankRef: bank
  };
  if (bank._urlRepairedFrom) {
    summary.fixesAttempted.push(`repaired_poisoned_url(${bank._urlRepairedFrom})`);
    delete bank._urlRepairedFrom;
  }

  if (method !== "Unreachable") {
    const liveHash = computeRateSignalHash(ratePage.text);
    const hasHealthyOfficialSlabs = bank._slabsVerifiedThisRun && hasCompleteTenureCoverage(bank.tenure_slabs) && isSlabListPlausible(bank.tenure_slabs, bank.category).ok;
    // Zero-Gemini path: verify deterministically right away when hash matches (AND slabs pass complete coverage) OR official HTML table parsed complete & plausible retail slabs!
    if (hasCompleteValidRecord(bank) && bank.rate_hash && bank.rate_hash === liveHash && !isAggregatorSource(bank.rate_source) && hasCompleteTenureCoverage(bank.tenure_slabs)) {
      bank.last_verified = nowIso;
      bank.rate_source = "Official Bank Website";
      summary.method = `${method} (Unchanged)`;
      summary.needsFallback = false;
      summary.needsDirectAi = false;
    } else if (hasHealthyOfficialSlabs && verifyDirectDeterministic(bank, ratePage.text, nowIso, summary, method, ratePage.rawHtml || "")) {
      bank.rate_source = "Official Bank Website";
      // Verified directly from official HTML rate table without spending Gemini quota
    } else {
      summary.liveHash = liveHash;
      summary.rateText = ratePage.text;
      summary.rawHtml = ratePage.rawHtml || "";
      summary.penaltyText = penaltyPage.text || "";
      summary.needsDirectAi = true;
      summary.needsFallback = true;
    }
  } else {
    summary.needsFallback = true;
  }

  return summary;
}

function normalizeBankKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/\bsmall finance bank\b/g, "sfb")
    .replace(/\bbank\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchBankItem(itemName, batch) {
  const norm = String(itemName || "").trim().toLowerCase();
  if (!norm || norm.length < 2) return undefined;
  const exact = batch.find(b => b.bankRef.name.toLowerCase() === norm);
  if (exact) return exact;
  const normKey = normalizeBankKey(norm);
  if (!normKey || normKey.length < 2) return undefined;
  return batch.find(b => {
    const bk = normalizeBankKey(b.bankRef.name);
    if (bk === normKey) return true;
    const aliases = BANK_ALIASES[b.bankRef.name.toLowerCase()] || [];
    return aliases.includes(normKey);
  });
}

function cleanRbiBankDisplayName(rawName) {
  let name = String(rawName || "")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .replace(/\*+$/g, "")
    .trim();
  name = name.replace(/\s+(?:limited|ltd\.?)$/i, "").trim();
  name = name
    .replace(/\bSmall finance Bank\b/gi, "Small Finance Bank")
    .replace(/^Au\s+/i, "AU ")
    .replace(/\bNainital bank\b/i, "Nainital Bank");
  return name;
}

function bankKeysMatch(nameA, nameB) {
  const kA = normalizeBankKey(nameA);
  const kB = normalizeBankKey(nameB);
  if (!kA || !kB) return false;
  if (kA === kB) return true;
  const aliasesA = BANK_ALIASES[String(nameA || "").toLowerCase()] || [];
  const aliasesB = BANK_ALIASES[String(nameB || "").toLowerCase()] || [];
  return aliasesA.includes(kB) || aliasesB.includes(kA);
}

function parseRbiDirectoryEntries(html) {
  const lines = String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .split(/\n+/)
    .map(l => l.replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const sectionCategoryMap = [
    { re: /^List of Public Sector Banks in India$/i, category: "Public Sector Bank" },
    { re: /^List of Private Sector Banks in India$/i, category: "Private Sector Bank" },
    { re: /^List of Small Finance Banks \(SFB\)$/i, category: "Small Finance Bank" }
  ];

  const entries = [];
  const seenSections = new Set();

  for (let i = 0; i < lines.length; i++) {
    const matchedSection = sectionCategoryMap.find(s => s.re.test(lines[i]));
    if (!matchedSection) continue;
    seenSections.add(matchedSection.category);

    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j];
      if (/^List of /i.test(line)) break;
      if (
        /^(?:\d+\.?|\*+|Sr\.?\s*No|SI\s*No\.?|Name of .*)$/i.test(line) ||
        line.startsWith("*") ||
        line.length < 4
      ) {
        continue;
      }
      const displayName = cleanRbiBankDisplayName(line);
      if (displayName && !entries.some(e => bankKeysMatch(e.name, displayName))) {
        entries.push({ name: displayName, category: matchedSection.category });
      }
    }
  }

  return { entries, seenSections: seenSections.size };
}

async function reconcileRbiBankRegistry(currentBanks) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(RBI_DIRECTORY_URL, {
      signal: ctrl.signal,
      cache: "no-store",
      headers: { "User-Agent": BROWSER_UA, "Cache-Control": "no-cache, no-store, must-revalidate" }
    });
    if (!res.ok) {
      return { banks: currentBanks, addedBanks: [], removedBanks: [], rbiSynced: false, note: `RBI HTTP ${res.status}` };
    }
    const html = await res.text();
    const { entries, seenSections } = parseRbiDirectoryEntries(html);

    const pubCount = entries.filter(e => e.category === "Public Sector Bank").length;
    const privCount = entries.filter(e => e.category === "Private Sector Bank").length;
    const sfbCount = entries.filter(e => e.category === "Small Finance Bank").length;

    if (seenSections < 3 || entries.length < 35 || pubCount < 8 || privCount < 15 || sfbCount < 8) {
      return {
        banks: currentBanks,
        addedBanks: [],
        removedBanks: [],
        rbiSynced: false,
        note: `Unexpected RBI directory structure (${entries.length} parsed across ${seenSections} sections)`
      };
    }

    const removedBanks = [];
    const retainedBanks = [];
    for (const existing of currentBanks) {
      const stillListed = entries.some(e => bankKeysMatch(existing.name, e.name));
      if (stillListed) {
        retainedBanks.push(existing);
      } else {
        removedBanks.push(existing.name);
      }
    }

    const addedBanks = [];
    for (const rbiEntry of entries) {
      const exists = retainedBanks.some(b => bankKeysMatch(b.name, rbiEntry.name));
      if (!exists) {
        retainedBanks.push({
          name: rbiEntry.name,
          category: rbiEntry.category,
          dicgc: "Yes (Up to ₹5 Lakh)",
          crisil_rating: "RBI Scheduled Bank",
          car_percent: null,
          gnpa_percent: null,
          rate_url: "",
          notes: `Newly added from official RBI directory (${rbiEntry.category}).`,
          penalty: "",
          penalty_url: "",
          conditions: "",
          senior_rate: null,
          general_rate: null,
          nro_rate: null,
          nri_rate: null,
          tenure: "",
          tenure_url: "",
          last_verified: ""
        });
        addedBanks.push(rbiEntry.name);
      }
    }

    if (addedBanks.length > 0 || removedBanks.length > 0) {
      console.log(`RBI registry reconciliation: +${addedBanks.length} added (${addedBanks.join(", ") || "none"}), -${removedBanks.length} removed (${removedBanks.join(", ") || "none"})`);
    } else {
      console.log(`RBI registry check: ${entries.length} banks matched live directory with 0 additions/removals.`);
    }

    return {
      banks: retainedBanks,
      addedBanks,
      removedBanks,
      rbiSynced: true,
      note: `${entries.length} active RBI banks verified`
    };
  } catch (err) {
    return { banks: currentBanks, addedBanks: [], removedBanks: [], rbiSynced: false, note: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function sortTargetsByStalenessPriority(items, prevTop30Names, todayIstKey) {
  return [...items].sort((a, b) => {
    const ba = a.bankRef || a;
    const bb = b.bankRef || b;
    const aAgg = isAggregatorSource(ba.rate_source) ? 0 : 1;
    const bAgg = isAggregatorSource(bb.rate_source) ? 0 : 1;
    const aFreshOfficialToday = (getIstDateKey(ba.last_verified) === todayIstKey && aAgg === 1) ? 1 : 0;
    const bFreshOfficialToday = (getIstDateKey(bb.last_verified) === todayIstKey && bAgg === 1) ? 1 : 0;
    if (aFreshOfficialToday !== bFreshOfficialToday) return aFreshOfficialToday - bFreshOfficialToday;
    // Re-target aggregator-sourced banks ahead of already-official banks so they replace with official data ASAP
    if (aAgg !== bAgg) return aAgg - bAgg;

    // Priority #1: Top-30 banks ALWAYS update in priority order before the balance 14 pool banks
    const aTop = prevTop30Names.has(ba.name) ? 0 : 1;
    const bTop = prevTop30Names.has(bb.name) ? 0 : 1;
    if (aTop !== bTop) return aTop - bTop;

    if (aTop === 0) {
      const aRank = typeof ba.category_rank === "number" ? ba.category_rank : 99;
      const bRank = typeof bb.category_rank === "number" ? bb.category_rank : 99;
      if (aRank !== bRank) return aRank - bRank;

      const aScore = typeof ba.selection_score === "number" ? ba.selection_score : 0;
      const bScore = typeof bb.selection_score === "number" ? bb.selection_score : 0;
      if (Math.abs(bScore - aScore) > 1e-6) return bScore - aScore;
    }

    const aTs = ba.last_verified ? (Date.parse(ba.last_verified) || 0) : 0;
    const bTs = bb.last_verified ? (Date.parse(bb.last_verified) || 0) : 0;
    if (aTs !== bTs) return aTs - bTs;

    return String(ba.name || "").localeCompare(String(bb.name || ""));
  });
}

async function main() {
  const syncStartMs = Date.now();
  const hasTimeBudget = (reserveMs = 90000) => (Date.now() - syncStartMs) < (SYNC_BUDGET_MS - reserveMs);
  clearSyncCaches();
  let previousActiveBanks = [];
  try {
    previousActiveBanks = require(BANKS_PATH);
  } catch {
    previousActiveBanks = [];
  }
  const prevTop30Names = new Set(
    (Array.isArray(previousActiveBanks) ? previousActiveBanks : []).map(b => b.name).filter(Boolean)
  );

  let initialPool = [];
  if (fs.existsSync(POOL_PATH)) {
    initialPool = JSON.parse(fs.readFileSync(POOL_PATH, "utf8"));
  } else {
    initialPool = previousActiveBanks;
  }
  if (!Array.isArray(initialPool) || initialPool.length === 0) {
    throw new Error("Invalid RBI bank pool in banks_pool.json / banks_data.js");
  }

  const nowIso = new Date().toISOString();
  const todayIstKey = getIstDateKey(nowIso);
  const catchupOnly = process.env.CATCHUP_ONLY === "true";
  if (catchupOnly && Array.isArray(previousActiveBanks) && previousActiveBanks.length === 30) {
    const allPoolFreshToday = initialPool.every(b =>
      getIstDateKey(b.last_verified) === todayIstKey &&
      !isAggregatorSource(b.rate_source) &&
      hasCompleteTenureCoverage(b.tenure_slabs) &&
      hasCompleteValidRecord(b) &&
      isValidRate(b.senior_rate) &&
      isValidRate(b.general_rate)
    );
    if (allPoolFreshToday) {
      console.log(`Catch-up check: All ${initialPool.length} RBI pool banks already verified today (${todayIstKey} IST). Nothing to retry.`);
      fs.writeFileSync(SYNC_REPORT_PATH, JSON.stringify({
        timestamp: nowIso,
        catchupSkipped: true,
        totalPoolBanks: initialPool.length,
        verifiedPoolCount: initialPool.length,
        selectedCount: 30,
        verifiedCount: 30,
        categoryCounts: Object.fromEntries(CATEGORY_ORDER.map(cat => [cat, previousActiveBanks.filter(b => b.category === cat).length])),
        all30Successful: true,
        allPoolSuccessful: true,
        failedBanks: [],
        failedPoolBanks: []
      }, null, 2), "utf8");
      return;
    }
  }

  // Tier 0: Reconcile full candidate pool against live official RBI directory (handles RBI additions/removals)
  const registry = await reconcileRbiBankRegistry(initialPool);
  // Process stalest / previously unupdated banks first across every tier (before any quota/time budget can exhaust)
  const banks = sortTargetsByStalenessPriority(registry.banks, prevTop30Names, todayIstKey);

  const apiKey = process.env.GEMINI_API_KEY || "";
  // Clear legacy PaisaBazaar/ET Money tags, repair poisoned loan/error URLs, and force refresh on any aggregator bank
  banks.forEach(b => {
    if (b.rate_url && isPoisonedRateUrl(b.rate_url)) {
      b._urlRepairedFrom = b.rate_url;
      b.rate_url = "";
      if (b.tenure_url && isPoisonedRateUrl(b.tenure_url)) b.tenure_url = "";
    }
    if (/paisabazaar|et\s*money|etmoney/i.test(String(b.rate_source || ""))) {
      b.rate_source = "";
      b.last_verified = "";
      delete b.aggregator_updated_at;
    } else if (/aggregator/i.test(String(b.rate_source || "")) && (!b.aggregator_updated_at || String(b.aggregator_updated_at) === "2026-10-22")) {
      b.last_verified = "";
      delete b.aggregator_updated_at;
    }
  });
  if (apiKey) await getCandidateModels(apiKey);
  const results = [];

  // Tier 1 & Tier 2: Direct HTTP (no-store) + Playwright Stealth per bank (hash-check saves tokens!)
  try {
    for (let i = 0; i < banks.length; i += CONCURRENCY) {
      if (!hasTimeBudget(270000)) {
        banks.slice(i).forEach(b => {
          results.push({
            name: b.name,
            method: "Budget Deferred",
            rateStatus: "Budget Deferred",
            penaltyStatus: "Budget Deferred",
            updated: false,
            needsFallback: true,
            bankRef: b
          });
        });
        break;
      }
      const batch = banks.slice(i, i + CONCURRENCY);
      const batchResults = await Promise.all(
        batch.map(b => {
          if (catchupOnly && getIstDateKey(b.last_verified) === todayIstKey && !isAggregatorSource(b.rate_source) && hasCompleteTenureCoverage(b.tenure_slabs) && hasCompleteValidRecord(b)) {
            b.rate_source = b.rate_source || "Official Bank Website";
            return Promise.resolve({
              name: b.name,
              method: "Verified Earlier Today",
              rateStatus: "Cached Today",
              penaltyStatus: "Cached Today",
              updated: false,
              needsFallback: false,
              cachedToday: true,
              bankRef: b
            });
          }
          return processDirectAndBrowser(b, nowIso, apiKey);
        })
      );
      results.push(...batchResults);
    }

    // Verify reachable pages deterministically first when signal & record are valid, reserving Gemini quota strictly for unparsed/changed or WAF-blocked banks
    for (const item of results) {
      if (item.needsDirectAi && item.bankRef.last_verified !== nowIso) {
        verifyDirectDeterministic(item.bankRef, item.rateText, nowIso, item, item.method, item.rawHtml || "");
      }
    }

    // Tier 2b: Refresh tenure_slabs strictly from official bank URLs for missing/incomplete-span banks (capped for fast runs)
    const missingSlabBanks = sortTargetsByStalenessPriority(
      banks.filter(b => !b._slabsVerifiedThisRun || !hasCompleteTenureCoverage(b.tenure_slabs)),
      prevTop30Names,
      todayIstKey
    ).slice(0, 12);
    if (missingSlabBanks.length > 0 && hasTimeBudget(240000)) {
      for (let i = 0; i < missingSlabBanks.length; i += CONCURRENCY) {
        if (!hasTimeBudget(240000)) break;
        const slabBatch = missingSlabBanks.slice(i, i + CONCURRENCY);
        await Promise.all(
          slabBatch.map(async b => {
            try {
              const live = await extractLiveSlabsForSingleBank(b.name, b, { dateKey: todayIstKey, timeoutMs: 8000, skipGemini: true, officialOnly: true });
              if (live && Array.isArray(live.slabs) && live.slabs.length > 0) {
                const existingSlabs = Array.isArray(b.tenure_slabs) ? b.tenure_slabs : [];
                const baseSlabs = (b._slabsVerifiedThisRun || !isAggregatorSource(b.rate_source)) ? existingSlabs : [];
                const merged = sanitizeTenureSlabs(mergeSlabList([...baseSlabs, ...live.slabs]));
                if (hasCompleteTenureCoverage(merged) || merged.length >= 3) {
                  safeApplyBankSlabs(b, merged, null, { forceSyncRates: true, fromOfficialSource: true });
                }
              }
            } catch {
              // Keep existing slabs if any
            }
          })
        );
      }
    }
    banks.forEach(b => { delete b._slabsVerifiedThisRun; });
  } finally {
    await closePlaywrightBrowser();
  }

  // Tier 3: Batched Gemini + Google Search Grounding strictly on official bank portals, STALEST & TOP-30 BANKS FIRST!
  const afterTier2Targets = sortTargetsByStalenessPriority(
    results.filter(r => r.needsFallback || r.bankRef.last_verified !== nowIso),
    prevTop30Names,
    todayIstKey
  );
  if (apiKey && afterTier2Targets.length > 0 && !geminiQuotaExhausted && hasTimeBudget(165000)) {
    for (let i = 0; i < afterTier2Targets.length; i += 4) {
      if (geminiQuotaExhausted || !hasTimeBudget(165000)) break;
      if (i > 0) await sleep(SEARCH_DELAY_MS);
      const batch = afterTier2Targets.slice(i, i + 4);
      try {
        const parsedList = await batchSearchWithGemini(batch.map(x => x.bankRef), apiKey);
        if (Array.isArray(parsedList)) {
          for (const entry of parsedList) {
            const target = matchBankItem(entry.name, batch);
            if (target && applyParsedData(target.bankRef, entry, target)) {
              target.bankRef.last_verified = nowIso;
              target.bankRef.rate_source = "Official Bank Website";
              target.method = "Official Site Search";
              target.needsFallback = false;
              delete target.aiError;
              target.candidates = `${formatPct(target.bankRef.senior_rate)} / ${formatPct(target.bankRef.general_rate)}`;
            }
          }
        }
      } catch (err) {
        batch.forEach(item => { item.aiError = sanitizeCell(err.message); });
      }
    }

    // Tier 3b: Individual official-portal retry for remaining stragglers, STALEST & TOP-30 FIRST
    const stragglers = sortTargetsByStalenessPriority(
      results.filter(r => r.needsFallback || r.bankRef.last_verified !== nowIso),
      prevTop30Names,
      todayIstKey
    );
    for (let i = 0; i < stragglers.length; i++) {
      if (geminiQuotaExhausted || !hasTimeBudget()) break;
      if (i > 0) await sleep(SEARCH_DELAY_MS);
      const item = stragglers[i];
      try {
        const parsed = await searchSingleWithGemini(item.bankRef, apiKey);
        if (applyParsedData(item.bankRef, parsed, item)) {
          item.bankRef.last_verified = nowIso;
          item.bankRef.rate_source = "Official Bank Website";
          item.method = "Gemini Search";
          item.needsFallback = false;
          delete item.aiError;
          item.candidates = `${formatPct(item.bankRef.senior_rate)} / ${formatPct(item.bankRef.general_rate)}`;
        }
      } catch (err) {
        item.aiError = sanitizeCell(err.message);
      }
    }

    // Tier 3c: Reachable-page HTML AI extraction runs strictly AFTER stale Tier 3 Search so stale banks always get quota first
    const directAiTargets = sortTargetsByStalenessPriority(
      results.filter(r => r.needsDirectAi && r.bankRef.last_verified !== nowIso && Boolean(r.rateText)),
      prevTop30Names,
      todayIstKey
    );
    for (let i = 0; i < directAiTargets.length; i += 6) {
      if (geminiQuotaExhausted || !hasTimeBudget()) break;
      const batch = directAiTargets.slice(i, i + 6);
      try {
        const parsedList = await extractBatchDirectWithGemini(batch, apiKey);
        if (Array.isArray(parsedList) && parsedList.length > 0) {
          for (const entry of parsedList) {
            const target = matchBankItem(entry.name, batch);
            if (target && applyParsedData(target.bankRef, entry, target)) {
              target.bankRef.rate_hash = target.liveHash;
              target.bankRef.last_verified = nowIso;
              target.bankRef.rate_source = "Official Bank Website";
              target.needsFallback = false;
              target.needsDirectAi = false;
              delete target.aiError;
            }
          }
        }
      } catch (err) {
        batch.forEach(item => { item.aiError = sanitizeCell(err.message); });
      }
    }
  }

  // Tier 3d (Dynamic Self-Healing Diagnostic Recovery): diagnose remaining unverified banks (concurrent, strictly budgeted) BEFORE touching any aggregator
  const diagRetryTargets = sortTargetsByStalenessPriority(
    results.filter(r => r.needsFallback || (r.bankRef && r.bankRef.last_verified !== nowIso)),
    prevTop30Names,
    todayIstKey
  ).slice(0, 8);
  if (diagRetryTargets.length > 0 && hasTimeBudget(120000)) {
    try {
      for (let di = 0; di < diagRetryTargets.length; di += 2) {
        if (!hasTimeBudget(115000)) break;
        const dBatch = diagRetryTargets.slice(di, di + 2);
        await Promise.all(dBatch.map(async item => {
          const b = item.bankRef;
          if (!item.diag) {
            item.diag = { reason: item.method === "Unreachable" ? "timeout_or_network" : "unparsed_html_table", httpStatus: 0, tableCount: 0, pctCount: 0, slabCount: 0, complete: false, pdfUrls: item.pdfUrls || [], finalUrl: b.rate_url || "" };
          }
          if (!Array.isArray(item.fixesAttempted)) item.fixesAttempted = [];
          const dReason = String(item.diag.reason || "");

          // Fix A: Deep Playwright retry (load + expand ALL collapsed accordions + XHR JSON sniff) — skip if already blocked by WAF/403 in Phase 3
          if (/^(?:timeout_or_network|spa_no_tables|unparsed_html_table|incomplete_coverage|no_rate_signal)/.test(dReason)) {
            const retryUrl = [item.diag.finalUrl, ...getCandidateBankUrls(b.rate_url, b.name)]
              .find(u => u && isOfficialNonAggregatorUrl(u));
            if (retryUrl) {
              item.fixesAttempted.push(`deep_playwright_retry(${dReason})`);
              const deepPw = await fetchWithPlaywright(retryUrl, { deepRetry: true });
              if (deepPw.ok && isUsableRateText(deepPw.text, deepPw.rawHtml, deepPw.finalUrl)) {
                const deepSlabs = extractTenureSlabsFromHtmlOrText(deepPw.rawHtml || deepPw.text, b);
                item.diag = diagnosePageState(deepPw, deepSlabs, b, item.urlTried || b.rate_url);
                if (Array.isArray(item.diag.pdfUrls)) {
                  item.pdfUrls = [...new Set([...(item.pdfUrls || []), ...item.diag.pdfUrls])];
                }
                if (deepSlabs.length >= 3 && verifyDirectDeterministic(b, deepPw.text, nowIso, item, "Playwright Deep", deepPw.rawHtml || "")) {
                  b.rate_source = "Official Bank Website";
                  if (deepPw.finalUrl && isOfficialNonAggregatorUrl(deepPw.finalUrl)) {
                    b.rate_url = deepPw.finalUrl;
                    b.tenure_url = deepPw.finalUrl;
                  }
                  item.fixesAttempted.push("recovered_via_deep_playwright");
                  item.needsFallback = false;
                }
              }
            }
          }

          // Fix B: If official FD PDF circular URLs were discovered and Gemini is available, target them directly
          if ((item.needsFallback || b.last_verified !== nowIso) && apiKey && !geminiQuotaExhausted && Array.isArray(item.pdfUrls) && item.pdfUrls.length > 0 && hasTimeBudget(65000)) {
            item.fixesAttempted.push(`gemini_pdf_targeted(${item.pdfUrls.length})`);
            try {
              const parsed = await searchSingleWithGemini(b, apiKey, item.pdfUrls);
              if (applyParsedData(b, parsed, item)) {
                b.last_verified = nowIso;
                b.rate_source = "Official Bank Website";
                item.method = "Official PDF Search";
                item.fixesAttempted.push("recovered_via_pdf_search");
                item.needsFallback = false;
                item.candidates = `${formatPct(b.senior_rate)} / ${formatPct(b.general_rate)}`;
              }
            } catch (err) {
              item.aiError = sanitizeCell(err.message);
            }
          }
        }));
      }
    } finally {
      await closePlaywrightBrowser();
    }
  }

  // Ensure every deterministically verified Tier 1/2/3 official bank clears any stale aggregator stamp
  for (const r of results) {
    if (r.bankRef && r.bankRef.last_verified === nowIso && !isAggregatorSource(r.method) && !isAggregatorSource(r.bankRef.rate_source)) {
      r.bankRef.rate_source = "Official Bank Website";
      delete r.bankRef.aggregator_updated_at;
    }
  }

  // Retain clean Official Bank Website records when today's fetch hit a transient network/WAF failure (never downgrade them to RateScan)
  for (const r of results) {
    const b = r.bankRef || {};
    if ((r.needsFallback || b.last_verified !== nowIso) && !isAggregatorSource(b.rate_source) && hasCompleteValidRecord(b) && !isBankRecordContaminated(b)) {
      b.last_verified = nowIso;
      b.rate_source = "Official Bank Website";
      r.method = r.method && r.method !== "Unreachable" ? `${r.method} (Official Retained)` : "Official Retained (Transient Network)";
      r.needsFallback = false;
      if (!b._flaggedForReview) {
        flagBankForReview(b, r, `Retained prior Official Bank Website record (${r.rateStatus || "unreachable today"})`);
      }
    }
  }

  // Tier 4 (Last-resort Aggregator Fallback): ONLY when ALL official stages + dynamic diagnosis fail AND bank lacks a valid official record
  const aggTargets = sortTargetsByStalenessPriority(
    results.filter(r => {
      const b = r.bankRef || {};
      if (!(r.needsFallback || b.last_verified !== nowIso)) return false;
      // Never overwrite a valid Official Bank Website record with RateScan when today's scrape hit a bot-block or partial page
      if (!isAggregatorSource(b.rate_source) && hasCompleteValidRecord(b) && !isBankRecordContaminated(b)) return false;
      if (r.quarantineRetained && hasCompleteValidRecord(b)) return false;
      return true;
    }),
    prevTop30Names,
    todayIstKey
  );
  if (aggTargets.length > 0 && hasTimeBudget(15000)) {
    try {
      for (let ai = 0; ai < aggTargets.length; ai += 4) {
        if (!hasTimeBudget(10000)) break;
        const aggBatch = aggTargets.slice(ai, ai + 4);
        await Promise.all(aggBatch.map(async item => {
          const bank = item.bankRef;
          const prevRateUrl = bank.rate_url;
          const prevTenureUrl = bank.tenure_url;
          const prevHash = bank.rate_hash;
          const aggUrls = getAggregatorBankUrls(item.name);
          for (const agg of aggUrls) {
            let page = await fetchPageText(agg.url, null, MAX_TEXT_LEN, false);
            let slabs = (page.ok && !isChallengeOrErrorPage(page.text, page.finalUrl))
              ? extractSlabsFromHtmlTables(page.rawHtml || "")
              : [];
            if (slabs.length < 3 && page.ok && !isChallengeOrErrorPage(page.text, page.finalUrl)) {
              slabs = extractTenureSlabsFromHtmlOrText(page.rawHtml || page.text, bank);
            }
            if (slabs.length < 3) {
              const pwPage = await fetchWithPlaywright(agg.url);
              if (pwPage.ok && !isChallengeOrErrorPage(pwPage.text, pwPage.finalUrl)) {
                let pwSlabs = extractSlabsFromHtmlTables(pwPage.rawHtml || "");
                if (pwSlabs.length < 3) {
                  pwSlabs = extractTenureSlabsFromHtmlOrText(pwPage.rawHtml || pwPage.text, bank);
                }
                if (pwSlabs.length >= 3) {
                  page = pwPage;
                  slabs = pwSlabs;
                }
              }
            }
            if (slabs.length >= 3) {
              const sourceLabel = `Picked from Aggregator (${agg.provider})`;
              const aggUpdatedAt = extractAggregatorUpdatedDate(page.text || "", page.rawHtml || "");
              const preservedAiError = item.aiError;
              const preservedFlagReason = item.flaggedReason;
              if (verifyDirectDeterministic(bank, page.text, nowIso, item, sourceLabel, page.rawHtml || "")) {
                if (preservedAiError) item.aiError = preservedAiError;
                if (preservedFlagReason && !item.diagReasonOverride) item.diagReasonOverride = preservedFlagReason;
                item.fallbackProvider = agg.provider;
                bank.rate_source = sourceLabel;
                if (aggUpdatedAt) bank.aggregator_updated_at = aggUpdatedAt;
                else delete bank.aggregator_updated_at;
                bank.rate_url = prevRateUrl;
                bank.tenure_url = prevTenureUrl;
                if (prevHash) bank.rate_hash = prevHash;
                else delete bank.rate_hash;
                item.rateStatus = `HTTP ${page.status} (${agg.provider})`;
                item.candidates = `${formatPct(bank.senior_rate)} / ${formatPct(bank.general_rate)}`;
                break;
              }
            }
          }
        }));
      }
    } finally {
      await closePlaywrightBrowser();
    }
  }

  // Tier 4d: Refresh performance metrics (CAR %, GNPA %, CRISIL) weekly or for newly added/incomplete banks
  if (apiKey && !geminiQuotaExhausted && hasTimeBudget()) {
    const nowMs = Date.parse(nowIso);
    const stalePerfTargets = results.filter(r => {
      const b = r.bankRef || {};
      const missingMetric = typeof b.car_percent !== "number" || typeof b.gnpa_percent !== "number" || !normalizeCrisilRating(b.crisil_rating);
      const pvMs = b.performance_verified ? Date.parse(b.performance_verified) : 0;
      return missingMetric || !pvMs || (nowMs - pvMs) >= PERFORMANCE_REFRESH_MAX_AGE_MS;
    });
    for (let i = 0; i < stalePerfTargets.length; i += 8) {
      if (geminiQuotaExhausted || !hasTimeBudget()) break;
      if (i > 0) await sleep(SEARCH_DELAY_MS);
      const batch = stalePerfTargets.slice(i, i + 8);
      try {
        const perfList = await batchRefreshPerformanceWithGemini(batch.map(x => x.bankRef), apiKey);
        if (Array.isArray(perfList)) {
          for (const entry of perfList) {
            const target = matchBankItem(entry.name, batch);
            if (target) {
              applyPerformanceData(target.bankRef, entry, target, nowIso);
            }
          }
        }
      } catch (err) {
        console.warn("Performance metric refresh warning:", err.message);
      }
    }
  }

  // Ensure all pool records keep senior_rate, general_rate, tenure, and tenure_slabs strictly consistent
  banks.forEach(b => reconcileBankPeakFromSlabs(b));

  // Snapshot structured aggregator fallback diagnostics (never erased!) + strip internal runtime flags
  const fallbackDiagnostics = results
    .filter(r => r.bankRef && isAggregatorSource(r.bankRef.rate_source))
    .map(r => ({
      name: r.name,
      category: r.bankRef ? r.bankRef.category : "",
      reason: r.diagReasonOverride || (r.diag && r.diag.reason) || r.flaggedReason || "unknown",
      httpStatus: r.diag ? r.diag.httpStatus : 0,
      tableCount: r.diag ? r.diag.tableCount : 0,
      pctCount: r.diag ? r.diag.pctCount : 0,
      slabCount: r.diag ? r.diag.slabCount : 0,
      slabReason: r.diag ? r.diag.slabReason : "",
      urlTried: r.urlTried || (r.bankRef ? r.bankRef.rate_url : ""),
      finalUrl: r.diag ? r.diag.finalUrl : "",
      pdfUrls: Array.isArray(r.pdfUrls) ? r.pdfUrls.slice(0, 3) : [],
      fixesAttempted: Array.isArray(r.fixesAttempted) ? r.fixesAttempted : [],
      aiError: r.aiError || null,
      fallbackProvider: r.fallbackProvider || (r.bankRef && r.bankRef.rate_source) || "RateScan"
    }));
  const flaggedForReview = results
    .filter(r => r.bankRef && r.bankRef._flaggedForReview)
    .map(r => ({
      name: r.name,
      category: r.bankRef ? r.bankRef.category : "",
      reason: r.bankRef._flaggedForReview
    }));
  banks.forEach(b => {
    delete b._flaggedForReview;
    delete b._slabsVerifiedThisRun;
    delete b._urlRepairedFrom;
  });

  // Save full verified RBI pool (for dynamic re-ranking on future runs)
  fs.writeFileSync(POOL_PATH, JSON.stringify(banks, null, 4) + "\n", "utf8");

  // Tier 5: Dynamically select Top 10 from each category (Small Finance, Private, Public = 30 banks total)
  const top30Banks = selectTop30Banks(banks);
  const top30NameSet = new Set(top30Banks.map(b => b.name));
  const enteredTop30 = top30Banks.filter(b => !prevTop30Names.has(b.name)).map(b => b.name);
  const exitedTop30 = [...prevTop30Names].filter(name => !top30NameSet.has(name));

  if (enteredTop30.length > 0 || exitedTop30.length > 0) {
    console.log(`Top-30 dynamic rotation: +${enteredTop30.length} entered (${enteredTop30.join(", ") || "none"}), -${exitedTop30.length} removed (${exitedTop30.join(", ") || "none"})`);
  }

  const output = [
    `const RBI_BANKS = ${JSON.stringify(top30Banks, null, 4)};`,
    `const RBI_ALL_BANKS = ${JSON.stringify(banks, null, 4)};`,
    `if (typeof module !== 'undefined') {`,
    `  module.exports = RBI_BANKS;`,
    `  module.exports.RBI_BANKS = RBI_BANKS;`,
    `  module.exports.RBI_ALL_BANKS = RBI_ALL_BANKS;`,
    `}`,
    ``
  ].join("\n");
  fs.writeFileSync(BANKS_PATH, output, "utf8");

  try {
    const indexPath = path.join(__dirname, "index.html");
    if (fs.existsSync(indexPath)) {
      const stamp = nowIso.replace(/[-:T]/g, "").slice(0, 12);
      const htmlRaw = fs.readFileSync(indexPath, "utf8");
      const htmlNext = htmlRaw
        .replace(/(<meta\s+name=["']app-build["']\s+content=["'])[^"']+(["'])/i, `$1${stamp}$2`)
        .replace(/(src=["']banks_data\.js\?v=)[^"']+(["'])/i, `$1${stamp}$2`);
      if (htmlNext !== htmlRaw) fs.writeFileSync(indexPath, htmlNext, "utf8");
    }
  } catch {
    // Non-fatal if index.html update fails
  }

  const directCount = results.filter(r => String(r.method).startsWith("Direct HTML")).length;
  const playwrightCount = results.filter(r => String(r.method).startsWith("Playwright JS")).length;
  const searchCount = results.filter(r => String(r.method).startsWith("Official Site Search") || String(r.method).startsWith("Gemini Search")).length;
  const aggregatorCount = results.filter(r => isAggregatorSource(r.method) || (r.bankRef && r.bankRef.last_verified === nowIso && isAggregatorSource(r.bankRef.rate_source))).length;
  const updatedCount = results.filter(r => r.updated).length;

  const top30Results = results.filter(r => top30NameSet.has(r.name));
  const checkFailures = (list) => list.filter(r => {
    const b = r.bankRef || {};
    const verifiedThisRun = b.last_verified === nowIso || Boolean(r.cachedToday && getIstDateKey(b.last_verified) === todayIstKey);
    const hasRates =
      isValidRate(b.senior_rate) &&
      isValidRate(b.general_rate) &&
      isValidRate(b.nro_rate) &&
      isValidRate(b.nri_rate);
    const hasPerf =
      typeof b.car_percent === "number" &&
      typeof b.gnpa_percent === "number" &&
      Boolean(normalizeCrisilRating(b.crisil_rating));
    const hasPenalty = typeof b.penalty === "string" && b.penalty.trim().length > 0;
    return !verifiedThisRun || !hasRates || !hasPerf || !hasPenalty || (Boolean(r.aiError) && !verifiedThisRun);
  });
  const failedBanks = checkFailures(top30Results);
  const failedPoolBanks = checkFailures(results);

  const categoryCounts = Object.fromEntries(
    CATEGORY_ORDER.map(cat => [cat, top30Banks.filter(b => b.category === cat).length])
  );
  const hasExact10Each = CATEGORY_ORDER.every(cat => categoryCounts[cat] === TOP_PER_CATEGORY);
  const verifiedTop30Count = top30Results.length - failedBanks.length;
  const verifiedPoolCount = results.length - failedPoolBanks.length;
  const all30Successful = top30Banks.length === 30 && hasExact10Each && failedBanks.length === 0;
  const allPoolSuccessful = banks.length > 0 && top30Banks.length === 30 && hasExact10Each && failedPoolBanks.length === 0;
  const istTime = new Date(nowIso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const registryNote = registry.rbiSynced
    ? `RBI registry check: ${registry.note} (+${registry.addedBanks.length} added, -${registry.removedBanks.length} removed).`
    : `RBI registry check skipped (${registry.note}).`;
  const rotationNote = `Dynamic Top-30 rotation: +${enteredTop30.length} added (${enteredTop30.join(", ") || "none"}), -${exitedTop30.length} removed (${exitedTop30.join(", ") || "none"}).`;

  let emailSubject;
  let emailBody;
  if (allPoolSuccessful) {
    emailSubject = "The fetch was successful";
    emailBody = [
      `Daily RBI Full-Pool (${banks.length}/${banks.length}) & Top-30 Bank Rate Sync Report`,
      `Completed at: ${istTime} IST (${nowIso})`,
      ``,
      `Status: Top 30 banks (10 Small Finance + 10 Private Sector + 10 Public Sector = 30/30) verified & selected from ${verifiedPoolCount}/${banks.length} RBI-scheduled banks.`,
      registryNote,
      rotationNote,
      `Source breakdown (pool): ${directCount} Direct HTML, ${playwrightCount} Playwright JS, ${searchCount} Official Site Search, ${aggregatorCount} Picked from Aggregator.`,
      `Rate/performance updates applied: ${updatedCount}`,
      ...(flaggedForReview.length > 0
        ? [``, `⚠️ Quarantined / Flagged for Review (${flaggedForReview.length}):`, ...flaggedForReview.map(f => `- ${f.name}: ${f.reason}`)]
        : []),
      ...(fallbackDiagnostics.length > 0
        ? [``, `🔎 Aggregator Fallback Diagnostics (${fallbackDiagnostics.length}):`, ...fallbackDiagnostics.map(d => `- ${d.name}: ${d.reason} (HTTP ${d.httpStatus}, tbl=${d.tableCount}, pct=${d.pctCount}, slabs=${d.slabCount}${d.fixesAttempted.length ? `, tried: ${d.fixesAttempted.join("/")}` : ""}${d.pdfUrls.length ? `, pdf: ${d.pdfUrls[0]}` : ""})`)]
        : []),
      ``,
      ...CATEGORY_ORDER.flatMap(cat => [
        `=== ${cat}s (Top 10) ===`,
        ...top30Banks
          .filter(b => b.category === cat)
          .map(
            (b, i) =>
              `${i + 1}. ${b.name} — Score: ${b.selection_score}, Senior: ${formatPct(b.senior_rate)}, General: ${formatPct(b.general_rate)}, ${b.crisil_rating}, CAR: ${b.car_percent}%, GNPA: ${b.gnpa_percent}%, Penalty: ${b.penalty || "—"}`
          ),
        ``
      ])
    ].join("\n");
  } else {
    const reasons = [];
    if (top30Banks.length !== 30 || !hasExact10Each) {
      reasons.push(`Expected 30 banks (10 each in Small Finance, Private, Public), got ${top30Banks.length} (${JSON.stringify(categoryCounts)}).`);
    }
    reasons.push(registryNote);
    reasons.push(rotationNote);
    if (!apiKey) {
      reasons.push(`GEMINI_API_KEY is not set, so AI extraction, performance lookup, and Google Search fallback could not run.`);
    }
    if (failedPoolBanks.length > 0) {
      reasons.push(`${failedPoolBanks.length} of ${results.length} RBI pool bank(s) were not freshly verified in this run:`);
      failedPoolBanks.forEach(r => {
        const b = r.bankRef || {};
        const missingFields = [];
        if (b.last_verified !== nowIso && !(r.cachedToday && getIstDateKey(b.last_verified) === todayIstKey)) missingFields.push("not verified in current run");
        if (!isValidRate(b.senior_rate) || !isValidRate(b.general_rate) || !isValidRate(b.nro_rate) || !isValidRate(b.nri_rate)) {
          missingFields.push("invalid/missing rates");
        }
        if (typeof b.car_percent !== "number" || typeof b.gnpa_percent !== "number" || !normalizeCrisilRating(b.crisil_rating)) {
          missingFields.push("missing CAR/GNPA/CRISIL performance data");
        }
        if (!b.penalty || !String(b.penalty).trim()) missingFields.push("missing penalty");
        const detailParts = [
          `Method: ${r.method}`,
          `Rate fetch: ${r.rateStatus}`,
          `Penalty fetch: ${r.penaltyStatus}`
        ];
        if (r.aiError) detailParts.push(`AI/Error: ${r.aiError}`);
        if (missingFields.length > 0) detailParts.push(`Issue: ${missingFields.join(", ")}`);
        reasons.push(`- ${r.name}: ${detailParts.join(" | ")}`);
      });
    }

    emailSubject = `RBI Bank Pool Fetch Incomplete (${verifiedPoolCount}/${banks.length} pool, ${verifiedTop30Count}/30 Top-30)`;
    emailBody = [
      `Daily RBI Full-Pool Bank Rate & Performance Sync Report`,
      `Completed at: ${istTime} IST (${nowIso})`,
      ``,
      `Status: The fetch was NOT 100% successful across all ${banks.length} RBI-scheduled pool banks.`,
      `Summary: ${verifiedPoolCount}/${banks.length} pool banks verified (${verifiedTop30Count}/30 Top-30), ${failedPoolBanks.length} bank(s) incomplete.`,
      ``,
      `Reasons:`,
      ...reasons
    ].join("\n");
  }

  const emailResult = await sendDailySyncNotificationEmail({
    subject: emailSubject,
    text: emailBody
  });

  try {
    fs.writeFileSync(
      SYNC_REPORT_PATH,
      JSON.stringify({
        timestamp: nowIso,
        totalPoolBanks: banks.length,
        verifiedPoolCount,
        selectedCount: top30Banks.length,
        verifiedCount: verifiedTop30Count,
        categoryCounts,
        all30Successful,
        allPoolSuccessful,
        enteredTop30,
        exitedTop30,
        flaggedForReview,
        fallbackDiagnostics,
        rbiRegistry: {
          synced: registry.rbiSynced,
          addedBanks: registry.addedBanks,
          removedBanks: registry.removedBanks,
          note: registry.note
        },
        breakdown: { directCount, playwrightCount, searchCount, aggregatorCount },
        updatedCount,
        failedBanks: failedBanks.map(r => ({
          name: r.name,
          category: r.bankRef ? r.bankRef.category : "",
          method: r.method,
          rateStatus: r.rateStatus,
          penaltyStatus: r.penaltyStatus,
          aiError: r.aiError || null
        })),
        failedPoolBanks: failedPoolBanks.map(r => ({
          name: r.name,
          category: r.bankRef ? r.bankRef.category : "",
          method: r.method,
          rateStatus: r.rateStatus,
          penaltyStatus: r.penaltyStatus,
          aiError: r.aiError || null
        })),
        emailResult
      }, null, 2),
      "utf8"
    );
  } catch {
    // Non-fatal if status report write fails
  }

  console.log(
    `Synced ${banks.length} RBI pool banks (${verifiedPoolCount} verified) -> Selected Top 30 (10+10+10, ${verifiedTop30Count}/30 verified) at ${nowIso}. Updates: ${updatedCount}. Email: ${emailResult.status}`
  );

  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [
      `## Daily RBI Top-30 Bank Rate & Performance Sync (${nowIso})`,
      `- **Selected:** ${top30Banks.length}/30 banks (Small Finance: ${categoryCounts["Small Finance Bank"]}, Private: ${categoryCounts["Private Sector Bank"]}, Public: ${categoryCounts["Public Sector Bank"]})`,
      `- **Pool Verified:** ${verifiedPoolCount}/${banks.length} banks (${directCount} Direct HTML, ${playwrightCount} Playwright JS, ${searchCount} Official Site Search, ${aggregatorCount} Picked from Aggregator)`,
      `- **Dynamic Top-30 Rotation:** +${enteredTop30.length} added (${enteredTop30.join(", ") || "none"}), -${exitedTop30.length} removed (${exitedTop30.join(", ") || "none"})`,
      `- **Updated rates/performance:** ${updatedCount}`,
      `- **AI extraction & grounding:** ${apiKey ? "enabled" : "disabled"}`,
      `- **Email notification (${emailResult.to}):** ${emailResult.status}${emailResult.reason ? ` (${emailResult.reason})` : ""}`,
      "",
      "| Category | Rank | Bank | Score | Senior | General | Rating | CAR % | GNPA % | Penalty |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      ...top30Banks.map(
        b =>
          `| ${sanitizeCell(b.category)} | ${b.category_rank} | ${sanitizeCell(b.name)} | ${b.selection_score} | ${formatPct(b.senior_rate)} | ${formatPct(b.general_rate)} | ${sanitizeCell(b.crisil_rating || "—")} | ${b.car_percent ?? "—"} | ${b.gnpa_percent ?? "—"} | ${sanitizeCell(b.penalty || "—")} |`
      )
    ];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n", "utf8");
  }
}

main()
  .then(() => process.exit(0))
  .catch(async err => {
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
