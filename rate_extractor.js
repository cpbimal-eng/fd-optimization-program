const fs = require("fs");
const path = require("path");
const {
  normalizeRateDecimal,
  extractTenureSlabsFromHtmlOrText,
  mergeSlabList,
  hasCompleteTenureCoverage,
  selectApplicableSlabForTenure,
  resolvePrematureRateDetails
} = require("./tenure_slab_utils");

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const DEFAULT_FETCH_TIMEOUT_MS = 9000;

const BANK_ALIASES = {
  "ujjivan small finance bank": ["ujjivan", "ujjivan sfb", "ujjivan small finance"],
  "equitas small finance bank": ["equitas", "equitas sfb", "equitas small finance"],
  "jana small finance bank": ["jana", "jana sfb", "jana small finance"],
  "suryoday small finance bank": ["suryoday", "suryoday sfb", "suryoday small finance"],
  "utkarsh small finance bank": ["utkarsh", "utkarsh sfb", "utkarsh small finance"],
  "unity small finance bank": ["unity bank", "unity sfb", "unity small finance"],
  "esaf small finance bank": ["esaf", "esaf sfb", "esaf small finance"],
  "shivalik small finance bank": ["shivalik", "shivalik sfb", "shivalik small finance"],
  "au small finance bank": ["au bank", "au sfb", "au small finance"],
  "capital small finance bank": ["capital sfb", "capital small finance"],
  "north east small finance bank": ["slice", "slice small finance", "slice sfb", "nesfb", "north east sfb"],
  "jammu & kashmir bank": ["j k", "jk", "jammu and kashmir", "j&k bank"],
  "idfc first bank": ["idfc", "idfc first"],
  "tamilnad mercantile bank": ["tmb", "tamilnad mercantile"],
  "karur vysya bank": ["kvb", "karur vysya"],
  "state bank of india": ["sbi"],
  "punjab national bank": ["pnb"],
  "bank of baroda": ["bob"],
  "bank of india": ["boi"],
  "central bank of india": ["central bank", "cbi"],
  "union bank of india": ["union bank"],
  "indian overseas bank": ["iob"],
  "city union bank": ["city union", "cub"],
  "dhanlaxmi bank": ["dhanlaxmi"]
};

const SHORT_SLUG_OVERRIDES = {
  "state bank of india": "sbi",
  "hdfc bank": "hdfc",
  "icici bank": "icici",
  "punjab national bank": "pnb",
  "bank of baroda": "bob",
  "bank of india": "boi",
  "union bank of india": "union-bank",
  "central bank of india": "central-bank-of-india",
  "indian overseas bank": "iob",
  "idbi bank": "idbi",
  "jammu & kashmir bank": "jammu-kashmir-bank",
  "kotak mahindra bank": "kotak-mahindra-bank"
};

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
  return /\b([3-9](?:\.\d{1,2})?|10(?:\.\d{1,2})?)\s*%/.test(String(text || ""));
}

function isUsableRateText(text) {
  return (
    typeof text === "string" &&
    text.length >= 300 &&
    !isChallengeOrErrorPage(text) &&
    hasRateSignal(text)
  );
}

function extractRelevantFdText(rawText, maxLen = 40000, focusRegex = null) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const pattern = focusRegex || /fixed deposit|term deposit|domestic term|retail.*deposit|interest rate.*p\.a\.|senior citizen/i;
  const match = clean.match(pattern);
  if (!match || typeof match.index !== "number") {
    return clean.slice(0, maxLen);
  }
  const start = Math.max(0, match.index - 2500);
  return clean.slice(start, start + maxLen);
}

function getCandidateBankUrls(primaryUrl) {
  if (!primaryUrl) return [];
  const urls = [primaryUrl];
  try {
    const parsed = new URL(primaryUrl);
    if (!parsed.hostname.endsWith(".bank.in")) {
      const bankInHost = parsed.hostname.replace(/\.(co\.in|com|in|bank)$/i, ".bank.in");
      if (bankInHost !== parsed.hostname) {
        const alt = new URL(primaryUrl);
        alt.hostname = bankInHost;
        urls.push(alt.toString());
      }
    }
  } catch {
    // Ignore malformed URL
  }
  return [...new Set(urls)];
}

