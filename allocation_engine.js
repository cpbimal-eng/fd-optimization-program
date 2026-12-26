/**
 * Dynamic FD Allocation Engine — Three Investment Strategies
 * Modular, data-driven allocation calculator implementing:
 *   1. Safe (Capital Preservation)
 *   2. Balanced (Safety & Returns)
 *   3. High-Risk, High-Return (Return Optimisation)
 *
 * All allocations are computed dynamically from actual RBI_ALL_BANKS data,
 * configurable scoring weights, eligibility floors, DICGC ₹5L limits, and
 * iterative water-filling math. Zero predefined percentages or fixed splits.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.DynamicAllocationEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DICGC_LIMIT_PER_CAPACITY = 500000;
  const DEFAULT_MIN_BOOKING = 1000;
  const SPLIT_ROUND_UNIT = 5000;
  const RATE_ANCHOR_MIN = 0.045;
  const RATE_ANCHOR_MAX = 0.095;
  const DSIB_KEYWORDS = ["state bank of india", "hdfc bank", "icici bank"];

  function isDsibBankName(name) {
    const lower = String(name || "").trim().toLowerCase();
    return DSIB_KEYWORDS.some(k => lower.includes(k));
  }

  // Independently configurable scoring & risk-limit models (weights sum to 1.00)
  const STRATEGY_CONFIGS = {
    safe: {
      key: "safe",
      index: 0,
      label: "Safe — Capital Preservation",
      shortLabel: "🛡️ Safe",
      safetyPriority: "Highest",
      returnPriority: "Lower",
      objective: "Protect invested capital and maximize DICGC-insured safety while earning reasonable FD returns.",
      riskNotice: "Prioritises highest-rated, financially strong banks (incl. RBI D-SIB stability bonus), max 40% Small Finance Bank share when non-SFBs exist, and strict ₹5,00,000 DICGC protection per depositor capacity per insured bank (including accrued interest).",
      weights: {
        financialStrength: 0.35,
        creditRating: 0.30,
        dicgcProtection: 0.20,
        fdRate: 0.10,
        penalty: 0.05
      },
      dsibBonus: 6,
      maxSfbPortfolioShare: 0.40,
      scoreExponent: 2.2,
      minStrengthScore: 68,
      minRatingScore: 70, // At least CRISIL A+ / equivalent
      minCarPercent: 14.0,
      maxGnpaPercent: 5.0,
      requireRatingData: false,
      allowUninsuredAboveDicgc: false,
      capMultipliers: {
        // Maximum multiple of DICGC capacity per bank before forcing spillover
        strongPublic: 1.0,
        strongPrivate: 1.0,
        strongSfb: 1.0,
        weakBank: 1.0
      },
      maxSingleBankShareWhenOverDicgc: 0.25
    },
    balanced: {
      key: "balanced",
      index: 1,
      label: "Balanced — Safety & Returns",
      shortLabel: "⚖️ Balanced",
      safetyPriority: "High",
      returnPriority: "Medium",
      objective: "Achieve a balanced mix of financial strength, DICGC protection, competitive FD interest rates, and diversification.",
      riskNotice: "Balances bank strength, credit ratings, DICGC protection, premature closure penalties, and competitive FD rates (max 60% SFB share when non-SFBs exist). Strong well-rated banks may carry moderate exposure above ₹5,00,000; weaker banks stay strictly ₹5,00,000-capped.",
      weights: {
        financialStrength: 0.25,
        creditRating: 0.20,
        dicgcProtection: 0.15,
        fdRate: 0.30,
        penalty: 0.10
      },
      dsibBonus: 3,
      maxSfbPortfolioShare: 0.60,
      scoreExponent: 2.0,
      minStrengthScore: 62,
      minRatingScore: 65,
      minCarPercent: 12.5,
      maxGnpaPercent: 5.5,
      requireRatingData: false,
      allowUninsuredAboveDicgc: true,
      capMultipliers: {
        strongPublic: 2.5,
        strongPrivate: 1.8,
        strongSfb: 1.5,
        weakBank: 1.0
      },
      maxSingleBankShareWhenOverDicgc: 0.35
    },
    high_risk: {
      key: "high_risk",
      index: 2,
      label: "High-Risk, High-Return — Return Optimisation",
      shortLabel: "🚀 High-Risk, High-Return",
      safetyPriority: "Lower relative priority",
      returnPriority: "Highest",
      objective: "Improve potential FD interest income and maturity value while retaining minimum financial safety safeguards and bank exposure limits.",
      riskNotice: "⚠️ Higher-Risk Disclosure: This strategy gives greater weight to competitive FD interest rates (max 85% SFB share when non-SFBs exist) and may place larger uninsured amounts above the ₹5,00,000 DICGC limit per capacity. It does NOT guarantee higher actual returns or protection against every possible loss. Banks failing minimum safety thresholds are still excluded.",
      weights: {
        financialStrength: 0.10,
        creditRating: 0.10,
        dicgcProtection: 0.05,
        fdRate: 0.65,
        penalty: 0.10
      },
      dsibBonus: 0,
      maxSfbPortfolioShare: 0.85,
      scoreExponent: 3.0,
      minStrengthScore: 55,
      minRatingScore: 60,
      minCarPercent: 11.5,
      maxGnpaPercent: 7.0,
      requireRatingData: false,
      allowUninsuredAboveDicgc: true,
      capMultipliers: {
        strongPublic: 5.0,
        strongPrivate: 3.5,
        strongSfb: 2.5,
        weakBank: 1.0
      },
      maxSingleBankShareWhenOverDicgc: 0.45
    }
  };

  const RATING_SCORE_MAP = {
    "CRISIL AAA": 100, "ICRA AAA": 100, "CARE AAA": 100, "IND AAA": 100, "AAA": 100,
    "CRISIL AA+": 92, "ICRA AA+": 92, "CARE AA+": 92, "IND AA+": 92, "AA+": 92,
    "CRISIL AA": 85, "ICRA AA": 85, "CARE AA": 85, "IND AA": 85, "AA": 85,
    "CRISIL AA-": 78, "ICRA AA-": 78, "CARE AA-": 78, "IND AA-": 78, "AA-": 78,
    "CRISIL A+": 70, "ICRA A+": 70, "CARE A+": 70, "IND A+": 70, "A+": 70,
    "CRISIL A": 63, "ICRA A": 63, "CARE A": 63, "IND A": 63, "A": 63,
    "CRISIL A-": 56, "ICRA A-": 56, "CARE A-": 56, "IND A-": 56, "A-": 56,
    "CRISIL BBB+": 48, "BBB+": 48,
    "CRISIL BBB": 42, "BBB": 42
  };

  function normalizeStrategyKey(mode) {
    const m = String(mode || "").trim().toLowerCase();
    if (m === "high_risk" || m === "high-risk" || m === "high" || m === "2") return "high_risk";
    if (m === "balanced" || m === "partial_risk" || m === "partial" || m === "1") return "balanced";
    return "safe";
  }

  function parseRatingInfo(bankObj) {
    const raw = String((bankObj && (bankObj.crisil_rating || bankObj.credit_rating || bankObj.rating)) || "").trim();
    if (!raw || /^(n\/a|na|not\s*available|unknown|—|-)$/i.test(raw)) {
      return { label: "Not Available", available: false, score: 50 };
    }
    const upper = raw.toUpperCase().replace(/\s+/g, " ");
    let score = RATING_SCORE_MAP[upper];
    if (score === undefined) {
      const m = upper.match(/\b(AAA|AA\+|AA-|AA|A\+|A-|A|BBB\+|BBB)\b/);
      score = m ? (RATING_SCORE_MAP[m[1]] || 50) : 50;
    }
    return { label: raw, available: true, score };
  }

  function parsePenaltyPercent(bankObj, fdType = "senior citizen FD") {
    const raw = String((bankObj && bankObj.penalty) || "").trim();
    if (!raw || /^(n\/a|na|not\s*available|unknown|—|-)$/i.test(raw)) {
      return { label: "Not Available", available: false, penaltyPct: null, score: 50 };
    }
    const lower = raw.toLowerCase();
    const isSeniorFd = String(fdType || "").toLowerCase().includes("senior");
    const seniorOnlyWaiver = /\bsr\.?\s*citizen|\bsenior\b/i.test(lower);
    if (/\b0(?:\.0+)?\s*%|\bnil\b|\bzero\b|\bno\s*penalty\b/.test(lower)) {
      if (seniorOnlyWaiver && !isSeniorFd) {
        return { label: `${raw} (standard 1.00% for non-senior)`, available: true, penaltyPct: 1.0, score: 60 };
      }
      return { label: raw, available: true, penaltyPct: 0, score: 100 };
    }
    const pctMatches = [...raw.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map(m => parseFloat(m[1])).filter(Number.isFinite);
    if (pctMatches.length === 0) return { label: raw, available: true, penaltyPct: null, score: 55 };
    const pct = pctMatches.reduce((s, v) => s + v, 0) / pctMatches.length;
    const score = Math.max(0, Math.min(100, Math.round(100 - pct * 40)));
    return { label: raw, available: true, penaltyPct: pct, score };
  }

  function evaluateBankData(bankObj, fdType = "senior citizen FD") {
    const name = String((bankObj && (bankObj.name || bankObj.bank)) || "").trim();
    const category = String((bankObj && bankObj.category) || "Commercial Bank");
    const catLower = category.toLowerCase();
    const isSfb = catLower.includes("small finance") || name.toLowerCase().includes("small finance");
    const isPublic = catLower.includes("public sector");
    const isDsib = isDsibBankName(name);
    const ratingInfo = parseRatingInfo(bankObj);
    const penaltyInfo = parsePenaltyPercent(bankObj, fdType);

    const hasCar = typeof bankObj.car_percent === "number" && !Number.isNaN(bankObj.car_percent);
    const hasGnpa = typeof bankObj.gnpa_percent === "number" && !Number.isNaN(bankObj.gnpa_percent);
    const car = hasCar ? bankObj.car_percent : null;
    const gnpa = hasGnpa ? bankObj.gnpa_percent : null;

    const dicgcRaw = String((bankObj && bankObj.dicgc) || "").trim();
    const dicgcEligible = dicgcRaw ? !/^no\b/i.test(dicgcRaw) : false;
    const dicgcLabel = dicgcRaw || "Not Available";

    const missingFields = [];
    if (!ratingInfo.available) missingFields.push("Credit Rating");
    if (!hasCar) missingFields.push("CAR %");
    if (!hasGnpa) missingFields.push("GNPA %");
    if (!penaltyInfo.available) missingFields.push("Premature Penalty");
    if (!dicgcRaw) missingFields.push("DICGC Status");

    // Financial strength score strictly derived from real available indicators (never awards artificial bonus for missing data)
    let strengthParts = [];
    if (ratingInfo.available) strengthParts.push({ w: 0.45, v: ratingInfo.score });
    else strengthParts.push({ w: 0.45, v: 45 }); // Conservative neutral-low score when missing

    if (hasCar) {
      const carScore = Math.max(0, Math.min(100, (car - 8) * 6.5));
      strengthParts.push({ w: 0.30, v: carScore });
    } else {
      strengthParts.push({ w: 0.30, v: 45 });
    }

    if (hasGnpa) {
      const gnpaScore = Math.max(0, Math.min(100, 100 - gnpa * 14));
      strengthParts.push({ w: 0.25, v: gnpaScore });
    } else {
      strengthParts.push({ w: 0.25, v: 45 });
    }

    const strengthScore = Math.round(strengthParts.reduce((s, p) => s + p.w * p.v, 0) * 10) / 10;
    const isStrongTier = ratingInfo.available && ratingInfo.score >= 76 && hasGnpa && gnpa < 4.0 && hasCar && car >= 14.0;

    const minBooking = typeof bankObj.min_booking === "number" && bankObj.min_booking > 0 ? bankObj.min_booking : DEFAULT_MIN_BOOKING;
    const maxBooking = typeof bankObj.max_booking === "number" && bankObj.max_booking > 0 ? bankObj.max_booking : Infinity;

    return {
      name,
      category,
      isSfb,
      isPublic,
      isPrivate: !isSfb && !isPublic,
      isDsib,
      ratingInfo,
      car,
      gnpa,
      hasCar,
      hasGnpa,
      penaltyInfo,
      dicgcEligible,
      dicgcLabel,
      strengthScore,
      isStrongTier,
      missingFields,
      minBooking,
      maxBooking,
      raw: bankObj
    };
  }

  function defaultComputeInterest(principal, nominalRate, tenureDays, payoutFreq) {
    const p = Number(principal) || 0;
    const r = Number(nominalRate) || 0;
    const days = Math.max(1, Number(tenureDays) || 365);
    const years = days / 365;
    if (p <= 0 || r <= 0) return { interest: 0, maturityValue: p };
    const f = String(payoutFreq || "End of the tenure").toLowerCase();
    if (f.includes("monthly")) {
      const eff = 12 * (Math.pow(1 + r / 4, 1 / 3) - 1);
      const interest = p * eff * years;
      return { interest, maturityValue: p + interest };
    }
    if (f.includes("quarterly")) {
      const interest = p * r * years;
      return { interest, maturityValue: p + interest };
    }
    if (f.includes("half")) {
      const eff = 2 * (Math.pow(1 + r / 4, 2) - 1);
      const interest = p * eff * years;
      return { interest, maturityValue: p + interest };
    }
    if (f.includes("annual")) {
      const eff = Math.pow(1 + r / 4, 4) - 1;
      const interest = p * eff * years;
      return { interest, maturityValue: p + interest };
    }
    const maturityValue = p * Math.pow(1 + r / 4, 4 * years);
    return { interest: maturityValue - p, maturityValue };
  }

  function getAccruedExposureFraction(payoutFreq, tenureDays) {
    const f = String(payoutFreq || "End of the tenure").toLowerCase();
    const days = Math.max(1, Number(tenureDays) || 365);
    if (f.includes("monthly")) return Math.min(1, 31 / days);
    if (f.includes("quarterly")) return Math.min(1, 92 / days);
    if (f.includes("half")) return Math.min(1, 183 / days);
    if (f.includes("annual") || f.includes("yearly")) return Math.min(1, 365 / days);
    return 1;
  }

  function getDicgcRemainingPrincipalAndCap(ev, dicgcCapacityPerBank, existingDepositAmt, cfg, totalInvestment, safeInterestFactor = 1) {
    const existing = Math.max(0, Number(existingDepositAmt) || 0);
    const insuredCapTotal = ev.dicgcEligible ? dicgcCapacityPerBank : 0;
    const insuredRemaining = Math.max(0, insuredCapTotal - existing);

    let tierKey = "weakBank";
    if (ev.isStrongTier) {
      tierKey = ev.isPublic ? "strongPublic" : (ev.isSfb ? "strongSfb" : "strongPrivate");
    }
    const mult = cfg.capMultipliers[tierKey] || 1.0;

    let maxTotalExposure;
    let availableCap;
    if (!cfg.allowUninsuredAboveDicgc) {
      maxTotalExposure = insuredCapTotal;
      const factor = Number.isFinite(safeInterestFactor) && safeInterestFactor > 1 ? safeInterestFactor : 1;
      const rawSafePrincipal = Math.max(0, (insuredRemaining - 0.5) / factor);
      const safePrincipal = rawSafePrincipal >= 10000
        ? Math.floor(rawSafePrincipal / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
        : Math.floor(rawSafePrincipal);
      availableCap = Math.max(0, Math.min(ev.maxBooking, safePrincipal));
    } else {
      const multCap = insuredCapTotal > 0 ? insuredCapTotal * mult : Math.max(DICGC_LIMIT_PER_CAPACITY, totalInvestment * 0.2);
      const shareCap = totalInvestment > insuredCapTotal
        ? Math.max(insuredCapTotal, Math.round(totalInvestment * cfg.maxSingleBankShareWhenOverDicgc))
        : insuredCapTotal;
      maxTotalExposure = ev.isStrongTier ? Math.max(multCap, shareCap) : insuredCapTotal;
      availableCap = Math.max(0, Math.min(ev.maxBooking, maxTotalExposure - existing));
    }

    return { insuredCapTotal, existing, insuredRemaining, maxTotalExposure, availableCap };
  }

  function allocateForStrategy(strategyKey, params) {
    const key = normalizeStrategyKey(strategyKey);
    const cfg = STRATEGY_CONFIGS[key];
    const totalInvestment = Math.max(0, Math.round(Number(params.totalInvestment) || 0));
    const tenureDays = Math.max(1, Math.round(Number(params.tenureDays) || 365));
    const fdType = String(params.fdType || "senior citizen FD");
    const payoutFreq = String(params.payoutFrequency || "End of the tenure");
    const holderCapacities = Math.max(1, Math.round(Number(params.holderCapacities) || 1));
    const dicgcCapacityPerBank = DICGC_LIMIT_PER_CAPACITY * holderCapacities;
    const rawExistingByBank = (params.existingDepositsByBank && typeof params.existingDepositsByBank === "object")
      ? params.existingDepositsByBank
      : {};
    const existingByBank = {};
    Object.entries(rawExistingByBank).forEach(([k, v]) => {
      const normK = String(k || "").trim().toLowerCase();
      if (normK) existingByBank[normK] = (existingByBank[normK] || 0) + (Number(v) || 0);
    });
    const bankPool = Array.isArray(params.banks) ? params.banks : [];
    const getRateFn = typeof params.getRateForBankFn === "function" ? params.getRateForBankFn : null;
    const computeInterestFn = typeof params.computeInterestFn === "function" ? params.computeInterestFn : defaultComputeInterest;
    const ownershipInfoAvailable = params.ownershipInfoAvailable !== false;
    const exposureFraction = getAccruedExposureFraction(payoutFreq, tenureDays);

    const computeSafeInterestFactor = (rate) => {
      if (cfg.allowUninsuredAboveDicgc || rate <= 0) return 1;
      const sampleP = 100000;
      const res = computeInterestFn(sampleP, rate, tenureDays, payoutFreq);
      const totalFactor = res && Number.isFinite(res.maturityValue) ? (res.maturityValue / sampleP) : 1;
      return 1 + Math.max(0, totalFactor - 1) * exposureFraction;
    };

    const eligible = [];
    const excluded = [];

    for (const rawBank of bankPool) {
      if (!rawBank) continue;
      const ev = evaluateBankData(rawBank, fdType);
      const fdLower = fdType.toLowerCase();
      if ((fdLower.includes("nri") || fdLower.includes("nro")) && rawBank.nri_allowed === false) {
        excluded.push({ bank: ev.name, category: ev.category, reason: "Bank does not accept NRI/NRE/NRO deposits for this category." });
        continue;
      }
      const rate = getRateFn
        ? Number(getRateFn(rawBank, fdType, tenureDays)) || 0
        : Number(fdType.toLowerCase().includes("senior") ? rawBank.senior_rate : rawBank.general_rate) || 0;

      if (rate <= 0) {
        excluded.push({ bank: ev.name, category: ev.category, reason: "No valid FD rate available for selected category/tenure." });
        continue;
      }

      const failReasons = [];
      if (ev.strengthScore < cfg.minStrengthScore) {
        failReasons.push(`strength score ${ev.strengthScore}/100 below ${cfg.label} floor (${cfg.minStrengthScore})`);
      }
      if (ev.ratingInfo.available && ev.ratingInfo.score < cfg.minRatingScore) {
        failReasons.push(`rating ${ev.ratingInfo.label} below minimum threshold`);
      }
      if (ev.hasCar && ev.car < cfg.minCarPercent) {
        failReasons.push(`CAR ${ev.car.toFixed(1)}% below ${cfg.minCarPercent.toFixed(1)}% floor`);
      }
      if (ev.hasGnpa && ev.gnpa > cfg.maxGnpaPercent) {
        failReasons.push(`GNPA ${ev.gnpa.toFixed(1)}% above ${cfg.maxGnpaPercent.toFixed(1)}% ceiling`);
      }
      if (failReasons.length > 0) {
        excluded.push({ bank: ev.name, category: ev.category, rate, reason: failReasons.join("; ") });
        continue;
      }

      const existingAmt = Number(existingByBank[ev.name.toLowerCase()] || 0);
      const capInfo = getDicgcRemainingPrincipalAndCap(ev, dicgcCapacityPerBank, existingAmt, cfg, totalInvestment, computeSafeInterestFactor(rate));
      if (capInfo.availableCap < ev.minBooking) {
        excluded.push({
          bank: ev.name,
          category: ev.category,
          rate,
          reason: `Insufficient remaining capacity under ${cfg.shortLabel} (available ₹${Math.round(capInfo.availableCap).toLocaleString("en-IN")}; existing ₹${Math.round(existingAmt).toLocaleString("en-IN")})`
        });
        continue;
      }

      eligible.push({ ev, rate, capInfo });
    }

    // If strict eligibility excluded everything for a huge pool, keep safe fallback using highest-strength banks with explicit warning
    const poolNotice = [];
    if (eligible.length === 0 && bankPool.length > 0) {
      poolNotice.push("No banks met strict eligibility floors for this strategy; relaxed to highest-strength available banks with ₹5L DICGC cap disclosure.");
      for (const rawBank of bankPool) {
        if (!rawBank) continue;
        const ev = evaluateBankData(rawBank, fdType);
        const rate = getRateFn
          ? Number(getRateFn(rawBank, fdType, tenureDays)) || 0
          : Number(rawBank.senior_rate || rawBank.general_rate) || 0;
        if (rate <= 0) continue;
        const existingAmt = Number(existingByBank[ev.name.toLowerCase()] || 0);
        const capInfo = getDicgcRemainingPrincipalAndCap(ev, dicgcCapacityPerBank, existingAmt, STRATEGY_CONFIGS.safe, totalInvestment, computeSafeInterestFactor(rate));
        if (capInfo.availableCap < ev.minBooking) continue;
        eligible.push({ ev, rate, capInfo });
      }
    }

    // Fixed realistic rate normalization band (4.50%–9.50%) avoids stretching tiny 0.25% spreads across 0–100
    const w = cfg.weights;
    const dsibBonus = Number(cfg.dsibBonus) || 0;
    for (const item of eligible) {
      const rateScore = Math.max(0, Math.min(100, ((item.rate - RATE_ANCHOR_MIN) / (RATE_ANCHOR_MAX - RATE_ANCHOR_MIN)) * 100));
      const dicgcScore = item.ev.dicgcEligible
        ? (item.capInfo.insuredRemaining > 0 ? 100 : 40)
        : 0;
      const adjustedStrength = Math.min(100, item.ev.strengthScore + (item.ev.isDsib ? dsibBonus : 0));
      const totalScore = (
        w.financialStrength * adjustedStrength +
        w.creditRating * item.ev.ratingInfo.score +
        w.dicgcProtection * dicgcScore +
        w.fdRate * rateScore +
        w.penalty * item.ev.penaltyInfo.score
      );
      item.rateScore = Math.round(rateScore * 10) / 10;
      item.dicgcScore = dicgcScore;
      item.adjustedStrength = Math.round(adjustedStrength * 10) / 10;
      item.score = Math.max(1, Math.round(totalScore * 10) / 10);
      item.weightRaw = Math.pow(item.score / 100, cfg.scoreExponent);
    }

    // Sort descending by composite strategy score
    eligible.sort((a, b) => b.score - a.score || b.rate - a.rate);

    // Determine target number of banks dynamically (avoid micro-splits for small amounts,
    // scale smoothly for ₹1 Cr+ portfolios, and respect ₹3 Cr retail FD threshold!)
    const RETAIL_THRESHOLD = 30000000;
    const avgSafeCapPerBank = (!cfg.allowUninsuredAboveDicgc && eligible.length > 0)
      ? Math.max(100000, eligible.reduce((s, e) => s + e.capInfo.availableCap, 0) / eligible.length)
      : dicgcCapacityPerBank;
    const minBanksForSafety = Math.min(eligible.length, totalInvestment > avgSafeCapPerBank ? Math.ceil(totalInvestment / avgSafeCapPerBank) : 1);
    const minBanksForRetailLimit = totalInvestment > RETAIL_THRESHOLD ? Math.min(eligible.length, Math.ceil(totalInvestment / (RETAIL_THRESHOLD * 0.95))) : 1;
    const minBanksForSize = totalInvestment > 2000000 ? Math.min(eligible.length, Math.ceil(totalInvestment / 2000000)) : 1;
    let baseMax = key === "safe" ? 8 : (key === "balanced" ? 6 : 5);
    if (totalInvestment <= 300000) baseMax = 1;
    else if (totalInvestment <= 1000000) baseMax = Math.min(baseMax, 2);
    const maxActiveBanks = Math.min(eligible.length, Math.max(baseMax, minBanksForSafety, minBanksForRetailLimit, minBanksForSize));
    const selectedPool = eligible.slice(0, maxActiveBanks);

    // Portfolio-wide Small Finance Bank (SFB) sector concentration cap when eligible non-SFB banks exist
    const hasNonSfbEligible = eligible.some(it => !it.ev.isSfb);
    const maxSfbShare = Number(cfg.maxSfbPortfolioShare) || 1;
    const enforceSfbCap = hasNonSfbEligible && maxSfbShare < 1;
    const sfbTotalBudget = enforceSfbCap
      ? (totalInvestment >= 10000
        ? Math.floor((totalInvestment * maxSfbShare) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
        : Math.round(totalInvestment * maxSfbShare))
      : totalInvestment;
    // Ensure selectedPool contains non-SFB banks to absorb the non-SFB share
    if (enforceSfbCap && selectedPool.every(it => it.ev.isSfb)) {
      const topNonSfbs = eligible.filter(it => !it.ev.isSfb).slice(0, Math.max(2, Math.min(4, maxActiveBanks)));
      topNonSfbs.forEach(it => { if (!selectedPool.includes(it)) selectedPool.push(it); });
    }
    let sfbAllocatedSoFar = 0;

    // Iterative water-filling proportional allocation respecting exact caps AND SFB sector cap
    const allocMap = new Map();
    selectedPool.forEach(item => allocMap.set(item.ev.name, 0));

    let remaining = totalInvestment;
    let active = selectedPool.slice();
    let guard = 0;
    let sfbCapHit = false;

    while (remaining > 0.5 && active.length > 0 && guard < 50) {
      guard++;
      const totalW = active.reduce((s, it) => s + it.weightRaw, 0) || active.length;
      let cappedAny = false;
      const nextActive = [];

      // Compute provisional SFB shares to cap collective SFB allocation cleanly
      const activeSfbs = enforceSfbCap ? active.filter(it => it.ev.isSfb) : [];
      const sfbBudgetLeft = Math.max(0, sfbTotalBudget - sfbAllocatedSoFar);
      const sfbRawSum = activeSfbs.reduce((s, it) => s + remaining * (totalW > 0 ? it.weightRaw / totalW : 1 / active.length), 0);
      const sfbScale = (enforceSfbCap && sfbRawSum > sfbBudgetLeft + 0.5 && sfbRawSum > 0)
        ? (sfbBudgetLeft / sfbRawSum)
        : 1;
      if (sfbScale < 1) sfbCapHit = true;

      for (const it of active) {
        const cur = allocMap.get(it.ev.name) || 0;
        const room = Math.max(0, it.capInfo.availableCap - cur);
        if (room <= 0.5) continue;
        let share = remaining * (totalW > 0 ? it.weightRaw / totalW : 1 / active.length);
        if (it.ev.isSfb && sfbScale < 1) {
          const sfbTake = Math.min(room, share * sfbScale);
          if (sfbTake > 0) {
            allocMap.set(it.ev.name, cur + sfbTake);
            sfbAllocatedSoFar += sfbTake;
            remaining -= sfbTake;
          }
          cappedAny = true;
          continue;
        }
        if (share >= room) {
          allocMap.set(it.ev.name, cur + room);
          if (it.ev.isSfb) sfbAllocatedSoFar += room;
          remaining -= room;
          cappedAny = true;
        } else {
          nextActive.push(it);
        }
      }

      if (!cappedAny) {
        for (const it of nextActive) {
          const cur = allocMap.get(it.ev.name) || 0;
          const share = remaining * (totalW > 0 ? it.weightRaw / totalW : 1 / nextActive.length);
          allocMap.set(it.ev.name, cur + share);
          if (it.ev.isSfb) sfbAllocatedSoFar += share;
        }
        remaining = 0;
        break;
      }
      active = nextActive;
    }

    // If selectedPool couldn't absorb everything under caps, expand to remaining eligible banks (non-SFBs first if SFB cap hit)
    if (remaining > 0.5 && eligible.length > selectedPool.length) {
      const rest = eligible.slice(selectedPool.length);
      const orderedRest = sfbCapHit
        ? [...rest.filter(it => !it.ev.isSfb), ...rest.filter(it => it.ev.isSfb)]
        : rest;
      for (const it of orderedRest) {
        if (remaining <= 0.5) break;
        const cur = allocMap.get(it.ev.name) || 0;
        let room = Math.max(0, it.capInfo.availableCap - cur);
        if (enforceSfbCap && it.ev.isSfb) {
          room = Math.min(room, Math.max(0, sfbTotalBudget - sfbAllocatedSoFar));
        }
        if (room <= 0.5) continue;
        const take = Math.min(remaining, room);
        allocMap.set(it.ev.name, cur + take);
        if (it.ev.isSfb) sfbAllocatedSoFar += take;
        remaining -= take;
        if (!selectedPool.includes(it)) selectedPool.push(it);
      }
    }

    // If non-SFBs still couldn't absorb remaining amount under their individual caps, relax SFB cap before uninsured overflow
    if (remaining > 0.5 && enforceSfbCap) {
      let relaxedSfb = false;
      for (const it of eligible) {
        if (remaining <= 0.5) break;
        if (!it.ev.isSfb) continue;
        const cur = allocMap.get(it.ev.name) || 0;
        const room = Math.max(0, it.capInfo.availableCap - cur);
        if (room <= 0.5) continue;
        const take = Math.min(remaining, room);
        allocMap.set(it.ev.name, cur + take);
        sfbAllocatedSoFar += take;
        remaining -= take;
        relaxedSfb = true;
        if (!selectedPool.includes(it)) selectedPool.push(it);
      }
      if (relaxedSfb) {
        poolNotice.push(`Non-SFB eligible bank capacity was exhausted; SFB concentration cap (${Math.round(maxSfbShare * 100)}%) was partially relaxed to keep funds DICGC-covered.`);
      }
    } else if (sfbCapHit) {
      poolNotice.push(`Small Finance Bank (SFB) exposure capped at ≤ ${Math.round(maxSfbShare * 100)}% of portfolio for ${cfg.shortLabel} safety diversification.`);
    }

    // Final residual (occurs when total investment > combined ₹5L-scaled caps of eligible banks, e.g., ₹19 Crore)
    // Distribute overflow proportionally by financial strength across the strongest eligible banks — NEVER dump all into 1 bank!
    let exceededAllCaps = false;
    if (remaining > 0.5 && selectedPool.length > 0) {
      exceededAllCaps = true;
      const strongNonSfb = selectedPool.filter(it => it.ev.isStrongTier && !it.ev.isSfb);
      const strongAll = selectedPool.filter(it => it.ev.isStrongTier);
      const overflowTargets = (strongNonSfb.length >= 3
        ? strongNonSfb
        : (strongAll.length >= 3 ? strongAll : selectedPool)
      ).slice().sort((a, b) => {
        if (key === "high_risk") return b.score - a.score || b.rate - a.rate;
        return b.ev.strengthScore - a.ev.strengthScore || b.score - a.score;
      });

      const targetCount = overflowTargets.length;
      const maxPerBankShare = key === "safe" ? 0.20 : (key === "balanced" ? 0.25 : 0.30);
      const maxBankOverflowTotal = Math.max(
        Math.ceil(totalInvestment / targetCount) + 1000,
        targetCount >= 5 ? Math.floor(totalInvestment * maxPerBankShare) : totalInvestment
      );

      let ovRem = remaining;
      let ovActive = overflowTargets.slice();
      let ovGuard = 0;
      while (ovRem > 0.5 && ovActive.length > 0 && ovGuard < 30) {
        ovGuard++;
        const ovWeights = ovActive.map(it => {
          const base = key === "high_risk" ? it.score : (key === "safe" ? it.ev.strengthScore : (it.ev.strengthScore * 0.6 + it.score * 0.4));
          return Math.pow(Math.max(10, base) / 100, key === "high_risk" ? 2.5 : 1.8);
        });
        const totalOvW = ovWeights.reduce((s, v) => s + v, 0) || ovActive.length;
        let cappedAny = false;
        const nextOv = [];
        for (let oi = 0; oi < ovActive.length; oi++) {
          const it = ovActive[oi];
          const cur = allocMap.get(it.ev.name) || 0;
          const room = Math.max(0, Math.min(it.ev.maxBooking, maxBankOverflowTotal) - cur);
          if (room <= 0.5) continue;
          const share = ovRem * (ovWeights[oi] / totalOvW);
          if (share >= room) {
            allocMap.set(it.ev.name, cur + room);
            ovRem -= room;
            cappedAny = true;
          } else {
            nextOv.push(it);
          }
        }
        if (!cappedAny) {
          const remW = nextOv.map(it => Math.pow(Math.max(10, key === "high_risk" ? it.score : it.ev.strengthScore) / 100, 1.8));
          const remSum = remW.reduce((s, v) => s + v, 0) || nextOv.length;
          for (let oi = 0; oi < nextOv.length; oi++) {
            const it = nextOv[oi];
            const cur = allocMap.get(it.ev.name) || 0;
            allocMap.set(it.ev.name, cur + ovRem * (remW[oi] / remSum));
          }
          ovRem = 0;
          break;
        }
        ovActive = nextOv;
      }
      if (ovRem > 0.5) {
        const perBank = ovRem / overflowTargets.length;
        for (const it of overflowTargets) {
          allocMap.set(it.ev.name, (allocMap.get(it.ev.name) || 0) + perBank);
        }
      }
      const overflowAmt = Math.round(remaining);
      poolNotice.push(`Total investment exceeds combined ₹5L-scaled caps of eligible banks; ₹${overflowAmt.toLocaleString("en-IN")} uninsured overflow distributed proportionally across ${targetCount} strongest eligible banks to prevent single-bank concentration.`);
      if (totalInvestment >= 30000000) {
        poolNotice.push(`Note for large deposits (≥ ₹3 Crore): Retail FD card rates apply below ₹3 Crore per bank. Banks allocated above ₹3 Crore may offer bulk/negotiable rates instead of retail rates.`);
      }
      remaining = 0;
    }

    // Nearest ₹5,000-multiple rounding (when portfolio >= ₹10,000) respecting DICGC caps + exact residual reconciliation
    const useRound5k = totalInvestment >= 10000;
    const allocations = [];
    for (const it of selectedPool) {
      const rawAmt = allocMap.get(it.ev.name) || 0;
      if (rawAmt <= 0.5) continue;
      let amt;
      if (useRound5k) {
        const capFloored = exceededAllCaps
          ? Infinity
          : Math.floor((it.capInfo.availableCap || 0) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT;
        amt = Math.min(capFloored, Math.round(rawAmt / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT);
      } else {
        amt = Math.round(rawAmt);
      }
      if (amt <= 0) continue;
      if (amt < it.ev.minBooking && selectedPool.length > 1) continue;
      allocations.push({ item: it, amount: amt });
    }
    if (allocations.length === 0 && selectedPool.length > 0 && totalInvestment > 0) {
      allocations.push({ item: selectedPool[0], amount: totalInvestment });
    }
    const sumRounded = allocations.reduce((s, a) => s + a.amount, 0);
    let diff = totalInvestment - sumRounded;
    if (diff > 0 && allocations.length > 0) {
      // First pass: add clean ₹5,000 chunks respecting cap headroom
      for (let i = 0; i < allocations.length && diff >= SPLIT_ROUND_UNIT; i++) {
        const room = exceededAllCaps
          ? Math.floor(diff / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
          : Math.floor(((allocations[i].item.capInfo.availableCap || 0) - allocations[i].amount) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT;
        if (room >= SPLIT_ROUND_UNIT) {
          const add = Math.min(Math.floor(diff / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT, room);
          allocations[i].amount += add;
          diff -= add;
        }
      }
      // Second pass: place any final sub-₹5,000 exact remainder onto a slot with headroom (or last bank if overflow)
      for (let i = allocations.length - 1; i >= 0 && diff > 0; i--) {
        const room = exceededAllCaps
          ? diff
          : Math.floor((allocations[i].item.capInfo.availableCap || 0) - allocations[i].amount);
        if (room > 0) {
          const add = Math.min(diff, room);
          allocations[i].amount += add;
          diff -= add;
        }
      }
      if (diff > 0) allocations[0].amount += diff;
    } else if (diff < 0 && allocations.length > 0) {
      // First pass: trim clean ₹5,000 chunks from tail banks first (keeping above minBooking)
      for (let i = allocations.length - 1; i >= 0 && diff <= -SPLIT_ROUND_UNIT; i--) {
        const reducible = Math.floor(Math.max(0, allocations[i].amount - allocations[i].item.ev.minBooking) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT;
        if (reducible >= SPLIT_ROUND_UNIT) {
          const take = Math.min(reducible, Math.floor(Math.abs(diff) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT);
          allocations[i].amount -= take;
          diff += take;
        }
      }
      // Second pass: trim exact sub-₹5,000 remainder if needed
      for (let i = allocations.length - 1; i >= 0 && diff < 0; i--) {
        const take = Math.min(allocations[i].amount, Math.abs(diff));
        allocations[i].amount -= take;
        diff += take;
      }
    }

    // Compute exact interest, maturity, DICGC insured/uninsured (principal + interest), and explanations
    let totalInterest = 0;
    let totalMaturityValue = 0;
    let totalInsured = 0;
    let totalUninsured = 0;
    let hhi = 0;
    let weightedRateSum = 0;
    let weightedRiskSum = 0;

    const rows = allocations.map(({ item, amount }, rowIdx) => {
      const { ev, rate, capInfo, score } = item;
      const enableLadder = Boolean(params.enableLadder) && allocations.length >= 3;
      const ladderRungs = [
        { label: "1 Year", days: 365 },
        { label: "2 Years", days: 730 },
        { label: "3 Years", days: 1095 }
      ];
      const rung = ladderRungs[rowIdx % ladderRungs.length];
      const rowTenureDays = enableLadder ? (fdType === "NRI FD" ? Math.max(365, rung.days) : rung.days) : tenureDays;
      const rowExposureFraction = enableLadder ? getAccruedExposureFraction(payoutFreq, rowTenureDays) : exposureFraction;
      const { interest, maturityValue } = computeInterestFn(amount, rate, rowTenureDays, payoutFreq);
      const roundedInterest = Math.round(interest);
      const roundedMaturity = amount + roundedInterest;
      const sharePct = totalInvestment > 0 ? (amount / totalInvestment) * 100 : 0;

      // DICGC covers eligible principal + accrued interest at risk up to ₹5L per capacity per insured bank
      const accruedInterestAtRisk = Math.round(roundedInterest * rowExposureFraction);
      const totalBankExposureWithInterest = capInfo.existing + amount + accruedInterestAtRisk;
      const insuredTotal = ev.dicgcEligible ? Math.min(capInfo.insuredCapTotal, amount + accruedInterestAtRisk, Math.max(0, capInfo.insuredCapTotal - capInfo.existing)) : 0;
      const uninsuredTotal = Math.max(0, (amount + accruedInterestAtRisk) - insuredTotal);
      const insuredPrincipalOnly = ev.dicgcEligible ? Math.min(amount, Math.max(0, capInfo.insuredCapTotal - capInfo.existing)) : 0;
      const remainingCapAfter = ev.dicgcEligible ? Math.max(0, capInfo.insuredCapTotal - totalBankExposureWithInterest) : 0;
      const utilizationPct = capInfo.insuredCapTotal > 0 ? Math.min(100, (Math.min(capInfo.insuredCapTotal, totalBankExposureWithInterest) / capInfo.insuredCapTotal) * 100) : 0;

      totalInterest += roundedInterest;
      totalMaturityValue += roundedMaturity;
      totalInsured += insuredTotal;
      totalUninsured += uninsuredTotal;
      hhi += Math.pow(sharePct / 100, 2);
      weightedRateSum += rate * amount;
      // Risk score 0 (safest) .. 100 (highest risk)
      const bankRisk = Math.max(0, Math.min(100, (100 - ev.strengthScore) * 0.65 + (uninsuredTotal > 0 ? 30 : 0) + (ev.isSfb ? 15 : (ev.isPrivate ? 5 : 0))));
      weightedRiskSum += bankRisk * amount;

      const missingNote = ev.missingFields.length > 0
        ? `Missing data: ${ev.missingFields.join(", ")} (marked Not Available; no favorable assumption applied).`
        : "All key rating, CAR, GNPA, penalty, and DICGC fields available.";

      const dicgcNote = !ev.dicgcEligible
        ? "DICGC eligibility not confirmed — entire exposure treated conservatively."
        : (uninsuredTotal > 0
          ? `₹${insuredTotal.toLocaleString("en-IN")} insured within ₹${capInfo.insuredCapTotal.toLocaleString("en-IN")} DICGC limit; ₹${uninsuredTotal.toLocaleString("en-IN")} uninsured (principal + expected interest).`
          : `100% insured within ₹${capInfo.insuredCapTotal.toLocaleString("en-IN")} DICGC limit (remaining capacity ₹${remainingCapAfter.toLocaleString("en-IN")}).`);

      const explanation = [
        `Selected with strategy score ${score}/100 under ${cfg.label}.`,
        `Rating: ${ev.ratingInfo.label}; CAR: ${ev.hasCar ? ev.car.toFixed(1) + "%" : "Not Available"}; GNPA: ${ev.hasGnpa ? ev.gnpa.toFixed(1) + "%" : "Not Available"}; Penalty: ${ev.penaltyInfo.label}.`,
        `FD Rate: ${(rate * 100).toFixed(2)}% p.a. (${rowTenureDays} days${enableLadder ? ` · Ladder: ${rung.label}` : ""}, ${payoutFreq}) yielding ~₹${roundedInterest.toLocaleString("en-IN")} interest (maturity ~₹${roundedMaturity.toLocaleString("en-IN")}).`,
        `Allocated ₹${amount.toLocaleString("en-IN")} (${sharePct.toFixed(1)}% of investment) proportionally by suitability score within exposure limit.`,
        dicgcNote,
        missingNote
      ].join(" ");

      return {
        bank: ev.name,
        category: ev.category,
        amount,
        sharePct: Math.round(sharePct * 10) / 10,
        rate,
        expectedInterest: roundedInterest,
        maturityValue: roundedMaturity,
        insuredAmount: Math.round(insuredTotal),
        insuredPrincipalOnly: Math.round(insuredPrincipalOnly),
        uninsuredAmount: Math.round(uninsuredTotal),
        existingDeposit: Math.round(capInfo.existing),
        remainingDicgcCapacity: Math.round(remainingCapAfter),
        insuranceUtilizationPct: Math.round(utilizationPct * 10) / 10,
        score,
        rating: ev.ratingInfo.label,
        carPercent: ev.hasCar ? ev.car : null,
        gnpaPercent: ev.hasGnpa ? ev.gnpa : null,
        penalty: ev.penaltyInfo.label,
        dicgcStatus: ev.dicgcLabel,
        isDsib: ev.isDsib,
        isSfb: ev.isSfb,
        suggestedLadderRung: (allocations.length >= 3 && totalInvestment >= 300000) ? rung.label : null,
        missingFields: ev.missingFields,
        explanation
      };
    });

    const diversificationScore = rows.length > 0 ? Math.round((1 - hhi) * 100) : 0;
    const weightedAvgRate = totalInvestment > 0 ? (weightedRateSum / totalInvestment) : 0;
    const riskScore = totalInvestment > 0 ? Math.round(weightedRiskSum / totalInvestment) : 0;
    const riskLabel = riskScore <= 22 ? "Low" : (riskScore <= 40 ? "Moderate" : "Elevated");

    return {
      strategyKey: key,
      config: cfg,
      totalInvestment,
      totalAllocated: rows.reduce((s, r) => s + r.amount, 0),
      totalInterest: Math.round(totalInterest),
      totalMaturityValue: Math.round(totalMaturityValue),
      totalInsured: Math.round(totalInsured),
      totalUninsured: Math.round(totalUninsured),
      bankCount: rows.length,
      weightedAvgRate,
      diversificationScore,
      riskScore,
      riskLabel,
      holderCapacities,
      dicgcCapacityPerBank,
      ownershipInfoAvailable,
      exceededAllCaps,
      poolNotice,
      rows,
      excludedBanks: excluded,
      assumptions: [
        "All internal algorithm scores (0–100) are suitability metrics, NOT official bank credit ratings or independent financial advice.",
        "Calculated expected interest and maturity values are estimates using quarterly compounding / selected payout frequency; confirm exact terms on the bank's booking page.",
        `DICGC insurance limit applied at ₹5,00,000 per depositor capacity per insured bank (${holderCapacities} capacity = ₹${dicgcCapacityPerBank.toLocaleString("en-IN")} per bank), aggregating deposits across branches and including expected interest.`,
        ownershipInfoAvailable
          ? "Existing deposits entered in your portfolio were aggregated when checking bank-level DICGC headroom."
          : "Existing deposit or ownership details were incomplete — insurance coverage calculation may be incomplete.",
        "Missing bank indicators (rating, CAR %, GNPA %, penalty) are marked 'Not Available' with no favorable assumptions."
      ]
    };
  }

  function compareAllThreeStrategies(params) {
    return {
      safe: allocateForStrategy("safe", params),
      balanced: allocateForStrategy("balanced", params),
      high_risk: allocateForStrategy("high_risk", params),
      inputs: {
        totalInvestment: Math.max(0, Math.round(Number(params.totalInvestment) || 0)),
        tenureDays: Math.max(1, Math.round(Number(params.tenureDays) || 365)),
        fdType: String(params.fdType || "senior citizen FD"),
        payoutFrequency: String(params.payoutFrequency || "End of the tenure"),
        bankPoolCount: Array.isArray(params.banks) ? params.banks.length : 0
      }
    };
  }

  return {
    DICGC_LIMIT_PER_CAPACITY,
    STRATEGY_CONFIGS,
    normalizeStrategyKey,
    evaluateBankData,
    allocateForStrategy,
    compareAllThreeStrategies
  };
});
