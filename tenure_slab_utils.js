(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TenureSlabUtils = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function normalizeRateDecimal(val) {
    if (typeof val === "string") {
      val = parseFloat(val.replace(/[%\s,]/g, ""));
    }
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    if (val > 1 && val <= 15) val = val / 100;
    return val >= 0.025 && val <= 0.12 ? Number(val.toFixed(4)) : null;
  }

  function decodeBasicHtmlEntities(str) {
    return String(str || "")
      .replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&ndash;|&#8211;|&mdash;|&#8212;/gi, "-")
      .replace(/&#8377;|&rsquo;|&#39;|&quot;/gi, m => ({
        "&#8377;": "₹",
        "&rsquo;": "'",
        "&#39;": "'",
        "&quot;": '"'
      }[m.toLowerCase()] || " "))
      .replace(/\u2013|\u2014/g, "-")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseDurationExprToDays(expr) {
    let clean = decodeBasicHtmlEntities(expr).toLowerCase();
    if (!clean) return null;
    // Collapse duplicate adjacent duration expressions (e.g. "501 days 501 days" from responsive DOM spans)
    clean = clean.replace(/\b(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mnths?|mths?|mos?|m|weeks?|wks?|w|days?|d)\s+\1\s+\2\b/gi, "$1 $2");
    clean = clean.replace(/\b(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mnths?|mths?|mos?|m|weeks?|wks?|w|days?|d)\s+\1\s+\2\b/gi, "$1 $2");

    let totalDays = 0;
    let matchedAny = false;
    const partRe = /(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mnths?|mths?|mos?|m|weeks?|wks?|w|days?|d)\b/gi;
    let m;
    while ((m = partRe.exec(clean)) !== null) {
      const num = parseFloat(m[1]);
      if (!Number.isFinite(num) || num <= 0) continue;
      const unit = m[2].toLowerCase();
      matchedAny = true;
      if (unit.startsWith("y")) {
        totalDays += Math.round(num * 365);
      } else if (unit.startsWith("m")) {
        totalDays += num === 6 ? 180 : (num === 12 ? 365 : Math.round((num * 365) / 12));
      } else if (unit.startsWith("w")) {
        totalDays += Math.round(num * 7);
      } else {
        totalDays += Math.round(num);
      }
    }

    if (!matchedAny) return null;
    if (totalDays < 1 || totalDays > 4000) return null;
    return totalDays;
  }

  function stripHtmlComments(str) {
    return String(str || "").replace(/<!--[\s\S]*?-->/g, " ");
  }

  function stripHtmlTagsSafe(str) {
    return String(str || "").replace(/<\/?[a-zA-Z!][^>]*>/g, " ");
  }

  function parseTenureRange(rawText) {
    const rawDecoded = decodeBasicHtmlEntities(rawText);
    if (/^\d+(?:\.\d+)?\s*%/.test(rawDecoded.trim())) return null;
    const parenMatches = [...rawDecoded.matchAll(/\(([^)]+)\)/g)].map(m => m[1]);
    let clean = rawDecoded
      .replace(/\([^)]*\)/g, " ")
      .replace(/[*#†‡]+/g, " ")
      .replace(/\b(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mnths?|mths?|mos?|m|weeks?|wks?|w|days?|d)\s+\1\s+\2\b/gi, "$1 $2")
      .replace(/(?:^|\s)-\s*(\d+(?:\.\d+)?)\s*-(?=\s|$|[a-zA-Z])/g, " $1 ")
      .replace(/(\babove)-\s*(\d+(?:\.\d+)?)\s*-(?=\s|[a-zA-Z])/gi, "$1 $2 ")
      .replace(/-(?=\d)/g, " ")
      .replace(/(\d)\s*-(?=\s*(?:years?|yrs?|months?|mnths?|mths?|days?)\b)/gi, "$1 ")
      .replace(/\b(?:and\s+)?above\s+up\s*to\s*(?:&|and)\s*inclusive\s+of\s+/gi, " to ")
      .replace(/\b(?:up\s*to|upto)\s*(?:&|and)\s*inclusive\s+of\s+/gi, " to ")
      .replace(/\bless\s+than\s+or\s+equal\s+to\s+(?:up\s*to|upto)\s+/gi, " to ")
      .replace(/\b(?:and\s+)?above\s+but\s+less\s+than\s+or\s+equal\s+to\s+/gi, " to ")
      .replace(/\bbut\s+less\s+than\s+or\s+equal\s+to\s+/gi, " to ")
      .replace(/\bless\s+than\s+or\s+equal\s+to\s+/gi, " to ")
      .replace(/\b(?:up\s*to|upto)\s+below\s+/gi, " to less than ")
      .replace(/\b(?:and\s+)?above\s+but\s+less\s+than\s+/gi, " to less than ")
      .replace(/\bbut\s+less\s+than\s+(?:or\s+equal\s+to\s+)?/gi, " to less than ")
      .replace(/\b(?:&|and)\s+above\s+to\b/gi, " to ")
      .replace(/\b(?:and\s+)?above\s+up\s*to\b/gi, " to ")
      .replace(/^\s*>\s*(\d+(?:\.\d+)?)\s*(?=(?:to|-|–|—|\s*(?:years?|yrs?|months?|mnths?|mths?|days?))\b)/i, "$1 ")
      .replace(/\b(?:only|highest|popular|recommended|special|callable|non[-\s]?callable|non[-\s]?withdrawable|inclusive\s+of|\d+\s+slabs?\s+at\s+this\s+rate|except[^)]*)\b/gi, " ")
      .replace(/(?:below|less\s*than|under|above|up\s*to|upto|from)?\s*(?:₹|rs\.?|inr)\s*[\d,.]+.*$/i, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!/\b(days?|months?|mnths?|mths?|years?|yrs?|weeks?)\b|\b\d+\s*[ydmw]\b/i.test(clean)) {
      const parenDur = parenMatches.find(p => /\b\d+\s*(?:days?|months?|mnths?|mths?|years?|yrs?|weeks?|[ydmw])\b/i.test(p));
      if (parenDur) {
        clean = parenDur.replace(/[*#†‡]+/g, " ").replace(/\s+/g, " ").trim();
      }
    }
    if (!clean || clean.length > 90) return null;

    if (!/\b(days?|months?|mnths?|mths?|years?|yrs?|weeks?)\b|\b\d+\s*[ydmw]\b/i.test(clean)) {
      return null;
    }

    // Inherit right-hand unit when left side omits it (e.g. "7 - 14 days", "180 to 270 days", "1 - 2 years")
    clean = clean.replace(
      /^(\d+(?:\.\d+)?)\s*(?:to|-|–|—)\s*(\d+(?:\.\d+)?)\s*(years?|yrs?|months?|mnths?|mths?|weeks?|days?)\b/i,
      "$1 $3 to $2 $3"
    );

    const durationPart = "(?:\\d+(?:\\.\\d+)?\\s*(?:years?|yrs?|y|months?|mnths?|mths?|mos?|m|weeks?|wks?|w|days?|d)(?:\\s*(?:and|&|,)?\\s*\\d+(?:\\.\\d+)?\\s*(?:months?|mnths?|mths?|m|weeks?|wks?|w|days?|d)){0,2})";
    const rangeRe = new RegExp(
      `^(?:from\\s+|above\\s+|>\\s*)?(${durationPart})\\s*(?:to|-|–|—|and\\s+up\\s+to|and\\s+upto|up\\s+to|upto)\\s*(less\\s+than\\s+|below\\s+|<\\s*|up\\s+to\\s+|upto\\s+|above\\s+)?(${durationPart})$`,
      "i"
    );

    const rm = clean.match(rangeRe);
    if (rm) {
      let minDays = parseDurationExprToDays(rm[1]);
      let maxDays = parseDurationExprToDays(rm[3]);
      if (!minDays || !maxDays) return null;
      if (/^(above|>)/i.test(clean) && !/\b1\s*day\b/i.test(rm[1])) {
        minDays += 1;
      }
      const modifier = (rm[2] || "").toLowerCase();
      if (/less\s+than|below|</i.test(modifier)) {
        maxDays = Math.max(minDays, maxDays - 1);
      }
      if (minDays > maxDays) return null;
      return {
        minDays,
        maxDays,
        label: clean
      };
    }

    const uptoMatch = clean.match(new RegExp(`^(?:up\\s*to|upto|<|less\\s+than|below)\\s*(${durationPart})$`, "i"));
    if (uptoMatch) {
      let maxDays = parseDurationExprToDays(uptoMatch[1]);
      if (!maxDays) return null;
      if (/^(<|less\s+than|below)/i.test(clean)) maxDays = Math.max(7, maxDays - 1);
      return {
        minDays: 7,
        maxDays,
        label: clean
      };
    }

    const aboveMatch = clean.match(new RegExp(`^(?:above|over|more\\s+than|>)\\s*(${durationPart})$`, "i"));
    if (aboveMatch) {
      const baseDays = parseDurationExprToDays(aboveMatch[1]);
      if (!baseDays || baseDays >= 3650) return null;
      return {
        minDays: baseDays + 1,
        maxDays: 3650,
        label: clean
      };
    }

    const singleMatch = clean.match(new RegExp(`^(?:for\\s+)?(${durationPart})$`, "i"));
    if (singleMatch) {
      const days = parseDurationExprToDays(singleMatch[1]);
      if (!days) return null;
      return {
        minDays: days,
        maxDays: days,
        label: clean
      };
    }

    return null;
  }

  function extractPctRatesFromText(text, allowBare = false) {
    const str = String(text || "");
    const pctMatches = [...str.matchAll(/\b([2-9](?:\.\d{1,2})?|1[0-2](?:\.\d{1,2})?)\s*%/g)]
      .map(m => normalizeRateDecimal(m[1]))
      .filter(v => v !== null);
    if (pctMatches.length > 0 || !allowBare) {
      return pctMatches;
    }
    const bareClean = str.replace(/[*#†‡$]+/g, " ").trim();
    const bareMatches = [...bareClean.matchAll(/(?:^|\s)([2-9]\.\d{1,2}|1[0-2]\.\d{1,2})(?=\s|$)/g)]
      .map(m => normalizeRateDecimal(m[1]))
      .filter(v => v !== null);
    return bareMatches;
  }

  function isBulkOrNonRetailRow(rowText) {
    const txt = decodeBasicHtmlEntities(String(rowText || "")).toLowerCase();
    if (!txt) return false;
    if (/\bnon[-\s]?callable\b|\bnon[-\s]?withdrawable\b|\bsuper\s*(?:senior|sr\.?)\b|\b80\s*\+|\b70\s*\+|\bbulk\s+deposit|\bfcnr\b|\brfc\b/i.test(txt)) {
      return true;
    }
    const isExplicitRetailBelow3Cr =
      /(?:below|less\s*than|under|up\s*to|upto|<)\s*(?:₹|rs\.?|inr)?\s*3(?:\.0+)?\s*(?:cr|crore)\b/i.test(txt) &&
      !/\b(?:3\.\d+|[4-9]|\d{2,})(?:\.\d+)?\s*(?:cr|crore)s?\b/i.test(txt);
    if (isExplicitRetailBelow3Cr) return false;

    const croreMatches = [...txt.matchAll(/(\d+(?:\.\d+)?)\s*(?:cr|crore)s?\b/gi)];
    if (croreMatches.length > 0) {
      for (const m of croreMatches) {
        const amt = parseFloat(m[1]);
        if (!Number.isNaN(amt) && amt >= 3.0) {
          return true;
        }
      }
    }
    return false;
  }

  function isSlabListPlausible(slabs, category = "") {
    if (!Array.isArray(slabs) || slabs.length < 3) {
      return { ok: false, reason: "too_few_slabs" };
    }
    const isSfb = /small\s*finance/i.test(String(category || ""));
    const maxAllowedSen = isSfb ? 0.095 : 0.0885;
    const maxAllowedGen = isSfb ? 0.090 : 0.0835;

    for (const s of slabs) {
      if (!s) continue;
      const maxD = Number(s.maxDays);
      const gen = normalizeRateDecimal(s.generalRate ?? s.general_rate);
      const sen = normalizeRateDecimal(s.seniorRate ?? s.senior_rate);
      if (sen !== null && sen > maxAllowedSen) {
        return { ok: false, reason: `senior_rate_above_ceiling (${(sen * 100).toFixed(2)}% > ${(maxAllowedSen * 100).toFixed(2)}%)` };
      }
      if (gen !== null && gen > maxAllowedGen) {
        return { ok: false, reason: `general_rate_above_ceiling (${(gen * 100).toFixed(2)}% > ${(maxAllowedGen * 100).toFixed(2)}%)` };
      }
      if (!Number.isNaN(maxD) && maxD <= 30) {
        if ((sen !== null && sen >= 0.055) || (gen !== null && gen >= 0.0525)) {
          return { ok: false, reason: `short_term_spike (${s.label || maxD + "d"} = ${((sen ?? gen) * 100).toFixed(2)}%)` };
        }
      }
      if (!Number.isNaN(maxD) && maxD <= 45) {
        if ((sen !== null && sen >= 0.0625) || (gen !== null && gen >= 0.06)) {
          return { ok: false, reason: `short_term_spike (${s.label || maxD + "d"} = ${((sen ?? gen) * 100).toFixed(2)}%)` };
        }
      }
    }
    return { ok: true, reason: "ok" };
  }

  function mergeSlabList(slabs, seniorSpreadHint = 0.005) {
    if (!Array.isArray(slabs) || slabs.length === 0) return [];
    const byKey = new Map();

    for (const s of slabs) {
      if (!s || typeof s.minDays !== "number" || typeof s.maxDays !== "number") continue;
      if (s.minDays < 1 || s.maxDays < s.minDays || s.maxDays > 4000) continue;
      const gen = normalizeRateDecimal(s.generalRate ?? s.general_rate);
      const sen = normalizeRateDecimal(s.seniorRate ?? s.senior_rate);
      if (gen === null && sen === null) continue;

      const resolvedGen = gen !== null ? gen : Number(Math.max(0.025, sen - seniorSpreadHint).toFixed(4));
      const resolvedSen = sen !== null ? sen : Number(Math.min(0.12, gen + seniorSpreadHint).toFixed(4));
      if (resolvedSen + 0.0001 < resolvedGen) continue;

      const key = `${s.minDays}-${s.maxDays}`;
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, {
          minDays: s.minDays,
          maxDays: s.maxDays,
          label: String(s.label || `${s.minDays}d-${s.maxDays}d`).slice(0, 72),
          generalRate: resolvedGen,
          seniorRate: resolvedSen,
          _hasBoth: gen !== null && sen !== null
        });
      } else {
        const incomingHasBoth = gen !== null && sen !== null;
        if (existing._hasBoth && !incomingHasBoth) {
          // Do not let a partial row (often a bulk/senior-blank row) overwrite a complete retail row
          continue;
        }
        if (gen !== null && sen === null) {
          existing.generalRate = gen;
          existing.seniorRate = Number(Math.min(0.12, gen + seniorSpreadHint).toFixed(4));
        } else if (gen === null && sen !== null) {
          existing.seniorRate = sen;
          existing.generalRate = Number(Math.max(0.025, sen - seniorSpreadHint).toFixed(4));
        } else {
          if (gen !== null) existing.generalRate = gen;
          if (sen !== null) existing.seniorRate = sen;
          existing._hasBoth = true;
        }
        if (existing.seniorRate < existing.generalRate) {
          existing.seniorRate = existing.generalRate;
        }
        if (s.label && (s.label.length < existing.label.length || (/maxima/i.test(s.label) && !/maxima/i.test(existing.label)))) {
          existing.label = String(s.label).slice(0, 72);
        }
      }
    }

    return [...byKey.values()]
      .map(({ _hasBoth, ...rest }) => rest)
      .sort((a, b) => {
        if (a.minDays !== b.minDays) return a.minDays - b.minDays;
        return (a.maxDays - a.minDays) - (b.maxDays - b.minDays);
      });
  }

  function detectSeniorSpreadRule(htmlOrText, fallbackSpread = 0.005) {
    const clean = decodeBasicHtmlEntities(stripHtmlTagsSafe(stripHtmlComments(htmlOrText))).toLowerCase();
    const m = clean.match(/senior\s+citizens?[^.]{0,100}?additional\s+(?:interest\s+)?(?:rate\s+)?(?:of\s+)?(\d+(?:\.\d+)?)\s*%/i)
      || clean.match(/(\d+(?:\.\d+)?)\s*%\s*(?:p\.a\.?\s*)?(?:extra|additional)\s+(?:for|to)\s+(?:resident\s+)?senior\s+citizens?/i);
    let spread = fallbackSpread;
    let minDaysForSenior = 7;
    if (m && m[1]) {
      const sp = parseFloat(m[1]) / 100;
      if (Number.isFinite(sp) && sp >= 0.0025 && sp <= 0.01) {
        spread = Number(sp.toFixed(4));
      }
      const ctx = clean.slice(Math.max(0, m.index - 40), Math.min(clean.length, m.index + m[0].length + 90));
      if (/(?:of|for|above|tenure\s+of)\s+1\s*year\s+and\s+above|1\s*yr\s+and\s+above|minimum\s+tenure\s+of\s+1\s*year/i.test(ctx)) {
        minDaysForSenior = 365;
      }
    }
    return { spread, minDaysForSenior };
  }

  function extractSlabsFromHtmlTables(html, seniorSpreadHint = 0.005, category = "") {
    const rawHtml = stripHtmlComments(html);
    if (!/<table[\s>]/i.test(rawHtml)) return [];
    const seniorRule = detectSeniorSpreadRule(rawHtml, seniorSpreadHint);

    const tableRe = /<table[^>]*>([\s\S]*?)<\/table>/gi;
    const candidateGroups = [];
    let tm;

    while ((tm = tableRe.exec(rawHtml)) !== null) {
      const tableHtml = tm[1];
      const beforeSlice = rawHtml.slice(Math.max(0, tm.index - 1000), tm.index);
      const lastPrevTableEnd = beforeSlice.lastIndexOf("</table>");
      const beforeRaw = lastPrevTableEnd !== -1 ? beforeSlice.slice(lastPrevTableEnd + 8) : beforeSlice;
      const contextHeading = decodeBasicHtmlEntities(
        stripHtmlTagsSafe(beforeRaw)
      ).slice(-380).toLowerCase();

      const tablePlain = decodeBasicHtmlEntities(stripHtmlTagsSafe(tableHtml)).toLowerCase();
      const combinedCtx = `${contextHeading} ${tablePlain.slice(0, 320)}`;
      const extendedCtx = `${contextHeading} ${tablePlain.slice(0, 1500)}`;

      // Skip bulk, non-callable-only, recurring deposit, GIFT City/IBU, tax-saver-only, MCLR/lending/loan/savings, FCNR, RFC tables
      const isRetailUnder3Cr = /(?:below|less\s*than|under|upto|up\s*to|<)\s*(?:rs\.?|₹)?\s*3(?:\.0+)?\s*(?:cr|crore)/i.test(extendedCtx);
      const ctxWithoutNonCallable = combinedCtx.replace(/non[-\s]?callable|non[-\s]?withdrawable/gi, " ");
      const hasCallableSection = /\bcallable\b/i.test(ctxWithoutNonCallable) || isRetailUnder3Cr;
      const isExplicitNonCallableOnly = /\b(?:non[-\s]?callable|without\s+premature|non[-\s]?withdrawable|premature\s+withdrawal\s+not\s+allowed)\b/i.test(combinedCtx) && !hasCallableSection;
      const isRecurringOrOtherDeposit =
        /\b(?:recurring\s+deposits?|rd\s+interest|rd\s+rates?|gold\s+monetization|gift\s+city|\bibu\s+rate\b|tax\s+saver\s+fixed\s+deposit\s+scheme|indus\s+global\s+savings)\b/i.test(combinedCtx);
      const isAlwaysNonRateTable = /\b(?:margin|loan\s+against\s+deposit|residual\s+tenor|mclr|repo\s*linked|lending\s*rate|base\s*rate|\bplr\b|\bbplr\b|\brllr\b|\beblr\b|\bnrllr\b|\bhlrllr\b)\b/i.test(combinedCtx);
      const isLoanOrSavingsTable = isAlwaysNonRateTable || isRecurringOrOtherDeposit || (
        /\b(?:loan|advances|overdraft|credit\s*card|savings?\s*bank|saving\s*bank|savings?\s*account|saving\s*deposit|daily\s+closing\s+balance)\b/i.test(combinedCtx) &&
        !/fixed\s*deposit|term\s*deposit|domestic\s*deposit/i.test(combinedCtx)
      );
      const isExplicitBulk =
        isExplicitNonCallableOnly ||
        isLoanOrSavingsTable ||
        /\b(?:fcnr|rfc)\b/i.test(combinedCtx) ||
        (!isRetailUnder3Cr && (
          /(?:bulk deposit|>=?\s*(?:rs\.?|₹)?\s*3\s*(?:cr|crore)|above\s*(?:rs\.?|₹)?\s*3\s*(?:cr|crore))/i.test(combinedCtx) ||
          /\b3(?:\.0+)?\s*(?:cr|crore)s?\s*(?:to|and|up\s*to|-)/i.test(combinedCtx)
        ));
      if (isExplicitBulk) {
        continue;
      }

      const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
      const rawRows = [];
      const rows = [];
      let rm;
      while ((rm = rowRe.exec(tableHtml)) !== null) {
        const cellRe = /<(td|th)([^>]*)>([\s\S]*?)<\/(?:td|th)>/gi;
        const rawCells = [];
        const cells = [];
        let cm;
        while ((cm = cellRe.exec(rm[1])) !== null) {
          const text = decodeBasicHtmlEntities(stripHtmlTagsSafe(cm[3]));
          const colspanM = cm[2].match(/\bcolspan\s*=\s*["']?(\d+)/i);
          const rowspanM = cm[2].match(/\browspan\s*=\s*["']?(\d+)/i);
          const colspan = Math.min(10, Math.max(1, colspanM ? parseInt(colspanM[1], 10) : 1));
          const rowspan = Math.min(6, Math.max(1, rowspanM ? parseInt(rowspanM[1], 10) : 1));
          rawCells.push({ text, colspan, rowspan });
          for (let s = 0; s < colspan; s++) {
            cells.push(text);
          }
        }
        if (cells.length >= 2) {
          rawRows.push(rawCells);
          rows.push(cells);
        }
      }

      if (rows.length < 2) continue;

      const firstCell = (rows[0][0] || "").trim().toLowerCase();
      if (/^(?:bank|bank\s*name|name\s+of\s+(?:the\s+)?bank|banks|institution|lender|company|nbfc)$/i.test(firstCell)) {
        continue;
      }
      // Reject multi-bank comparison tables whose first column lists multiple competitor banks/NBFCs
      const compBankNames = new Set();
      for (let ri = 1; ri < Math.min(rows.length, 10); ri++) {
        const c0 = String(rows[ri][0] || "").replace(/\s+/g, " ").trim();
        if (c0 && !parseTenureRange(c0) && /\b(?:bank|small\s+finance|sfb|finance|nbfc)\b/i.test(c0)) {
          compBankNames.add(c0.toLowerCase());
        }
      }
      if (compBankNames.size >= 2) {
        continue;
      }

      // Determine multi-row header height (all leading rows before the first parsed tenure range)
      let headerRowCount = 0;
      for (let r = 0; r < Math.min(6, rows.length); r++) {
        const hasTenureCell = rows[r].some(c => Boolean(parseTenureRange(c)));
        if (hasTenureCell) break;
        headerRowCount++;
      }
      if (headerRowCount === 0) headerRowCount = 1;

      const dataRows = rows.slice(headerRowCount);
      const dataMaxCols = dataRows.length > 0 ? Math.max(...dataRows.map(r => r.length)) : rows[0].length;
      // Build accurate 2D header grid honoring rowspan & colspan, skipping single-cell full-width title banners
      const bannerTexts = [];
      const headerGrid = [];
      const rowSpanOccupied = [];
      for (let r = 0; r < headerRowCount; r++) {
        const rc = rawRows[r];
        if (rc.length === 1 && rc[0].colspan >= Math.max(2, dataMaxCols - 1)) {
          bannerTexts.push(rc[0].text.toLowerCase());
          continue;
        }
        const gridRow = rowSpanOccupied[r] ? [...rowSpanOccupied[r]] : [];
        let colCursor = 0;
        for (const cell of rc) {
          while (gridRow[colCursor] !== undefined) colCursor++;
          for (let cs = 0; cs < cell.colspan; cs++) {
            const targetCol = colCursor + cs;
            gridRow[targetCol] = cell.text.toLowerCase();
            for (let rs = 1; rs < cell.rowspan; rs++) {
              if (!rowSpanOccupied[r + rs]) rowSpanOccupied[r + rs] = [];
              rowSpanOccupied[r + rs][targetCol] = cell.text.toLowerCase();
            }
          }
          colCursor += cell.colspan;
        }
        headerGrid.push(gridRow);
      }

      const maxCols = Math.max(dataMaxCols, ...headerGrid.map(g => g.length), 1);
      const colHeaders = Array.from({ length: maxCols }, (_, ci) =>
        headerGrid.map(g => g[ci] || "").filter(Boolean)
      );
      const joinedColHeaders = colHeaders.map(parts => parts.join(" ").replace(/\s+/g, " ").trim());
      const allHeaderText = `${bannerTexts.join(" ")} ${joinedColHeaders.join(" ")}`;
      const allowBareRates = /\(\s*(?:in\s*)?%(?:\s*p\.a\.?)?\s*\)|%\s*p\.a\.|all\s+in\s*%|rates?\s+of\s+interest|rates?\s*\(\s*%\s*\)|existing\s+roi|revised\s+roi|general\s+public|senior\s+citizen|\binterest\s+rates?\b/i.test(
        `${allHeaderText} ${combinedCtx}`
      );

      let genColIdx = -1;
      let senColIdx = -1;
      let tenureColIdx = 0;
      let genScoreBest = -1;

      for (let c = 0; c < joinedColHeaders.length; c++) {
        const h = joinedColHeaders[c];
        if (/^(?:sr\.?\s*no\.?|sl\.?\s*no\.?)$/i.test(h)) continue;
        if (/tenure|period|maturity|slab|duration|tenor/i.test(h) && !/rate|interest|yield|senior|general/i.test(h)) {
          tenureColIdx = c;
          continue;
        }
        if (/super\s*(?:senior|sr\.?)|senior\s*citizens?\s*plus|70\s*years|70\+|80\+|80 years|annuali[sz]ed|effective\s*yield|\byield\b|cumulative|reinvestment|maturity\s*value|non[-\s]?callable|non[-\s]?withdrawable|\bbulk\b|>=\s*3\s*cr|\bexisting\b|\bold\b|\bprevious\b|\bearlier\b/i.test(h)) {
          continue;
        }
        if (/\bsr\.?\s*citizen|\bsenior/i.test(h)) {
          if (senColIdx === -1) senColIdx = c;
        } else if (/revised|general|regular|public|normal|domestic|rate|interest|p\.a|roi/i.test(h)) {
          let sc = 1;
          if (/\brevised\b/i.test(h)) sc += 5;
          if (/general|regular|public|normal|domestic/i.test(h)) sc += 3;
          if (/callable/i.test(h)) sc += 2;
          if (sc > genScoreBest) {
            genScoreBest = sc;
            genColIdx = c;
          }
        }
      }

      const isSeniorOnlyHeading = /senior\s*citizen/i.test(combinedCtx) && !/general|regular|public/i.test(combinedCtx);
      const isNreOrFcy = /\b(nre|fcnr|rfc)\b/i.test(combinedCtx) && !/domestic/i.test(combinedCtx);
      if (isNreOrFcy) continue;

      const hasAppliesToCol = joinedColHeaders.some(h => /applies\s*to|deposit\s*(?:amount|size)|amount\s*slab|bucket/i.test(h));
      const parsedRows = [];
      for (let rIdx = headerRowCount; rIdx < rows.length; rIdx++) {
        const cells = rows[rIdx];
        const rowText = cells.join(" ");
        if (isBulkOrNonRetailRow(rowText)) {
          continue;
        }
        // In mixed retail/bulk tables (e.g. RateScan with both General & Senior columns),
        // a blank/dash Senior cell almost always indicates a bulk >= ₹3 Cr row.
        if (genColIdx !== -1 && senColIdx !== -1 && hasAppliesToCol) {
          const senCell = String(cells[senColIdx] || "").trim();
          if (!senCell || /^[–—\-n\/a\.]+$/i.test(senCell)) continue;
        }
        let range = null;
        let usedTenureIdx = tenureColIdx;
        range = parseTenureRange(cells[tenureColIdx]);
        if (!range) {
          for (let ci = 0; ci < cells.length; ci++) {
            const candidate = parseTenureRange(cells[ci]);
            if (candidate) {
              range = candidate;
              usedTenureIdx = ci;
              break;
            }
          }
        }
        if (!range) continue;

        let genRate = null;
        let senRate = null;

        if (genColIdx !== -1 && genColIdx !== usedTenureIdx && cells[genColIdx]) {
          const vals = extractPctRatesFromText(cells[genColIdx], allowBareRates);
          if (vals.length > 0) genRate = vals[0];
        }
        if (senColIdx !== -1 && senColIdx !== usedTenureIdx && cells[senColIdx]) {
          const vals = extractPctRatesFromText(cells[senColIdx], allowBareRates);
          if (vals.length > 0) senRate = vals[0];
        }

        if (genRate === null && senRate === null) {
          const otherRates = [];
          for (let ci = 0; ci < cells.length; ci++) {
            if (ci === usedTenureIdx) continue;
            const ch = joinedColHeaders[ci] || "";
            if (/super\s*(?:senior|sr\.?)|80\+|annuali[sz]ed|non[-\s]?callable|\bexisting\b/i.test(ch)) continue;
            const vals = extractPctRatesFromText(cells[ci], allowBareRates);
            if (vals.length > 0) otherRates.push(vals[0]);
          }
          if (otherRates.length >= 2) {
            const r0 = otherRates[0];
            const r1 = otherRates[1];
            if (r1 >= r0 && (r1 - r0) <= 0.015) {
              genRate = r0;
              senRate = r1;
            } else if (r0 > r1 && (r0 - r1) <= 0.015) {
              senRate = r0;
              genRate = r1;
            } else {
              genRate = r0;
            }
          } else if (otherRates.length === 1) {
            if (isSeniorOnlyHeading) {
              senRate = otherRates[0];
            } else {
              genRate = otherRates[0];
            }
          }
        }

        if (genRate !== null || senRate !== null) {
          // If both General and Senior columns exist in the table, skip rows with blank Senior cell
          if (genColIdx !== -1 && senColIdx !== -1 && genRate !== null && senRate === null) {
            continue;
          }
          parsedRows.push({
            minDays: range.minDays,
            maxDays: range.maxDays,
            label: range.label,
            generalRate: genRate,
            seniorRate: senRate
          });
        }
      }

      if (parsedRows.length >= 3) {
        // If table only had General rates and footnote restricts senior extra rate to >= 1 year (e.g. Dhanlaxmi), fill senior accurately
        const normalizedRows = parsedRows.map(pr => {
          if (pr.generalRate !== null && pr.seniorRate === null && seniorRule.minDaysForSenior >= 365) {
            return {
              ...pr,
              seniorRate: pr.maxDays >= 365
                ? Number(Math.min(0.12, pr.generalRate + seniorRule.spread).toFixed(4))
                : pr.generalRate
            };
          }
          return pr;
        });
        const mergedProbe = mergeSlabList(normalizedRows, seniorRule.spread);
        const isComplete = hasCompleteTenureCoverage(mergedProbe);
        const isPlaus = isSlabListPlausible(mergedProbe, category).ok;
        const hasBothCols = parsedRows.some(r => r.generalRate !== null && r.seniorRate !== null);
        const isRetailHeading = /below\s*(?:rs\.?|₹)?\s*3\s*cr|less\s*than\s*(?:rs\.?|₹)?\s*3\s*cr|retail|domestic|term\s*deposit|fixed\s*deposit/i.test(`${bannerTexts.join(" ")} ${combinedCtx}`);
        const isCallableBonus = /\bcallable\b/i.test(`${bannerTexts.join(" ")} ${combinedCtx}`.replace(/non[-\s]?callable/gi, " "));
        const isStaleYear = /\b20(?:1\d|2[0-3])\b/.test(`${bannerTexts.join(" ")} ${combinedCtx}`);
        candidateGroups.push({
          score: parsedRows.length + (isComplete ? 100 : 0) + (isPlaus ? 50 : -120) + (hasBothCols ? 25 : 0) + (isRetailHeading ? 15 : 0) + (isCallableBonus ? 15 : 0) - (isStaleYear ? 60 : 0),
          isSeniorOnly: isSeniorOnlyHeading,
          rows: normalizedRows
        });
      }
    }

    if (candidateGroups.length === 0) return [];
    candidateGroups.sort((a, b) => b.score - a.score);

    const bestGrp = candidateGroups[0];
    const bestHasBoth = bestGrp.rows.some(r => r.generalRate !== null && r.seniorRate !== null);
    const mergedInputs = [...bestGrp.rows];
    if (!bestHasBoth) {
      const wantSen = bestGrp.rows.every(r => r.seniorRate === null);
      for (let i = 1; i < candidateGroups.length; i++) {
        const grp = candidateGroups[i];
        const hasWanted = wantSen
          ? (grp.isSeniorOnly && grp.rows.some(r => r.seniorRate !== null))
          : (!grp.isSeniorOnly && grp.rows.some(r => r.generalRate !== null));
        if (hasWanted) {
          mergedInputs.push(...grp.rows);
          break;
        }
      }
    }
    return mergeSlabList(mergedInputs, seniorRule.spread);
  }

  function extractSlabsFromPlainText(text, seniorSpreadHint = 0.005) {
    const clean = decodeBasicHtmlEntities(text);
    if (!clean) return [];

    // Detect explicit Senior Citizen spread footnote (e.g. "0.50% extra for Senior Citizen")
    let detectedSpread = seniorSpreadHint;
    const spreadMatch = clean.match(/(\d+(?:\.\d+)?)\s*%\s*(?:extra|additional)\s+for\s+(?:resident\s+)?senior\s+citizen/i);
    if (spreadMatch) {
      const sp = parseFloat(spreadMatch[1]) / 100;
      if (Number.isFinite(sp) && sp >= 0.0025 && sp <= 0.01) {
        detectedSpread = Number(sp.toFixed(4));
      }
    }

    const matches = [];
    const rangeRegex = /((?:from\s+|above\s+|up\s*to\s+|upto\s+|<\s*|less\s+than\s+|>\s*)?(?:\d+(?:\.\d+)?\s*(?:to|-|\u2013|\u2014)\s*)?\d+(?:\.\d+)?\s*(?:years?|yrs?|months?|mnths?|mths?|days?)(?:\s*(?:\d+(?:\.\d+)?\s*(?:months?|mnths?|days?)))?(?:\s*(?:to|-|–|—|and\s+up\s+to|up\s+to|upto)\s*(?:less\s+than\s+|below\s+|<\s*|up\s+to\s+|upto\s+)?\d+(?:\.\d+)?\s*(?:years?|yrs?|months?|mnths?|mths?|days?))?)/gi;
    let m;
    while ((m = rangeRegex.exec(clean)) !== null) {
      const leadCtx = clean.slice(Math.max(0, m.index - 80), m.index);
      if (/\b(?:margin|loan\s+against|residual\s+tenor|mclr|repo|lending\s*rate|base\s*rate|eblr|nrllr|hlrllr)\b/i.test(leadCtx)) {
        continue;
      }
      // Skip duplicate parenthetical aliases right after an already-matched tenure (e.g. "3 years 1 day (36 months 1 day)")
      if (/(?:years?|yrs?|months?|mnths?|mths?|days?)\s*\(\s*$/i.test(leadCtx)) {
        continue;
      }
      const range = parseTenureRange(m[1]);
      if (!range) continue;
      const tail = clean.slice(m.index + m[0].length, Math.min(clean.length, m.index + m[0].length + 64));
      const isMaximaRow = /\bmaxima\s*fd\b/i.test(`${m[0]} ${tail.slice(0, 32)}`);
      const labelOut = isMaximaRow && !/maxima/i.test(range.label) ? `${range.label} (Maxima FD)` : range.label;

      const rates = extractPctRatesFromText(tail).filter(r => r <= 0.0975);
      if (rates.length === 0) continue;

      // Never mistake an "Annualised Yield" / "Effective Yield" column for Senior Citizen rates
      const hdrCtx = clean.slice(Math.max(0, m.index - 1800), m.index);
      const recentHdr = hdrCtx.slice(-650);
      const hasYieldColWithoutSeniorCol =
        /annuali[sz]ed\s*yield|effective\s*yield/i.test(hdrCtx) &&
        !/\b(?:senior|sr\.?)\s*citizen[^\n.]{0,40}(?:rate|%|p\.a\.|roi)/i.test(recentHdr);

      const isSeniorMarketingSentence =
        rates.length === 1 &&
        /\b(?:resident\s+)?senior\s+citizens?\b/i.test(`${leadCtx} ${tail.slice(0, 60)}`) &&
        !/\b(?:general|regular|individuals?|nre|nro)\b/i.test(`${leadCtx} ${tail.slice(0, 60)}`);

      let genRate = isSeniorMarketingSentence ? null : rates[0];
      if (genRate !== null && genRate > 0.095) continue;

      let senRate = isSeniorMarketingSentence ? rates[0] : null;
      if (!isSeniorMarketingSentence && !hasYieldColWithoutSeniorCol && rates.length >= 2 && rates[1] >= rates[0] && (rates[1] - rates[0]) <= 0.015) {
        senRate = rates[1];
      }
      matches.push({
        minDays: range.minDays,
        maxDays: range.maxDays,
        label: labelOut,
        generalRate: genRate,
        seniorRate: senRate
      });
    }

    const merged = mergeSlabList(matches, detectedSpread);
    return merged.length >= 3 ? merged : [];
  }

  function extractTenureSlabsFromHtmlOrText(htmlOrText, bankObj = null) {
    const rawSpread = (
      bankObj &&
      typeof bankObj.senior_rate === "number" &&
      typeof bankObj.general_rate === "number" &&
      bankObj.senior_rate > bankObj.general_rate
    )
      ? Number((bankObj.senior_rate - bankObj.general_rate).toFixed(4))
      : 0.005;
    const seniorSpreadHint = (rawSpread >= 0.0025 && rawSpread <= 0.006) ? rawSpread : 0.005;

    const str = stripHtmlComments(htmlOrText);
    const category = (bankObj && bankObj.category) || "";
    const htmlSlabs = extractSlabsFromHtmlTables(str, seniorSpreadHint, category);
    if (htmlSlabs.length >= 3 && (hasCompleteTenureCoverage(htmlSlabs) || isSlabListPlausible(htmlSlabs, category).ok)) {
      return htmlSlabs;
    }

    const stripped = stripHtmlTagsSafe(
      str
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
    );
    const textSlabs = extractSlabsFromPlainText(stripped, seniorSpreadHint);
    if (textSlabs.length >= 3 && hasCompleteTenureCoverage(textSlabs) && !hasCompleteTenureCoverage(htmlSlabs)) {
      return textSlabs;
    }
    return htmlSlabs.length >= 3 ? htmlSlabs : textSlabs;
  }

  function selectApplicableSlabForTenure(slabs, elapsedDays, fdType, bankObj = null) {
    if (!Array.isArray(slabs) || slabs.length === 0) return null;
    const days = Math.max(1, Math.round(Number(elapsedDays) || 1));

    const valid = slabs
      .filter(s => s && typeof s.minDays === "number" && typeof s.maxDays === "number")
      .map(s => ({
        minDays: s.minDays,
        maxDays: s.maxDays,
        label: s.label || `${s.minDays}-${s.maxDays}d`,
        generalRate: normalizeRateDecimal(s.generalRate ?? s.general_rate),
        seniorRate: normalizeRateDecimal(s.seniorRate ?? s.senior_rate)
      }))
      .filter(s => s.generalRate !== null || s.seniorRate !== null);

    if (valid.length === 0) return null;

    let chosen = null;
    const enclosing = valid.filter(s => days >= s.minDays && days <= s.maxDays);
    if (enclosing.length > 0) {
      enclosing.sort((a, b) => (a.maxDays - a.minDays) - (b.maxDays - b.minDays));
      chosen = enclosing[0];
    } else {
      // Find closest preceding slab so boundary rounding (e.g. 181d vs 180d) picks nearest valid lower/adjacent slab
      const preceding = valid.filter(s => s.maxDays <= days).sort((a, b) => b.maxDays - a.maxDays);
      if (preceding.length > 0) {
        chosen = preceding[0];
      } else {
        const sortedAsc = [...valid].sort((a, b) => a.minDays - b.minDays);
        chosen = sortedAsc[0];
      }
    }

    const bankSpread = (
      bankObj &&
      typeof bankObj.senior_rate === "number" &&
      typeof bankObj.general_rate === "number" &&
      bankObj.senior_rate > bankObj.general_rate
    )
      ? Number((bankObj.senior_rate - bankObj.general_rate).toFixed(4))
      : 0.005;

    const gen = chosen.generalRate !== null
      ? chosen.generalRate
      : Number(Math.max(0.025, chosen.seniorRate - bankSpread).toFixed(4));
    const sen = chosen.seniorRate !== null
      ? chosen.seniorRate
      : Number(Math.min(0.12, gen + bankSpread).toFixed(4));

    let pickedRate = gen;
    if (fdType === "senior citizen FD") {
      pickedRate = sen;
    } else if (fdType === "NRO FD" && bankObj && typeof bankObj.nro_rate === "number" && typeof bankObj.general_rate === "number" && bankObj.general_rate > 0) {
      const ratio = bankObj.nro_rate / bankObj.general_rate;
      pickedRate = Number(Math.min(0.12, Math.max(0.025, gen * ratio)).toFixed(4));
    } else if (fdType === "NRI FD" && bankObj && typeof bankObj.nri_rate === "number" && typeof bankObj.general_rate === "number" && bankObj.general_rate > 0) {
      const ratio = bankObj.nri_rate / bankObj.general_rate;
      pickedRate = Number(Math.min(0.12, Math.max(0.025, gen * ratio)).toFixed(4));
    }

    return {
      cardRate: pickedRate,
      generalRate: gen,
      seniorRate: sen,
      minDays: chosen.minDays,
      maxDays: chosen.maxDays,
      slabLabel: chosen.label
    };
  }

  function selectBestSlabWithinMaxTenure(slabs, maxTenureDays, fdType, bankObj = null) {
    if (!Array.isArray(slabs) || slabs.length === 0) return null;
    const hasMaxCap = typeof maxTenureDays === "number" && Number.isFinite(maxTenureDays) && maxTenureDays > 0;
    const capDays = hasMaxCap ? Math.max(7, Math.round(maxTenureDays)) : null;

    const valid = slabs
      .filter(s => s && typeof s.minDays === "number" && typeof s.maxDays === "number")
      .map(s => ({
        minDays: s.minDays,
        maxDays: s.maxDays,
        label: s.label || `${s.minDays}-${s.maxDays}d`,
        generalRate: normalizeRateDecimal(s.generalRate ?? s.general_rate),
        seniorRate: normalizeRateDecimal(s.seniorRate ?? s.senior_rate)
      }))
      .filter(s => s.generalRate !== null || s.seniorRate !== null);

    if (valid.length === 0) return null;

    const nriFiltered = fdType === "NRI FD"
      ? valid.filter(s => s.maxDays >= 365)
      : valid;
    const basePool = nriFiltered.length > 0 ? nriFiltered : valid;

    let candidates = basePool;
    if (capDays !== null) {
      // Strictly prefer slabs whose upper bound fits within maxTenureDays; fall back to enclosing slabs starting <= maxTenureDays
      const strictlyWithin = basePool.filter(s => s.maxDays <= capDays);
      if (strictlyWithin.length > 0) {
        candidates = strictlyWithin;
      } else {
        const overlapping = basePool.filter(s => s.minDays <= capDays);
        if (overlapping.length > 0) {
          candidates = overlapping;
        } else {
          // Shortest available slab if user entered a max tenure below bank's minimum
          candidates = [[...basePool].sort((a, b) => a.minDays - b.minDays)[0]];
        }
      }
    }

    const bankSpread = (
      bankObj &&
      typeof bankObj.senior_rate === "number" &&
      typeof bankObj.general_rate === "number" &&
      bankObj.senior_rate > bankObj.general_rate
    )
      ? Number((bankObj.senior_rate - bankObj.general_rate).toFixed(4))
      : 0.005;

    const scoreCandidate = (c) => {
      const gen = c.generalRate !== null
        ? c.generalRate
        : Number(Math.max(0.025, c.seniorRate - bankSpread).toFixed(4));
      const sen = c.seniorRate !== null
        ? c.seniorRate
        : Number(Math.min(0.12, gen + bankSpread).toFixed(4));
      let pickedRate = gen;
      if (fdType === "senior citizen FD") {
        pickedRate = sen;
      } else if (fdType === "NRO FD" && bankObj && typeof bankObj.nro_rate === "number" && typeof bankObj.general_rate === "number" && bankObj.general_rate > 0) {
        const ratio = bankObj.nro_rate / bankObj.general_rate;
        pickedRate = Number(Math.min(0.12, Math.max(0.025, gen * ratio)).toFixed(4));
      } else if (fdType === "NRI FD" && bankObj && typeof bankObj.nri_rate === "number" && typeof bankObj.general_rate === "number" && bankObj.general_rate > 0) {
        const ratio = bankObj.nri_rate / bankObj.general_rate;
        pickedRate = Number(Math.min(0.12, Math.max(0.025, gen * ratio)).toFixed(4));
      }
      return { slab: c, cardRate: pickedRate, generalRate: gen, seniorRate: sen };
    };

    const scored = candidates.map(scoreCandidate).sort((a, b) => {
      if (Math.abs(b.cardRate - a.cardRate) > 1e-6) return b.cardRate - a.cardRate;
      return a.slab.minDays - b.slab.minDays;
    });
    const best = scored[0];
    // For unconstrained best_overall picks, preserve an official bank's verified peak rate (e.g. PDF-only Maxima FD slab) when missing from tenure_slabs
    if (capDays === null && bankObj && !/aggregator/i.test(String(bankObj.rate_source || ""))) {
      const peakGen = normalizeRateDecimal(bankObj.general_rate);
      const peakSen = normalizeRateDecimal(bankObj.senior_rate);
      const peakNro = normalizeRateDecimal(bankObj.nro_rate);
      const peakNri = normalizeRateDecimal(bankObj.nri_rate);
      const peakCatRate = fdType === "senior citizen FD"
        ? peakSen
        : (fdType === "NRO FD" ? (peakNro ?? peakGen) : (fdType === "NRI FD" ? (peakNri ?? peakGen) : peakGen));
      if (peakCatRate !== null && peakCatRate > best.cardRate + 0.0001) {
        const parsedPeak = bankObj.tenure ? parseTenureRange(bankObj.tenure) : null;
        return {
          cardRate: peakCatRate,
          generalRate: peakGen ?? best.generalRate,
          seniorRate: peakSen ?? best.seniorRate,
          minDays: parsedPeak ? parsedPeak.minDays : best.slab.minDays,
          maxDays: parsedPeak ? parsedPeak.maxDays : best.slab.maxDays,
          slabLabel: bankObj.tenure || best.slab.label
        };
      }
    }
    return {
      cardRate: best.cardRate,
      generalRate: best.generalRate,
      seniorRate: best.seniorRate,
      minDays: best.slab.minDays,
      maxDays: capDays !== null ? Math.min(best.slab.maxDays, capDays) : best.slab.maxDays,
      slabLabel: best.slab.label
    };
  }

  function estimateRbiCurveRateForTenure(elapsedDays, bankObj = null, fdType = "senior citizen FD", contractedRate = 0.07) {
    const days = Math.max(1, Math.round(Number(elapsedDays) || 1));
    let peakRate = typeof contractedRate === "number" && contractedRate > 0 ? contractedRate : 0.07;

    if (bankObj) {
      let bankPeak = bankObj.general_rate;
      if (fdType === "senior citizen FD" && typeof bankObj.senior_rate === "number") {
        bankPeak = bankObj.senior_rate;
      } else if (fdType === "NRI FD" && typeof bankObj.nri_rate === "number") {
        bankPeak = bankObj.nri_rate;
      }
      if (typeof bankPeak === "number" && bankPeak >= 0.03 && bankPeak <= 0.12) {
        peakRate = bankPeak;
      }
    }

    const curve = [
      { maxDays: 14, ratio: 0.46, label: "7–14 days" },
      { maxDays: 45, ratio: 0.51, label: "15–45 days" },
      { maxDays: 90, ratio: 0.64, label: "46–90 days" },
      { maxDays: 179, ratio: 0.72, label: "91–179 days" },
      { maxDays: 270, ratio: 0.81, label: "180–270 days" },
      { maxDays: 364, ratio: 0.86, label: "271–364 days" },
      { maxDays: 729, ratio: 0.95, label: "1 yr to < 2 yrs" },
      { maxDays: 1095, ratio: 0.98, label: "2 yrs to 3 yrs" },
      { maxDays: 3650, ratio: 0.94, label: "3+ yrs" }
    ];

    const bracket = curve.find(b => days <= b.maxDays) || curve[curve.length - 1];
    const minFloor = fdType === "senior citizen FD" ? 0.035 : 0.03;
    const raw = Math.max(minFloor, Math.min(peakRate, peakRate * bracket.ratio));
    const rounded = Number((Math.round(raw * 2000) / 2000).toFixed(4)); // Nearest 0.05%

    return {
      cardRate: rounded,
      slabLabel: bracket.label
    };
  }

  function hasTenureSpanGaps(slabs) {
    if (!Array.isArray(slabs) || slabs.length < 5) return true;
    const valid = slabs
      .filter(s => s && typeof s.minDays === "number" && typeof s.maxDays === "number")
      .sort((a, b) => a.minDays - b.minDays);
    if (valid.length < 5) return true;
    if (valid[0].minDays > 45) return true;
    let maxCovered = valid[0].maxDays;
    for (let i = 1; i < valid.length; i++) {
      if (valid[i].minDays - maxCovered > 120) return true;
      if (valid[i].maxDays > maxCovered) maxCovered = valid[i].maxDays;
    }
    if (maxCovered < 1825) return true;
    return false;
  }

  function hasCompleteTenureCoverage(slabs) {
    if (!Array.isArray(slabs) || slabs.length < 5) return false;
    const hasShort = slabs.some(s => typeof s.minDays === "number" && s.minDays <= 45);
    const hasLong = slabs.some(s => typeof s.maxDays === "number" && s.maxDays >= 1095);
    return hasShort && hasLong;
  }

  function resolvePrematureRateDetails(options) {
    const {
      bankObj = null,
      elapsedDays = 1,
      fdType = "senior citizen FD",
      contractedRate = 0,
      liveResult = null
    } = options || {};

    const days = Math.max(1, Math.round(Number(elapsedDays) || 1));
    const contracted = (typeof contractedRate === "number" && contractedRate > 0) ? contractedRate : 0;

    if ((fdType === "NRI FD" && days < 365) || days < 7) {
      return {
        cardRateForElapsed: 0,
        appliedBaseRate: 0,
        wasCappedByContracted: false,
        forfeitsElapsedInterest: true,
        slabLabel: days < 7 ? "< 7 days (0% RBI Rule)" : "NRE < 1 year (0% RBI Rule)",
        source: "RBI Minimum Tenure Rule",
        sourceUrl: (bankObj && bankObj.rate_url) || ""
      };
    }

    if (liveResult && typeof liveResult.cardRateForElapsed === "number" && liveResult.cardRateForElapsed >= 0.025) {
      const cardRate = liveResult.cardRateForElapsed;
      const appliedBase = contracted > 0 ? Math.min(contracted, cardRate) : cardRate;
      return {
        cardRateForElapsed: cardRate,
        appliedBaseRate: appliedBase,
        wasCappedByContracted: contracted > 0 && cardRate > contracted + 0.0001,
        forfeitsElapsedInterest: false,
        slabLabel: liveResult.slabLabel || `${days}d slab`,
        source: liveResult.source || "Live Bank Extraction",
        sourceUrl: liveResult.sourceUrl || (bankObj && bankObj.rate_url) || ""
      };
    }

    const storedSlabs = bankObj && Array.isArray(bankObj.tenure_slabs) ? bankObj.tenure_slabs : [];
    const matchedStored = selectApplicableSlabForTenure(storedSlabs, days, fdType, bankObj);
    if (matchedStored) {
      const appliedBase = contracted > 0 ? Math.min(contracted, matchedStored.cardRate) : matchedStored.cardRate;
      return {
        cardRateForElapsed: matchedStored.cardRate,
        appliedBaseRate: appliedBase,
        wasCappedByContracted: contracted > 0 && matchedStored.cardRate > contracted + 0.0001,
        forfeitsElapsedInterest: false,
        slabLabel: matchedStored.slabLabel,
        source: "Daily Verified Slab",
        sourceUrl: (bankObj && bankObj.rate_url) || ""
      };
    }

    const est = estimateRbiCurveRateForTenure(days, bankObj, fdType, contracted);
    const appliedBase = contracted > 0 ? Math.min(contracted, est.cardRate) : est.cardRate;
    return {
      cardRateForElapsed: est.cardRate,
      appliedBaseRate: appliedBase,
      wasCappedByContracted: contracted > 0 && est.cardRate > contracted + 0.0001,
      forfeitsElapsedInterest: false,
      slabLabel: `${est.slabLabel} (Est.)`,
      source: "Estimated RBI Tenure Curve",
      sourceUrl: (bankObj && bankObj.rate_url) || ""
    };
  }

  return {
    stripHtmlComments,
    stripHtmlTagsSafe,
    normalizeRateDecimal,
    decodeBasicHtmlEntities,
    parseDurationExprToDays,
    parseTenureRange,
    isBulkOrNonRetailRow,
    isSlabListPlausible,
    extractSlabsFromHtmlTables,
    extractTenureSlabsFromHtmlOrText,
    mergeSlabList,
    hasTenureSpanGaps,
    hasCompleteTenureCoverage,
    selectApplicableSlabForTenure,
    selectBestSlabWithinMaxTenure,
    estimateRbiCurveRateForTenure,
    resolvePrematureRateDetails
  };
});