function getPerBankAggregatorUrls(bankName) {
  const clean = String(bankName || "").trim().toLowerCase();
  if (!clean) return [];
  const defaultSlug = clean.replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const shortSlug = SHORT_SLUG_OVERRIDES[clean] || defaultSlug;
  const slugs = [...new Set([shortSlug, defaultSlug].filter(Boolean))];
  const urls = [];
  for (const s of slugs) {
    urls.push(`https://www.paisabazaar.com/fixed-deposit/${s}-fd-rates/`);
    urls.push(`https://www.bankbazaar.com/fixed-deposit/${s}-fixed-deposit-rate.html`);
  }
  return urls;
}

async function fetchHtmlAndText(url, options = {}) {
  if (!url) return { ok: false, status: 0, text: "", rawHtml: "" };
  const timeoutMs = options.timeoutMs || DEFAULT_FETCH_TIMEOUT_MS;
  const maxLen = options.maxLen !== undefined ? options.maxLen : 40000;
  const focusRegex = options.focusRegex || null;
  const includeScriptData = Boolean(options.includeScriptData);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent": BROWSER_UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en;q=0.9",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Upgrade-Insecure-Requests": "1"
      }
    });
    if (!res.ok) return { ok: false, status: res.status, text: "", rawHtml: "" };
    const html = await res.text();
    let combined = stripHtml(html);
    if (includeScriptData) {
      const jsonChunks = [];
      const scriptRe = /<script[^>]*>([\s\S]*?)<\/script>/gi;
      let sm;
      while ((sm = scriptRe.exec(html)) !== null) {
        if (/fixed deposit|senior citizen|interest rate/i.test(sm[1])) {
          jsonChunks.push(sm[1].replace(/\s+/g, " "));
        }
      }
      if (jsonChunks.length > 0) {
        combined = `${combined}\n${jsonChunks.join("\n")}`;
      }
    }
    const text = maxLen ? extractRelevantFdText(combined, maxLen, focusRegex) : combined;
    return {
      ok: true,
      status: res.status,
      finalUrl: res.url || url,
      text,
      rawHtml: html
    };
  } catch (err) {
    return { ok: false, status: 0, text: "", rawHtml: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function loadSyncedBankCatalog(appRoot = __dirname) {
  const catalog = [];
  const seen = new Set();
  const poolPath = path.join(appRoot, "banks_pool.json");
  const dataPath = path.join(appRoot, "banks_data.js");

  if (fs.existsSync(poolPath)) {
    try {
      const pool = JSON.parse(fs.readFileSync(poolPath, "utf8"));
      if (Array.isArray(pool)) {
        for (const b of pool) {
          if (b && b.name && !seen.has(b.name.toLowerCase())) {
            seen.add(b.name.toLowerCase());
            catalog.push(b);
          }
        }
      }
    } catch {
      // Ignore malformed pool json
    }
  }

  if (fs.existsSync(dataPath)) {
    try {
      delete require.cache[require.resolve(dataPath)];
      const mod = require(dataPath);
      const list = Array.isArray(mod) ? mod : (Array.isArray(mod.RBI_BANKS) ? mod.RBI_BANKS : []);
      const allList = Array.isArray(mod && mod.RBI_ALL_BANKS) ? mod.RBI_ALL_BANKS : [];
      for (const b of [...list, ...allList]) {
        if (b && b.name && !seen.has(b.name.toLowerCase())) {
          seen.add(b.name.toLowerCase());
          catalog.push(b);
        }
      }
    } catch {
      // Ignore load errors
    }
  }
  return catalog;
}

function findCatalogBankRecord(bankName, catalog) {
  if (!bankName || !Array.isArray(catalog)) return null;
  const clean = String(bankName).trim().toLowerCase().replace(/\s+/g, " ");
  const exact = catalog.find(b => b.name && b.name.toLowerCase() === clean);
  if (exact) return exact;

  for (const [canon, aliases] of Object.entries(BANK_ALIASES)) {
    if (canon === clean || aliases.includes(clean)) {
      const hit = catalog.find(b => b.name && b.name.toLowerCase() === canon);
      if (hit) return hit;
    }
  }

  return catalog.find(b => {
    const bn = (b.name || "").toLowerCase();
    const core = bn.replace(/\s+(small finance )?bank$/i, "");
    return bn.includes(clean) || (core.length >= 4 && clean.includes(core));
  }) || null;
}

const LIVE_BANK_SLAB_CACHE = new Map();

async function extractLiveSlabsForSingleBank(bankName, bankObj, options = {}) {
  const cacheKey = `${options.dateKey || ""}|${String(bankName || "").toLowerCase()}`;
  const cached = LIVE_BANK_SLAB_CACHE.get(cacheKey);
  if (cached && (Date.now() - cached.ts) < 6 * 3600 * 1000) {
    return cached;
  }

  const timeoutMs = options.timeoutMs || 6500;
  let slabs = [];
  let source = "";
  let sourceUrl = "";

  // Tier 1: Direct bank website(s)
  if (bankObj && bankObj.rate_url) {
    for (const url of getCandidateBankUrls(bankObj.rate_url)) {
      const page = await fetchHtmlAndText(url, { timeoutMs, includeScriptData: true });
      if (page.ok && !isChallengeOrErrorPage(page.text)) {
        const parsed = extractTenureSlabsFromHtmlOrText(page.rawHtml || page.text, bankObj);
        if (parsed.length > 0) {
          slabs = mergeSlabList([...slabs, ...parsed]);
          source = "Live Bank Website";
          sourceUrl = page.finalUrl || url;
          if (hasCompleteTenureCoverage(slabs)) break;
        }
      }
    }
  }

  // Tier 2: Per-bank live FD aggregator pages (PaisaBazaar & BankBazaar) if missing or incomplete short-tenure coverage
  if (!hasCompleteTenureCoverage(slabs)) {
    const aggUrls = getPerBankAggregatorUrls((bankObj && bankObj.name) || bankName);
    for (const url of aggUrls) {
      const page = await fetchHtmlAndText(url, { timeoutMs, includeScriptData: true });
      if (page.ok && !isChallengeOrErrorPage(page.text)) {
        const parsed = extractTenureSlabsFromHtmlOrText(page.rawHtml || page.text, bankObj);
        if (parsed.length > 0) {
          slabs = mergeSlabList([...slabs, ...parsed]);
          if (!source) source = url.includes("paisabazaar") ? "Live PaisaBazaar Slab" : "Live BankBazaar Slab";
          if (!sourceUrl) sourceUrl = page.finalUrl || url;
          if (hasCompleteTenureCoverage(slabs)) break;
        }
      }
    }
  }

  // Tier 3: Gemini Google Search grounding fallback if API key is configured on server
  const apiKey = options.apiKey || process.env.GEMINI_API_KEY || "";
  if (!hasCompleteTenureCoverage(slabs) && apiKey) {
    try {
      const targetName = (bankObj && bankObj.name) || bankName;
      const geminiSlabs = await fetchTenureSlabsWithGemini(targetName, bankObj, apiKey);
      if (geminiSlabs.length > 0) {
        slabs = mergeSlabList([...slabs, ...geminiSlabs]);
        if (!source) source = "Live Gemini Search";
        if (!sourceUrl) sourceUrl = (bankObj && bankObj.rate_url) || "";
      }
    } catch {
      // Graceful fallback to stored daily slab / curve
    }
  }

  const record = {
    ts: Date.now(),
    slabs,
    source,
    sourceUrl
  };
  LIVE_BANK_SLAB_CACHE.set(cacheKey, record);
  return record;
}

let apiGeminiQuotaExhausted = false;
let apiGeminiConsecutive429 = 0;

async function fetchTenureSlabsWithGemini(bankName, bankObj, apiKey) {
  if (!apiKey || apiGeminiQuotaExhausted) return [];
  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
  const prompt = [
    `Use Google Search to get the full retail Domestic Callable Fixed Deposit (< Rs 3 Crore) tenure-wise interest rate slab table for "${bankName}" as of today.`,
    `Return ONLY a raw JSON object with key "tenure_slabs" containing an array of objects sorted ascending by min_days:`,
    `{ "min_days": number, "max_days": number, "label": string, "general_rate": decimal (e.g. 0.065), "senior_rate": decimal (e.g. 0.07) }`
  ].join("\n");

  for (const model of models) {
    if (apiGeminiQuotaExhausted) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8500);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        signal: ctrl.signal,
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: { temperature: 0 }
        })
      });
      if (res.status === 429) {
        apiGeminiConsecutive429++;
        const errTxt = await res.text().catch(() => "");
        if (/quota|exhausted|limit:\s*0|per_day/i.test(errTxt) || apiGeminiConsecutive429 >= 4) {
          apiGeminiQuotaExhausted = true;
          break;
        }
        continue;
      }
      if (!res.ok) continue;
      apiGeminiConsecutive429 = 0;
      const data = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("\n").trim();
      const cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
      const objMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!objMatch) continue;
      const parsed = JSON.parse(objMatch[0]);
      const rawList = Array.isArray(parsed && parsed.tenure_slabs) ? parsed.tenure_slabs : [];
      const mapped = rawList.map(s => ({
        minDays: Number(s.min_days ?? s.minDays),
        maxDays: Number(s.max_days ?? s.maxDays),
        label: String(s.label || ""),
        generalRate: normalizeRateDecimal(s.general_rate ?? s.generalRate),
        seniorRate: normalizeRateDecimal(s.senior_rate ?? s.seniorRate)
      }));
      const spread = (bankObj && typeof bankObj.senior_rate === "number" && typeof bankObj.general_rate === "number")
        ? Math.max(0.0025, bankObj.senior_rate - bankObj.general_rate)
        : 0.005;
      const merged = mergeSlabList(mapped, spread);
      if (merged.length >= 3) return merged;
    } catch {
      // Try next fallback model or gracefully fall through to daily verified baseline
    } finally {
      clearTimeout(timer);
    }
  }
  return [];
}

