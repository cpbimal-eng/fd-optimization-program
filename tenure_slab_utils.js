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
    const clean = decodeBasicHtmlEntities(expr).toLowerCase();
    if (!clean) return null;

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

  function parseTenureRange(rawText) {
    let clean = decodeBasicHtmlEntities(rawText)
      .replace(/\([^)]*\)/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean || clean.length > 90) return null;

    if (!/\b(days?|months?|mnths?|mths?|years?|yrs?|weeks?)\b/i.test(clean)) {
      return null;
    }

    // Inherit right-hand unit when left side omits it (e.g. "7 - 14 days", "180 to 270 days", "1 - 2 years")
    clean = clean.replace(
      /^(\d+(?:\.\d+)?)\s*(?:to|-|–|—)\s*(\d+(?:\.\d+)?)\s*(years?|yrs?|months?|mnths?|mths?|weeks?|days?)\b/i,
      "$1 $3 to $2 $3"
    );

    const durationPart = "(?:\\d+(?:\\.\\d+)?\\s*(?:years?|yrs?|months?|mnths?|mths?|weeks?|days?)(?:\\s*(?:and|,)?\\s*\\d+(?:\\.\\d+)?\\s*(?:months?|mnths?|mths?|days?))?)";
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

  function extractPctRatesFromText(text) {
    const matches = [...String(text || "").matchAll(/\b([2-9](?:\.\d{1,2})?|1[0-2](?:\.\d{1,2})?)\s*%/g)];
    return matches
      .map(m => normalizeRateDecimal(m[1]))
      .filter(v => v !== null);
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
          seniorRate: resolvedSen
        });
      } else {
        if (gen !== null) existing.generalRate = gen;
        if (sen !== null) existing.seniorRate = sen;
        if (existing.seniorRate < existing.generalRate) {
          existing.seniorRate = existing.generalRate;
        }
        if (s.label && s.label.length < existing.label.length) {
          existing.label = String(s.label).slice(0, 72);
        }
      }
    }

    return [...byKey.values()].sort((a, b) => {
      if (a.minDays !== b.minDays) return a.minDays - b.minDays;
      return (a.maxDays - a.minDays) - (b.maxDays - b.minDays);
    });
  }

  function extractSlabsFromHtmlTables(html, seniorSpreadHint = 0.005) {
    const rawHtml = String(html || "");
    if (!/<table[\s>]/i.test(rawHtml)) return [];

    const tableRe = /<table[^>]*>([\s\S]*?)<\/table>/gi;
    const candidateGroups = [];
    let tm;

    while ((tm = tableRe.exec(rawHtml)) !== null) {
      const tableHtml = tm[1];
      const beforeRaw = rawHtml.slice(Math.max(0, tm.index - 450), tm.index);
      const contextHeading = decodeBasicHtmlEntities(
        beforeRaw.replace(/<[^>]+>/g, " ")
      ).slice(-260).toLowerCase();

      const tablePlain = decodeBasicHtmlEntities(tableHtml.replace(/<[^>]+>/g, " ")).toLowerCase();
      const combinedCtx = `${contextHeading} ${tablePlain.slice(0, 260)}`;

      // Skip bulk, non-callable, FCNR, RFC, or tax-only irrelevant tables
      if (/(non[-\s]?callable|without premature|bulk deposit|>=?\s*(?:rs\.?|₹)?\s*3\s*cr|above\s*(?:rs\.?|₹)?\s*3\s*cr|fcnr|rfc\b)/i.test(combinedCtx)) {
        continue;
      }

      const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
      const rows = [];
      let rm;
      while ((rm = rowRe.exec(tableHtml)) !== null) {
        const cellRe = /<(?:td|th)[^>]*>([\s\S]*?)<\/(?:td|th)>/gi;
        const cells = [];
        let cm;
        while ((cm = cellRe.exec(rm[1])) !== null) {
          cells.push(decodeBasicHtmlEntities(cm[1].replace(/<[^>]+>/g, " ")));
        }
        if (cells.length >= 2) rows.push(cells);
      }

      if (rows.length < 2) continue;

      let genColIdx = -1;
      let senColIdx = -1;
      let tenureColIdx = 0;

      const headerRow = rows[0].map(c => c.toLowerCase());
      for (let c = 0; c < headerRow.length; c++) {
        const h = headerRow[c];
        if (/tenure|period|maturity|slab|duration/i.test(h)) {
          tenureColIdx = c;
        }
        if (/super\s*senior|80\+|80 years/i.test(h)) {
          continue;
        }
        if (/senior/i.test(h)) {
          if (senColIdx === -1) senColIdx = c;
        } else if (/general|regular|public|normal|domestic|rate|interest|p\.a/i.test(h) && !/tenure|period/i.test(h)) {
          if (genColIdx === -1) genColIdx = c;
        }
      }

      const isSeniorOnlyHeading = /senior\s*citizen/i.test(combinedCtx) && !/general|regular|public/i.test(combinedCtx);
      const isNreOrFcy = /\b(nre|fcnr|rfc)\b/i.test(combinedCtx) && !/domestic/i.test(combinedCtx);
      if (isNreOrFcy) continue;

      const parsedRows = [];
      for (const cells of rows) {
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
          const vals = extractPctRatesFromText(cells[genColIdx]);
          if (vals.length > 0) genRate = vals[0];
        }
        if (senColIdx !== -1 && senColIdx !== usedTenureIdx && cells[senColIdx]) {
          const vals = extractPctRatesFromText(cells[senColIdx]);
          if (vals.length > 0) senRate = vals[0];
        }

        if (genRate === null && senRate === null) {
          const otherRates = [];
          for (let ci = 0; ci < cells.length; ci++) {
            if (ci === usedTenureIdx) continue;
            const vals = extractPctRatesFromText(cells[ci]);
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
        const hasBothCols = parsedRows.some(r => r.generalRate !== null && r.seniorRate !== null);
        const isRetailHeading = /below\s*(?:rs\.?|₹)?\s*3\s*cr|less\s*than\s*(?:rs\.?|₹)?\s*3\s*cr|retail|domestic/i.test(combinedCtx);
        candidateGroups.push({
          score: parsedRows.length + (hasBothCols ? 20 : 0) + (isRetailHeading ? 15 : 0),
          rows: parsedRows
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
          ? grp.rows.some(r => r.seniorRate !== null)
          : grp.rows.some(r => r.generalRate !== null);
        if (hasWanted) {
          mergedInputs.push(...grp.rows);
          break;
        }
      }
    }
    return mergeSlabList(mergedInputs, seniorSpreadHint);
  }

  function extractSlabsFromPlainText(text, seniorSpreadHint = 0.005) {
    const clean = decodeBasicHtmlEntities(text);
    if (!clean) return [];

    const matches = [];
    const rangeRegex = /((?:from\s+|above\s+|up\s*to\s+|upto\s+|<\s*|less\s+than\s+|>\s*)?\d+(?:\.\d+)?\s*(?:years?|yrs?|months?|mnths?|mths?|days?)(?:\s*(?:\d+(?:\.\d+)?\s*(?:months?|mnths?|days?)))?(?:\s*(?:to|-|–|—|and\s+up\s+to|up\s+to|upto)\s*(?:less\s+than\s+|below\s+|<\s*|up\s+to\s+|upto\s+)?\d+(?:\.\d+)?\s*(?:years?|yrs?|months?|mnths?|mths?|days?))?)/gi;
    let m;
    while ((m = rangeRegex.exec(clean)) !== null) {
      const range = parseTenureRange(m[1]);
      if (!range) continue;
      const tail = clean.slice(m.index + m[0].length, Math.min(clean.length, m.index + m[0].length + 48));
      const rates = extractPctRatesFromText(tail);
      if (rates.length === 0) continue;
      let genRate = rates[0];
      let senRate = null;
      if (rates.length >= 2 && rates[1] >= rates[0] && (rates[1] - rates[0]) <= 0.015) {
        senRate = rates[1];
      }
      matches.push({
        minDays: range.minDays,
        maxDays: range.maxDays,
        label: range.label,
        generalRate: genRate,
        seniorRate: senRate
      });
    }

    const merged = mergeSlabList(matches, seniorSpreadHint);
    return merged.length >= 3 ? merged : [];
  }

  function extractTenureSlabsFromHtmlOrText(htmlOrText, bankObj = null) {
    const seniorSpreadHint = (
      bankObj &&
      typeof bankObj.senior_rate === "number" &&
      typeof bankObj.general_rate === "number" &&
      bankObj.senior_rate > bankObj.general_rate
    )
      ? Number((bankObj.senior_rate - bankObj.general_rate).toFixed(4))
      : 0.005;

    const str = String(htmlOrText || "");
    const htmlSlabs = extractSlabsFromHtmlTables(str, seniorSpreadHint);
    if (htmlSlabs.length >= 3) return htmlSlabs;

    const stripped = str
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    return extractSlabsFromPlainText(stripped, seniorSpreadHint);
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

  function hasCompleteTenureCoverage(slabs) {
    if (!Array.isArray(slabs) || slabs.length < 5) return false;
    const hasShort = slabs.some(s => typeof s.minDays === "number" && s.minDays <= 90);
    const hasLong = slabs.some(s => typeof s.maxDays === "number" && s.maxDays >= 365);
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
    normalizeRateDecimal,
    decodeBasicHtmlEntities,
    parseDurationExprToDays,
    parseTenureRange,
    extractTenureSlabsFromHtmlOrText,
    mergeSlabList,
    hasCompleteTenureCoverage,
    selectApplicableSlabForTenure,
    estimateRbiCurveRateForTenure,
    resolvePrematureRateDetails
  };
});
