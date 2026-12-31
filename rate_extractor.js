const fs = require("fs");
const path = require("path");
const {
  stripHtmlComments,
  stripHtmlTagsSafe,
  normalizeRateDecimal,
  isSlabListPlausible,
  extractSlabsFromHtmlTables,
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

const OFFICIAL_BANK_URL_ALIASES = {
  "au small finance bank": [
    "https://www.au.bank.in/interest-rates",
    "https://www.au.bank.in/interest-rates/fixed-deposit-interest-rates"
  ],
  "ujjivan small finance bank": [
    "https://www.ujjivansfb.bank.in/interest-rates"
  ],
  "axis bank": [
    "https://www.axis.bank.in/",
    "https://www.axis.bank.in/retail/fixed-deposit-rates"
  ],
  "dcb bank": [
    "https://www.dcb.bank.in/rates/fixed-deposit-interest-rate"
  ],
  "rbl bank": [
    "https://www.rbl.bank.in/interest-rates",
    "https://www.rblbank.com/interest-rates/fixed-deposit-rates"
  ],
  "yes bank": [
    "https://www.yes.bank.in/personal-banking/fixed-deposit/fd-interest-rates",
    "https://www.yes.bank.in/"
  ],
  "tamilnad mercantile bank": [
    "https://www.tmb.bank.in/personal/deposits/tmb-basic-fixed-deposit-account"
  ],
  "karur vysya bank": [
    "https://www.kvb.bank.in/interest-rates/"
  ],
  "state bank of india": [
    "https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits",
    "https://sbi.bank.in/web/interest-rates/interest-rates/deposit-rates"
  ],
  "punjab national bank": [
    "https://pnb.bank.in/Interest-Rates-Deposit.html"
  ],
  "central bank of india": [
    "https://centralbank.bank.in/en/time-deposits"
  ],
  "indian overseas bank": [
    "https://www.iob.bank.in/en/domestic-rates",
    "https://www.iob.bank.in/en/term-deposits"
  ],
  "canara bank": [
    "https://www.canarabank.bank.in/term-deposits-rate-of-interest-p.a.",
    "https://www.canarabank.bank.in/pages/deposit-interest-rates",
    "https://www.canarabank.bank.in/pages/interest-rates"
  ],
  "bank of baroda": [
    "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores",
    "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates",
    "https://www.bankofbaroda.in/interest-rate-and-service-charges/deposits-interest-rates"
  ],
  "bank of india": [
    "https://www.bankofindia.bank.in/",
    "https://www.bankofindia.co.in/deposit-interest-rates"
  ],
  "uco bank": [
    "https://www.uco.bank.in/",
    "https://www.ucobank.com/english/interest-rate-deposit.aspx"
  ],
  "punjab & sind bank": [
    "https://punjabandsind.bank.in/",
    "https://punjabandsindbank.co.in/content/interestrates"
  ],
  "bank of maharashtra": [
    "https://bankofmaharashtra.bank.in/",
    "https://bankofmaharashtra.in/deposit-interest-rates"
  ],
  "idbi bank": [
    "https://www.idbi.bank.in/",
    "https://www.idbibank.in/interest-rates.asp"
  ],
  "equitas small finance bank": [
    "https://equitas.bank.in/personal-banking/save/fixed-deposits/fixed-deposit/",
    "https://equitas.bank.in/personal-banking/save/fixed-deposits/",
    "https://equitas.bank.in/",
    "https://www.equitasbank.com/fixed-deposit-interest-rates"
  ],
  "jana small finance bank": [
    "https://www.jana.bank.in/deposits/regular-fixed-deposit"
  ],
  "suryoday small finance bank": [
    "https://suryoday.bank.in/rate-of-interest/",
    "https://suryoday.bank.in/deposits/fixed-deposits"
  ],
  "esaf small finance bank": [
    "https://www.esaf.bank.in/"
  ],
  "shivalik small finance bank": [
    "https://shivalik.bank.in/interest-rate",
    "https://shivalik.bank.in/service/deposits/fixed-deposits",
    "https://shivalik.bank.in/"
  ],
  "capital small finance bank": [
    "https://www.capital.bank.in/interest-rates/callable-domestic-term-deposit",
    "https://www.capital.bank.in/interest-rates"
  ],
  "karnataka bank": [
    "https://karnatakabank.com/personal/term-deposits/fixed-deposit"
  ],
  "dhanlaxmi bank": [
    "https://www.dhan.bank.in/interest-rates/",
    "https://www.dhanbank.com/interest-rates/"
  ],
  "jammu & kashmir bank": [
    "https://jkb.bank.in/interest-rates",
    "https://www.jkbank.com/deposits/fixed-deposits-scheme"
  ],
  "nainital bank": [
    "https://www.nainitalbank.bank.in/en/pages/interest-rate",
    "https://www.nainitalbank.bank.in/en/fixed-deposits"
  ],
  "unity small finance bank": [
    "https://unity.bank.in/personal-banking/deposits/fixed-deposit",
    "https://unity.bank.in/interest-rate.html",
    "https://unity.bank.in/"
  ]
};

// Last-resort aggregator URLs: always check Stable Money FIRST, then RateScan (ratescan.in) SECOND. Never PaisaBazaar or ET Money.
const AGGREGATOR_BANK_URLS = {
  "suryoday small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit/suryoday-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/suryoday/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "esaf small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/esaf-small-finance-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/esaf/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "yes bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/yes-bank-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/yes/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "karur vysya bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/karur-vysya-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/kvb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "csb bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/csb-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/csb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "bank of india": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/bank-of-india-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/boi/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "indian overseas bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/indian-overseas-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/iob/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "au small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/au-small-finance-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/au/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "dcb bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/dcb-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/dcb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "state bank of india": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/sbi-fixed-deposit-interest-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/sbi/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "shivalik small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit/shivalik-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/shivalik/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "capital small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/capital-small-finance-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/capitalsfb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "ujjivan small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit/ujjivan-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/ujjivan/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "equitas small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/equitas-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/equitas/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "unity small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit/unity-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/unity/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "canara bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/canara-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/canara/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "bank of baroda": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/bank-of-baroda-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/bob/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "punjab national bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/pnb-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/pnb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "union bank of india": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/union-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/union/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "indian bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/indian-bank-fd-interest-rate", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/indian/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "central bank of india": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/central-bank-of-india-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/central/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "punjab & sind bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/punjab-and-sindh-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/psb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "hdfc bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/hdfc-bank-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/hdfc/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "icici bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/icici-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/icici/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "axis bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/axis-bank-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/axis/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "kotak mahindra bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/kotak-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/kotak/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "idfc first bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/idfc-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/idfcfirst/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "indusind bank": [
    { url: "https://stablemoney.in/fixed-deposit/indusind-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/indusind/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "rbl bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/rbl-fixed-deposit-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/rbl/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "idbi bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/idbi-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/idbi/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "bank of maharashtra": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/bank-of-maharashtra-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/maha/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "jammu & kashmir bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/jammu-kashmir-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/jk/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "jana small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/jana-small-finance-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/jana/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "utkarsh small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit/utkarsh-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/utkarsh/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "north east small finance bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/north-east-small-finance-bank-fd-rates", provider: "Stable Money" },
    { url: "https://stablemoney.in/fixed-deposit/slice-small-finance-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/slice/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "bandhan bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/bandhan-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/bandhan/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "federal bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/federal-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/federal/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "city union bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/city-union-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/cityunion/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "dhanlaxmi bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/dhanlaxmi-bank-senior-citizen-fd-rate", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/dhanlaxmi/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "tamilnad mercantile bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/tamilnad-mercantile-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/tmb/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "karnataka bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/karnataka-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/karnataka/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "uco bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/uco-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/uco/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "south indian bank": [
    { url: "https://stablemoney.in/fixed-deposit/south-indian-bank", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/southindian/fixed-deposit-interest-rates/", provider: "RateScan" }
  ],
  "nainital bank": [
    { url: "https://stablemoney.in/fixed-deposit-interest-rates/nainital-bank-fd-rates", provider: "Stable Money" },
    { url: "https://ratescan.in/bank/nainital/fixed-deposit-interest-rates/", provider: "RateScan" }
  ]
};

function getAggregatorBankUrls(bankName = "") {
  const key = String(bankName || "").trim().toLowerCase();
  if (Array.isArray(AGGREGATOR_BANK_URLS[key])) {
    return AGGREGATOR_BANK_URLS[key];
  }
  for (const [canon, aliases] of Object.entries(BANK_ALIASES)) {
    if (canon === key || aliases.includes(key)) {
      if (Array.isArray(AGGREGATOR_BANK_URLS[canon])) {
        return AGGREGATOR_BANK_URLS[canon];
      }
    }
  }
  return [];
}

function stripHtml(html) {
  return stripHtmlTagsSafe(
    stripHtmlComments(html)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<\/tr>/gi, "\n")
      .replace(/<\/(?:td|th|li|p|div|h[1-6])>/gi, " | ")
  )
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

function isBadRedirectUrl(url) {
  return /\/(?:sitemap|page[-_ ]?not[-_ ]?found|404|not[-_ ]?found|error)(?:[.?#/]|$)/i.test(String(url || ""));
}

function isChallengeOrErrorPage(text, finalUrl = "") {
  if (isBadRedirectUrl(finalUrl)) return true;
  const full = String(text || "");
  const head = full.slice(0, 2000);
  if (/perfdrive|radware|botmanager|verify you are human|just a moment|checking your browser/i.test(head)) {
    return true;
  }
  if (/page not found|404 not found|sorry, the page you.*looking for/i.test(head)) {
    return true;
  }
  const hasFdKeyword = /fixed deposit|term deposit|interest rate|senior citizen|deposit scheme/i.test(full);
  if (full.length < 2500 && !hasFdKeyword) {
    return /access denied|request blocked|403 forbidden|enable javascript/i.test(head);
  }
  return false;
}

function hasRateSignal(text) {
  return /\b([3-9](?:\.\d{1,2})?|10(?:\.\d{1,2})?)\s*%/.test(String(text || ""));
}

function isUsableRateText(text, rawHtml = "", finalUrl = "") {
  if (isBadRedirectUrl(finalUrl)) return false;
  if (rawHtml && extractTenureSlabsFromHtmlOrText(rawHtml).length >= 3) {
    return true;
  }
  return (
    typeof text === "string" &&
    text.length >= 250 &&
    !isChallengeOrErrorPage(text, finalUrl) &&
    hasRateSignal(text)
  );
}

function extractRelevantFdText(rawText, maxLen = 40000, focusRegex = null) {
  const clean = String(rawText || "").replace(/[ \t]+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  if (focusRegex) {
    const match = clean.match(focusRegex);
    if (match && typeof match.index === "number") {
      const start = Math.max(0, match.index - 2500);
      return clean.slice(start, start + maxLen);
    }
  }
  // Pick the densest window of FD tenure/interest-rate percentages so nav menus never crowd out rate tables
  const pctRe = /\b(?:[3-9]\.\d{1,2}|10(?:\.\d{1,2})?)\s*%/g;
  const pctPositions = [];
  let pm;
  while ((pm = pctRe.exec(clean)) !== null) {
    pctPositions.push(pm.index);
  }
  if (pctPositions.length === 0) {
    return clean.slice(0, maxLen);
  }
  let bestStart = Math.max(0, pctPositions[0] - 3000);
  let bestScore = -1;
  const halfStep = Math.floor(maxLen / 2);
  for (let idx = 0; idx < pctPositions.length; idx += Math.max(1, Math.floor(pctPositions.length / 25))) {
    const winStart = Math.max(0, Math.min(clean.length - maxLen, pctPositions[idx] - 4000));
    const winEnd = winStart + maxLen;
    let score = 0;
    for (const pos of pctPositions) {
      if (pos >= winStart && pos <= winEnd) score += 1;
    }
    const slice = clean.slice(winStart, Math.min(winEnd, winStart + halfStep));
    if (/fixed deposit|term deposit|domestic.*deposit|senior citizen|tenure/i.test(slice)) {
      score += 10;
    }
    if (score > bestScore) {
      bestScore = score;
      bestStart = winStart;
    }
  }
  return clean.slice(bestStart, bestStart + maxLen);
}

function getCandidateBankUrls(primaryUrl, bankName = "") {
  const urls = [];
  const aliasKey = String(bankName || "").trim().toLowerCase();
  if (aliasKey && Array.isArray(OFFICIAL_BANK_URL_ALIASES[aliasKey])) {
    urls.push(...OFFICIAL_BANK_URL_ALIASES[aliasKey]);
  }
  if (primaryUrl && !isPoisonedRateUrl(primaryUrl)) urls.push(primaryUrl);
  try {
    if (primaryUrl && !isPoisonedRateUrl(primaryUrl)) {
      const parsed = new URL(primaryUrl);
      if (!parsed.hostname.endsWith(".bank.in")) {
        const bankInHost = parsed.hostname.replace(/\.(co\.in|com|in|bank)$/i, ".bank.in");
        if (bankInHost !== parsed.hostname) {
          const alt = new URL(primaryUrl);
          alt.hostname = bankInHost;
          urls.push(alt.toString());
        }
      }
    }
  } catch {
    // Ignore malformed URL
  }
  return [...new Set(urls.filter(u => !isPoisonedRateUrl(u)))];
}

const AGGREGATOR_HOST_RE = /(?:^|\.)(?:paisabazaar|bankbazaar|stablemoney|groww|etmoney|ratescan|bankrate|policybazaar|cleartax|wishfin|mybank|bankersadda|goodreturns|livemint|economictimes|ndtv|moneycontrol|financialexpress|hdfclife|bajajfinserv|jupiter|indmoney)\./i;

function isPoisonedRateUrl(url) {
  return /\/(?:interest-rate-range-on-loans|home-?loan|car-?loan|personal-?loan|education-?loan|loans?|advances|lending|mclr|credit-?card|forex|sitemap|page[-_ ]?not[-_ ]?found|404|not[-_ ]?found|error)(?:[/?#._-]|$)/i.test(String(url || ""));
}

function isOfficialNonAggregatorUrl(url) {
  try {
    const parsed = new URL(String(url || "").trim());
    if (!/^https?:$/i.test(parsed.protocol)) return false;
    if (AGGREGATOR_HOST_RE.test(parsed.hostname)) return false;
    if (isBadRedirectUrl(parsed.toString()) || isPoisonedRateUrl(parsed.toString())) return false;
    return true;
  } catch {
    return false;
  }
}

function scoreFdDiscoveryCandidate(hrefRaw, anchorText = "") {
  const combo = `${hrefRaw} ${anchorText}`.toLowerCase();
  if (/loan|advances|lending|mclr|borrow|mortgage|credit[- ]card|debit[- ]card|interest-rate-range|\/business\/|\/sme\/|corporate-liquid|home[- ]loan|car[- ]loan|personal[- ]loan|education[- ]loan|-ent(?:\/|$)|reinvestment-plan|recurring-deposit|rd-calculator|green[- ]rupee|green[- ]deposit/i.test(combo)) return 0;
  let score = 0;
  if (/term-deposits-rate-of-interest|deposit-interest-rates|callable-domestic-term-deposit|domestic-rates|rate-of-interest|fixed-deposit-interest-rates|fd-interest-rates/i.test(combo)) score += 16;
  else if (/fixed[- ]deposit.*(?:interest|rate)|interest[- ]rate.*fixed|fd[- ]interest|term[- ]deposit.*rate|domestic.*deposit.*rate/i.test(combo)) score += 12;
  else if (/interest[- ]rates?|deposit[- ]rates?|time[- ]deposit|term[- ]deposit|fixed[- ]deposit/i.test(combo)) score += 5;
  if (/nre|fcnr|bulk|recurring|rd-|locker|apply|calculator|faq|blog|news|press|notice|tenders|careers/i.test(combo)) score -= 6;
  return score;
}

function extractCandidateFdLinksFromHtml(rawHtml, baseUrl, origin) {
  const scored = [];
  const html = stripHtmlComments(rawHtml);
  if (!html) return scored;
  const linkRe = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = linkRe.exec(html)) !== null) {
    const hrefRaw = String(m[1] || "").trim();
    if (!hrefRaw || /^(?:javascript:|mailto:|tel:)/i.test(hrefRaw) || /\.(?:css|js|png|jpg|jpeg|svg|woff|woff2|pdf)$/i.test(hrefRaw)) continue;
    const anchorText = stripHtmlTagsSafe(m[2]).replace(/\s+/g, " ").trim();
    const score = scoreFdDiscoveryCandidate(hrefRaw, anchorText);
    if (score <= 0) continue;
    try {
      const resolved = new URL(hrefRaw, baseUrl || origin).toString();
      const rHost = new URL(resolved).hostname.replace(/^www\./i, "");
      const oHost = new URL(origin).hostname.replace(/^www\./i, "");
      if (rHost === oHost && !isBadRedirectUrl(resolved) && !isPoisonedRateUrl(resolved)) {
        scored.push({ url: resolved, score });
      }
    } catch {
      // Ignore malformed relative href
    }
  }
  return scored;
}

function extractCandidateFdPdfLinksFromHtml(rawHtml, baseUrl, origin) {
  const scored = [];
  const html = stripHtmlComments(rawHtml);
  if (!html) return [];
  const linkRe = /<a[^>]+href=["']([^"'#]+\.pdf(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = linkRe.exec(html)) !== null) {
    const hrefRaw = String(m[1] || "").trim();
    const anchorText = stripHtmlTagsSafe(m[2]).replace(/\s+/g, " ").trim();
    const combo = `${hrefRaw} ${anchorText}`.toLowerCase();
    if (/loan|forex|policy|remittance|csr|esop|gold|touch[- ]?point|award|annual|financial|pillar|basel|complaint|citizen/i.test(combo)) continue;
    let score = 0;
    if (/fixed[- ]?deposit|term[- ]?deposit|domestic.*deposit|retail.*deposit|withdrawable.*fixed/i.test(combo)) score += 14;
    if (/interest[- ]?rate|rate[- ]?of[- ]?interest|\bfd[- ]?rate|\broi\b/i.test(combo)) score += 10;
    if (/non[- ]?withdrawable|non[- ]?callable|bulk|fcnr|rfc|financial[- ]institutes|non[- ]?financial/i.test(combo)) score -= 12;
    if (score <= 8) continue;
    try {
      const resolved = new URL(hrefRaw, baseUrl || origin).toString();
      if (isOfficialNonAggregatorUrl(resolved)) {
        scored.push({ url: resolved, score });
      }
    } catch {}
  }
  const best = new Map();
  for (const x of scored) {
    if (!best.has(x.url) || x.score > best.get(x.url)) best.set(x.url, x.score);
  }
  return [...best.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]).slice(0, 5);
}

function diagnosePageState(page, parsedSlabs = [], bankObj = null, storedUrl = "") {
  const category = (bankObj && bankObj.category) || "";
  const rawHtml = stripHtmlComments((page && page.rawHtml) || "");
  const text = String((page && page.text) || "");
  const finalUrl = String((page && page.finalUrl) || "");
  const status = (page && page.status) || 0;
  const tableCount = (rawHtml.match(/<table[\s>]/gi) || []).length;
  const pctCount = (text.match(/\b[3-9]\.\d{1,2}\s*%/g) || []).length;
  let pdfUrls = [];
  if (rawHtml && finalUrl) {
    try {
      pdfUrls = extractCandidateFdPdfLinksFromHtml(rawHtml, finalUrl, new URL(finalUrl).origin);
    } catch {}
  }
  const slabCount = Array.isArray(parsedSlabs) ? parsedSlabs.length : 0;
  const complete = hasCompleteTenureCoverage(parsedSlabs || []);
  const plaus = slabCount >= 3 ? isSlabListPlausible(parsedSlabs, category) : { ok: false, reason: "too_few_slabs" };
  let reason = "complete";
  if (complete && plaus.ok) {
    reason = "complete";
  } else if (storedUrl && isPoisonedRateUrl(storedUrl) && (!page || !page.ok || slabCount < 3)) {
    reason = "poisoned_url";
  } else if (!page || !page.ok) {
    if (status === 403 || status === 429 || /perfdrive|radware|botmanager|captcha|cloudflare|access denied/i.test(`${finalUrl} ${text.slice(0, 1200)} ${page && page.error || ""}`)) {
      reason = "bot_challenge";
    } else {
      reason = "timeout_or_network";
    }
  } else if (/perfdrive|radware|botmanager|verify you are human|just a moment/i.test(`${finalUrl} ${text.slice(0, 1500)}`)) {
    reason = "bot_challenge";
  } else if (complete && plaus.ok) {
    reason = "complete";
  } else if (slabCount >= 3 && !plaus.ok) {
    reason = `implausible_slabs:${plaus.reason}`;
  } else if (slabCount >= 3 && !complete) {
    reason = "incomplete_coverage";
  } else if (tableCount === 0 && pdfUrls.length > 0) {
    reason = "pdf_only_rates";
  } else if (tableCount === 0 && pctCount < 3) {
    reason = "spa_no_tables";
  } else if (tableCount > 0 || pctCount >= 3) {
    reason = "unparsed_html_table";
  } else {
    reason = "no_rate_signal";
  }
  return { reason, httpStatus: status, tableCount, pctCount, slabCount, slabReason: plaus.reason, complete, pdfUrls, finalUrl };
}

async function discoverFdUrlsFromOrigin(baseUrl, timeoutMs = 4500, extraHtml = "", extraBaseUrl = "") {
  if (!baseUrl) return [];
  let origin;
  try {
    origin = new URL(baseUrl).origin;
  } catch {
    return [];
  }

  const scored = [];
  // 1. Follow FD/rate links directly from the current landing/rate page HTML (catches moved subpages instantly)
  if (extraHtml) {
    scored.push(...extractCandidateFdLinksFromHtml(extraHtml, extraBaseUrl || baseUrl, origin).map(x => ({ ...x, score: x.score + 4 })));
  }

  // 2. Crawl bank homepage navigation links
  const page = await fetchHtmlAndText(origin + "/", { timeoutMs, maxLen: 250000 });
  if (page.ok && page.rawHtml) {
    scored.push(...extractCandidateFdLinksFromHtml(page.rawHtml, page.finalUrl || origin, origin));
  }

  // 3. Level-2 hub crawl: if few strong direct FD-rate URLs found, follow up to 2 deposit/interest hub pages
  const strongBeforeHub = scored.filter(s => s.score >= 12);
  if (strongBeforeHub.length < 2) {
    const hubUrls = [...new Set(
      scored
        .filter(s => /\/(?:deposits?|interest-rates?|rates|fixed-deposits?)(?:\/|$)/i.test(s.url) && s.url !== (extraBaseUrl || baseUrl))
        .sort((a, b) => b.score - a.score)
        .map(s => s.url)
    )].slice(0, 1);
    for (const hUrl of hubUrls) {
      const hPage = await fetchHtmlAndText(hUrl, { timeoutMs: Math.min(timeoutMs, 4500), maxLen: 250000 });
      if (hPage.ok && hPage.rawHtml) {
        scored.push(...extractCandidateFdLinksFromHtml(hPage.rawHtml, hPage.finalUrl || hUrl, origin));
      }
    }
  }

  // 4. Check sitemap.xml for moved FD interest rate URLs when link discovery found few strong hits
  const strongHits = scored.filter(s => s.score >= 12);
  if (strongHits.length < 2) {
    try {
      const sm = await fetchHtmlAndText(origin + "/sitemap.xml", { timeoutMs: Math.min(timeoutMs, 3000), maxLen: 300000 });
      if (sm.ok && sm.rawHtml) {
        const locRe = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
        let lm;
        while ((lm = locRe.exec(sm.rawHtml)) !== null) {
          const locUrl = String(lm[1] || "").trim();
          const sc = scoreFdDiscoveryCandidate(locUrl, "");
          if (sc >= 10 && !/\.(?:pdf|png|jpg|css|js)$/i.test(locUrl)) {
            try {
              if (new URL(locUrl).origin === origin && !isBadRedirectUrl(locUrl) && !isPoisonedRateUrl(locUrl)) {
                scored.push({ url: locUrl, score: sc + 2 });
              }
            } catch {}
          }
        }
      }
    } catch {
      // Sitemap optional
    }
  }

  const bestByUrl = new Map();
  for (const item of scored) {
    const prev = bestByUrl.get(item.url);
    if (!prev || item.score > prev) bestByUrl.set(item.url, item.score);
  }
  return [...bestByUrl.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(e => e[0])
    .slice(0, 6);
}

async function fetchGatsbyStrapiRateTableHtml(pageUrl, timeoutMs = 6000) {
  try {
    const parsed = new URL(pageUrl);
    const origin = parsed.origin;
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, "");
    const pageDataUrl = `${origin}/page-data/${cleanPath || "index"}/page-data.json`;
    const c1 = new AbortController();
    const t1 = setTimeout(() => c1.abort(), Math.min(timeoutMs, 5000));
    let hashes = [];
    try {
      const r1 = await fetch(pageDataUrl, { signal: c1.signal, cache: "no-store", headers: { "User-Agent": BROWSER_UA } });
      if (r1.ok) {
        const pd = await r1.json();
        hashes = Array.isArray(pd && pd.staticQueryHashes) ? pd.staticQueryHashes : [];
      }
    } finally {
      clearTimeout(t1);
    }
    if (hashes.length === 0) return "";

    const htmlTables = [];
    const orderedHashes = ["127782531", ...hashes.filter(h => h !== "127782531")].slice(0, 20);
    for (let i = 0; i < orderedHashes.length; i += 5) {
      if (htmlTables.length > 0) break;
      const chunk = orderedHashes.slice(i, i + 5);
      await Promise.all(
        chunk.map(async h => {
          const c2 = new AbortController();
          const t2 = setTimeout(() => c2.abort(), 5000);
          try {
            const r2 = await fetch(`${origin}/page-data/sq/d/${encodeURIComponent(h)}.json`, {
              signal: c2.signal,
              cache: "no-store",
              headers: { "User-Agent": BROWSER_UA }
            });
            if (!r2.ok) return;
            const sq = await r2.json();
            const roiNodes = sq?.data?.allStrapiRateOfInterest?.nodes;
            if (!Array.isArray(roiNodes)) return;
            for (const node of roiNodes) {
              for (const tab of (node.tabs || [])) {
                if (!/fixed deposit/i.test(tab.tab_name || "")) continue;
                for (const acc of (tab.accounts || [])) {
                  const accHead = acc.heading || "";
                  if (/bulk|nre|fcnr|rfc|non[-\s]?callable/i.test(accHead)) continue;
                  for (const rBlock of (acc.rates || [])) {
                    const heads = (rBlock?.rate_table?.table_head?.columns || []).map(c => c.field || "");
                    const rows = rBlock?.rate_table?.table_body?.rows || [];
                    if (rows.length < 3) continue;
                    const info = rBlock.imp_info ? `<p>${rBlock.imp_info}</p>` : "";
                    const headHtml = `<tr>${heads.map(x => `<th>${x}</th>`).join("")}</tr>`;
                    const bodyHtml = rows
                      .map(row => `<tr>${(row.columns || []).map(c => `<td>${c.field || ""}</td>`).join("")}</tr>`)
                      .join("");
                    htmlTables.push(`<h3>${accHead}</h3>${info}<table>${headHtml}${bodyHtml}</table>`);
                  }
                }
              }
            }
          } catch {
            // Ignore individual static query timeout
          } finally {
            clearTimeout(t2);
          }
        })
      );
    }
    return htmlTables.join("\n");
  } catch {
    return "";
  }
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
    const finalUrl = res.url || url;
    if (isBadRedirectUrl(finalUrl)) {
      return { ok: false, status: 404, finalUrl, text: "", rawHtml: "", error: "soft-404 redirect" };
    }
    let html = await res.text();
    if (/suryoday\.bank\.in\/rate-of-interest/i.test(finalUrl) || /component---src-pages-rate-of-interest-js/i.test(html)) {
      const strapiTablesHtml = await fetchGatsbyStrapiRateTableHtml(finalUrl, timeoutMs);
      if (strapiTablesHtml) {
        html = `${html}\n${strapiTablesHtml}`;
      }
    }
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
      finalUrl,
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

function parseHumanDateToIso(rawDate) {
  const s = String(rawDate || "").trim();
  if (!s) return "";
  if (/^20\d{2}-\d{2}-\d{2}(?:T|$)/.test(s)) {
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) return s.includes("T") ? parsed.toISOString() : s.slice(0, 10);
  }
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](20\d{2})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  const MONTHS = {
    jan: "01", january: "01", feb: "02", february: "02", mar: "03", march: "03",
    apr: "04", april: "04", may: "05", jun: "06", june: "06",
    jul: "07", july: "07", aug: "08", august: "08", sep: "09", sept: "09", september: "09",
    oct: "10", october: "10", nov: "11", november: "11", dec: "12", december: "12"
  };
  const dMonY = s.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(20\d{2})$/);
  if (dMonY) {
    const mm = MONTHS[dMonY[2].toLowerCase()];
    if (mm) return `${dMonY[3]}-${mm}-${dMonY[1].padStart(2, "0")}`;
  }
  const monDY = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(20\d{2})$/);
  if (monDY) {
    const mm = MONTHS[monDY[1].toLowerCase()];
    if (mm) return `${monDY[3]}-${mm}-${monDY[2].padStart(2, "0")}`;
  }
  return "";
}

function extractAggregatorUpdatedDate(text = "", rawHtml = "") {
  const scrubBoilerplate = (s) => String(s || "")
    .replace(/referral\s+program\s+updated\s+on\s+\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2}/gi, " ")
    .replace(/referred\s+(?:before|from)\s+\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2}/gi, " ");
  const plain = scrubBoilerplate(text);
  const raw = String(rawHtml || "");
  const htmlVisible = scrubBoilerplate(
    raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  );
  const textPatterns = [
    /(?:last\s+updated|updated\s+on|\bverified)[:\s-]+(\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2}|[A-Za-z]{3,9}\s+\d{1,2},?\s+20\d{2}|\d{1,2}[/-]\d{1,2}[/-]20\d{2}|20\d{2}-\d{2}-\d{2})/i,
    /(?:effective\s+(?:from|on)|w\.e\.f\.?|revised\s+on|as\s+of)[:\s-]+(\d{1,2}\s+[A-Za-z]{3,9}\s+20\d{2}|[A-Za-z]{3,9}\s+\d{1,2},?\s+20\d{2}|\d{1,2}[/-]\d{1,2}[/-]20\d{2}|20\d{2}-\d{2}-\d{2})/i
  ];
  for (const src of [plain, htmlVisible]) {
    for (const re of textPatterns) {
      const m = src.match(re);
      if (m && m[1]) {
        const iso = parseHumanDateToIso(m[1]);
        if (iso) return iso;
      }
    }
  }

  const metaPatterns = [
    /"dateModified"\s*:\s*"(20\d{2}-\d{2}-\d{2}(?:T[0-9:.]+Z?)?)"/i,
    /<meta[^>]+property=["']article:modified_time["'][^>]+content=["'](20\d{2}-\d{2}-\d{2}[^"']*)["']/i,
    /<meta[^>]+name=["']last-modified["'][^>]+content=["'](20\d{2}-\d{2}-\d{2}[^"']*)["']/i,
    /"datePublished"\s*:\s*"(20\d{2}-\d{2}-\d{2}(?:T[0-9:.]+Z?)?)"/i
  ];
  for (const re of metaPatterns) {
    const m = raw.match(re);
    if (m && m[1]) {
      const iso = parseHumanDateToIso(m[1]);
      if (iso) return iso;
    }
  }
  return "";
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
  let aggregatorUpdatedAt = "";

  // Tier 1: Official bank portal(s) only (including .bank.in aliases + self-healing origin discovery; never aggregators)
  const targetBankName = (bankObj && bankObj.name) || bankName;
  const candidateUrls = getCandidateBankUrls(bankObj && bankObj.rate_url, targetBankName);
  const tryPortalUrlList = async (urlList) => {
    for (const url of urlList) {
      const page = await fetchHtmlAndText(url, { timeoutMs, includeScriptData: true });
      if (page.ok && !isChallengeOrErrorPage(page.text, page.finalUrl)) {
        const parsed = extractTenureSlabsFromHtmlOrText(page.rawHtml || page.text, bankObj);
        if (parsed.length > 0) {
          slabs = mergeSlabList([...slabs, ...parsed]);
          source = "Live Bank Website";
          sourceUrl = page.finalUrl || url;
          if (hasCompleteTenureCoverage(slabs)) return true;
        }
      }
    }
    return false;
  };

  const completeDirect = await tryPortalUrlList(candidateUrls);
  if (!completeDirect && candidateUrls.length > 0 && !options.skipDiscovery) {
    const discoveredUrls = await discoverFdUrlsFromOrigin(candidateUrls[0], Math.min(timeoutMs, 5000));
    const unseenDiscovered = discoveredUrls.filter(u => !candidateUrls.includes(u)).slice(0, 2);
    if (unseenDiscovered.length > 0) {
      await tryPortalUrlList(unseenDiscovered);
    }
  }

  // Tier 2: Gemini Google Search grounding strictly on official bank portal if API key is configured on server
  const apiKey = options.skipGemini ? "" : (options.apiKey || process.env.GEMINI_API_KEY || "");
  if (!hasCompleteTenureCoverage(slabs) && apiKey && !options.skipGemini) {
    try {
      const geminiSlabs = await fetchTenureSlabsWithGemini(targetBankName, bankObj, apiKey);
      if (geminiSlabs.length > 0) {
        slabs = mergeSlabList([...slabs, ...geminiSlabs]);
        if (!source) source = "Live Official Portal Search";
        if (!sourceUrl) sourceUrl = (bankObj && bankObj.rate_url) || "";
      }
    } catch {
      // Graceful fallback to aggregator or stored daily slab
    }
  }

  // Tier 3 (Last-resort fallback): Check Stable Money FIRST, then RateScan if not found (only when official portals failed)
  if (slabs.length < 3 && !options.officialOnly) {
    for (const agg of getAggregatorBankUrls(targetBankName)) {
      const page = await fetchHtmlAndText(agg.url, { timeoutMs, includeScriptData: false });
      if (page.ok && !isChallengeOrErrorPage(page.text, page.finalUrl)) {
        const parsed = extractSlabsFromHtmlTables(page.rawHtml || "");
        if (parsed.length >= 3) {
          slabs = mergeSlabList([...slabs, ...parsed]);
          source = `Picked from Aggregator (${agg.provider})`;
          sourceUrl = page.finalUrl || agg.url;
          aggregatorUpdatedAt = extractAggregatorUpdatedDate(page.text || "", page.rawHtml || "");
          break;
        }
      }
    }
  }

  const record = {
    ts: Date.now(),
    slabs,
    source,
    sourceUrl,
    aggregatorUpdatedAt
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
    `Use Google Search ONLY on the official website of "${bankName}" (including *.bank.in / official bank portal) to get the full retail Domestic Callable Fixed Deposit (< Rs 3 Crore) tenure-wise interest rate slab table as of today.`,
    `Do NOT use third-party financial aggregators (such as PaisaBazaar, BankBazaar, StableMoney, Groww, or BankRate).`,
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
  AGGREGATOR_HOST_RE,
  AGGREGATOR_BANK_URLS,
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
  loadSyncedBankCatalog,
  findCatalogBankRecord,
  extractLiveSlabsForSingleBank,
  extractPrematureRatesForPortfolioBanks
};