async function extractPrematureRatesForPortfolioBanks(queries, options = {}) {
  const list = Array.isArray(queries) ? queries : [];
  if (list.length === 0) return {};

  const appRoot = options.appRoot || __dirname;
  const catalog = loadSyncedBankCatalog(appRoot);
  const fdType = options.fdType || "senior citizen FD";
  const dateKey = options.execDate || new Date().toISOString().slice(0, 10);

  // Deduplicate unique bank lookups while resolving each requested (bank, elapsedDays) pair
  const uniqueBankNames = [...new Set(
    list.map(q => String(q.bankName || q.companyName || "").trim()).filter(Boolean)
  )];

  const liveByBankLower = new Map();
  await Promise.all(
    uniqueBankNames.map(async bName => {
      const bankObj = findCatalogBankRecord(bName, catalog);
      const live = await extractLiveSlabsForSingleBank(bName, bankObj, {
        dateKey,
        timeoutMs: options.timeoutMs || 6500,
        apiKey: options.apiKey
      });
      liveByBankLower.set(bName.toLowerCase(), { bankObj, live });
    })
  );

  const output = {};
  for (const q of list) {
    const bankName = String(q.bankName || q.companyName || "").trim();
    const elapsedDays = Math.max(1, Math.round(Number(q.elapsedDays) || 1));
    const contractedRate = typeof q.contractedRate === "number" ? q.contractedRate : 0;
    const key = q.key || `${bankName.toLowerCase()}::${elapsedDays}`;
    const entry = liveByBankLower.get(bankName.toLowerCase()) || { bankObj: null, live: { slabs: [] } };
    const { bankObj, live } = entry;

    let liveResult = null;
    if (live && Array.isArray(live.slabs) && live.slabs.length > 0) {
      const matched = selectApplicableSlabForTenure(live.slabs, elapsedDays, fdType, bankObj);
      if (matched) {
        liveResult = {
          cardRateForElapsed: matched.cardRate,
          slabLabel: matched.slabLabel,
          source: live.source,
          sourceUrl: live.sourceUrl
        };
      }
    }

    const resolved = resolvePrematureRateDetails({
      bankObj,
      elapsedDays,
      fdType,
      contractedRate,
      liveResult
    });

    output[key] = {
      ...resolved,
      slabs: (live && live.slabs && live.slabs.length > 0)
        ? live.slabs
        : ((bankObj && bankObj.tenure_slabs) || []),
      fetchedAt: new Date().toISOString()
    };
  }

  return output;
}

module.exports = {
  BROWSER_UA,
  BANK_ALIASES,
  stripHtml,
  isChallengeOrErrorPage,
  hasRateSignal,
  isUsableRateText,
  extractRelevantFdText,
  getCandidateBankUrls,
  getPerBankAggregatorUrls,
  fetchHtmlAndText,
  loadSyncedBankCatalog,
  findCatalogBankRecord,
  extractLiveSlabsForSingleBank,
  extractPrematureRatesForPortfolioBanks
};
