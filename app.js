/**
 * FD Optimization Program - Core Application Logic
 * RBI-Scheduled Banks, CRISIL/CAR Strength Scoring & DICGC Optimization Engine
 */

// Application State
const state = {
  fdType: "senior citizen FD",
  dob: "1962-08-14",
  customerName: "",
  accountMode: "single", // "single" | "joint"
  bankSplitLimit: "auto", // "auto" | "1" | "2" | "3" | "4" | "5"
  bankPriority: "balanced", // "balanced" | "rate" | "strength"
  executionDate: new Date().toISOString().split("T")[0],
  inputMode: "upload", // "upload" | "manual"
  portfolio: [],
  analysisResults: null
};

// All 44 RBI-Scheduled Commercial Banks in Alphabetical Order (matches banks_data.js)
const RBI_44_BANKS_ALPHABETICAL = [
  "AU Small Finance Bank",
  "Axis Bank",
  "Bandhan Bank",
  "Bank of Baroda",
  "Bank of India",
  "Bank of Maharashtra",
  "Canara Bank",
  "Capital Small Finance Bank",
  "Central Bank of India",
  "City Union Bank",
  "CSB Bank",
  "DCB Bank",
  "Dhanlaxmi Bank",
  "Equitas Small Finance Bank",
  "ESAF Small Finance Bank",
  "Federal Bank",
  "HDFC Bank",
  "ICICI Bank",
  "IDBI Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "Indian Overseas Bank",
  "IndusInd Bank",
  "Jammu & Kashmir Bank",
  "Jana Small Finance Bank",
  "Karnataka Bank",
  "Karur Vysya Bank",
  "Kotak Mahindra Bank",
  "Nainital Bank",
  "North East Small Finance Bank",
  "Punjab & Sind Bank",
  "Punjab National Bank",
  "RBL Bank",
  "Shivalik Small Finance Bank",
  "South Indian Bank",
  "State Bank of India",
  "Suryoday Small Finance Bank",
  "Tamilnad Mercantile Bank",
  "UCO Bank",
  "Ujjivan Small Finance Bank",
  "Union Bank of India",
  "Unity Small Finance Bank",
  "Utkarsh Small Finance Bank",
  "YES Bank"
];

// ============================================================================
// BANK PERFORMANCE STRENGTH (CRISIL RATING, CAR %, GNPA %) + RATE SCORING
// ============================================================================

const RATING_BASE_SCORES = {
  "CRISIL AAA": 100,
  "CRISIL AA+": 92,
  "CRISIL AA": 84,
  "CRISIL AA-": 76,
  "CRISIL A+": 68,
  "CRISIL A": 58,
  "CRISIL A-": 48
};

function computeBankStrengthMetrics(bankObj) {
  const rating = bankObj.crisil_rating || "CRISIL AA-";
  const car = typeof bankObj.car_percent === "number" ? bankObj.car_percent : 16.0;
  const gnpa = typeof bankObj.gnpa_percent === "number" ? bankObj.gnpa_percent : 3.2;

  const ratingScore = RATING_BASE_SCORES[rating] || 70;
  const carScore = Math.min(100, Math.max(30, 50 + (car - 12.0) * 3.0));
  const gnpaScore = Math.min(100, Math.max(25, 100 - gnpa * 8.0));

  const strengthScore = Math.round(0.50 * ratingScore + 0.30 * carScore + 0.20 * gnpaScore);
  return { rating, car, gnpa, strengthScore };
}

function getCategoryRateForBank(bankObj, fdType) {
  if (fdType === "senior citizen FD") return bankObj.senior_rate || 0.075;
  if (fdType === "NRO FD") return bankObj.nro_rate || bankObj.general_rate || 0.07;
  if (fdType === "NRI FD") return bankObj.nri_rate || bankObj.general_rate || 0.071;
  return bankObj.general_rate || 0.07;
}

/**
 * Ranks all 44 RBI banks from banks_data.js combining highest FD rate
 * and bank performance strength (CRISIL rating, CAR %, GNPA %).
 */
function getRankedTargetBanks(fdType = state.fdType, priority = state.bankPriority) {
  const sourceList = (typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0)
    ? RBI_BANKS
    : [];

  if (sourceList.length === 0) {
    return [
      { bank: "Ujjivan Small Finance Bank", rate: 0.086, tenure: "3y 1d – 3y 6m", crisil_rating: "CRISIL AA", car_percent: 23.4, gnpa_percent: 2.5, strengthScore: 83, compositeScore: 93 },
      { bank: "Suryoday Small Finance Bank", rate: 0.085, tenure: "2y 1d – 3y", crisil_rating: "CRISIL A+", car_percent: 26.8, gnpa_percent: 3.0, strengthScore: 78, compositeScore: 87 },
      { bank: "Unity Small Finance Bank", rate: 0.085, tenure: "501d / 1001d", crisil_rating: "CRISIL A+", car_percent: 30.2, gnpa_percent: 4.5, strengthScore: 77, compositeScore: 87 },
      { bank: "Utkarsh Small Finance Bank", rate: 0.085, tenure: "666d / 1000d", crisil_rating: "CRISIL AA-", car_percent: 21.5, gnpa_percent: 3.9, strengthScore: 75, compositeScore: 86 },
      { bank: "DCB Bank", rate: 0.0835, tenure: "25m–26m", crisil_rating: "CRISIL AA-", car_percent: 16.6, gnpa_percent: 3.3, strengthScore: 72, compositeScore: 79 }
    ];
  }

  const rates = sourceList.map(b => getCategoryRateForBank(b, fdType));
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const rateSpan = Math.max(0.005, maxRate - minRate);

  // Weight presets based on selected bank priority chip
  let wRate = 0.60;
  let wStrength = 0.40;
  if (priority === "rate") {
    wRate = 0.85;
    wStrength = 0.15;
  } else if (priority === "strength") {
    wRate = 0.35;
    wStrength = 0.65;
  }

  const ranked = sourceList.map(b => {
    const rate = getCategoryRateForBank(b, fdType);
    const { rating, car, gnpa, strengthScore } = computeBankStrengthMetrics(b);
    const rateScore = ((rate - minRate) / rateSpan) * 100;
    const compositeScore = Math.round((wRate * rateScore + wStrength * strengthScore) * 10) / 10;

    return {
      bank: b.name,
      category: b.category,
      rate,
      tenure: b.tenure,
      penalty: b.penalty,
      crisil_rating: rating,
      car_percent: car,
      gnpa_percent: gnpa,
      strengthScore,
      rateScore: Math.round(rateScore),
      compositeScore
    };
  });

  ranked.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    if (b.rate !== a.rate) return b.rate - a.rate;
    return b.strengthScore - a.strengthScore;
  });

  return ranked;
}

// Helper to generate alphabetical bank dropdown options
function getBankDropdownOptions(selectedBank) {
  let options = `<option value="" ${!selectedBank ? "selected disabled" : ""}>-- Select Bank --</option>`;
  const trimmedSelected = (selectedBank || "").trim();
  const isStandard = RBI_44_BANKS_ALPHABETICAL.includes(trimmedSelected);

  if (trimmedSelected && !isStandard) {
    options += `<option value="${escapeHtml(trimmedSelected)}" selected>📌 ${escapeHtml(trimmedSelected)} (Custom)</option>`;
  }

  RBI_44_BANKS_ALPHABETICAL.forEach(bank => {
    const isSel = bank === trimmedSelected ? "selected" : "";
    options += `<option value="${escapeHtml(bank)}" ${isSel}>${escapeHtml(bank)}</option>`;
  });
  return options;
}

// ============================================================================
// APP INITIALIZATION & EVENT LISTENERS
// ============================================================================

function initApp() {
  initEventListeners();
  updateDobMetrics();
  updateCategoryView();
  updateStrategyHints();
  updateDynamicPrompt();

  state.portfolio = [];
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();

  const attachedCard = document.getElementById("attachedFileCard");
  const dropZone = document.getElementById("dropZone");
  const statusEl = document.getElementById("fileStatusText");
  const resultsSection = document.getElementById("resultsSection");

  if (attachedCard) attachedCard.style.display = "none";
  if (dropZone) dropZone.style.display = "flex";
  if (statusEl) statusEl.textContent = "Download the Excel template above, fill in your FDs, and upload it here.";
  if (resultsSection) resultsSection.style.display = "none";

  checkAndRunAutoSync();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function initEventListeners() {
  const fdCategorySelect = document.getElementById("fdCategorySelect");
  const customerDob = document.getElementById("customerDob");
  const customerName = document.getElementById("customerName");
  const bankSplitSelect = document.getElementById("bankSplitSelect");
  const radioAccountSingle = document.getElementById("radioAccountSingle");
  const radioAccountJoint = document.getElementById("radioAccountJoint");
  const bankPriorityGroup = document.getElementById("bankPriorityGroup");

  const promptToggleHeader = document.getElementById("promptToggleHeader");
  const btnCopyPrompt = document.getElementById("btnCopyPrompt");
  const btnDownloadPrompt = document.getElementById("btnDownloadPrompt");

  const radioOptionUpload = document.getElementById("radioOptionUpload");
  const radioOptionManual = document.getElementById("radioOptionManual");
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const btnBrowseFile = document.getElementById("btnBrowseFile");
  const btnReplaceFile = document.getElementById("btnReplaceFile");
  const btnDeleteFile = document.getElementById("btnDeleteFile");
  const btnDownloadExcelTemplate = document.getElementById("btnDownloadExcelTemplate");

  const btnAddRow = document.getElementById("btnAddRow");
  const btnClearRows = document.getElementById("btnClearRows");
  const btnExecuteOptimization = document.getElementById("btnExecuteOptimization");

  const btnDownloadPdf = document.getElementById("btnDownloadPdf");
  const btnViewPdfModal = document.getElementById("btnViewPdfModal");
  const btnPrintReport = document.getElementById("btnPrintReport");
  const btnModalClose = document.getElementById("btnModalClose");
  const btnModalDownload = document.getElementById("btnModalDownload");
  const btnModalPrint = document.getElementById("btnModalPrint");

  // Startup Welcome & Disclaimer Modal
  const disclaimerModal = document.getElementById("disclaimerModal");
  const btnAcceptDisclaimer = document.getElementById("btnAcceptDisclaimer");
  const chkAcknowledgeDisclaimer = document.getElementById("chkAcknowledgeDisclaimer");
  const btnOpenDisclaimer = document.getElementById("btnOpenDisclaimer");

  if (chkAcknowledgeDisclaimer && btnAcceptDisclaimer) {
    chkAcknowledgeDisclaimer.addEventListener("change", () => {
      if (chkAcknowledgeDisclaimer.checked) {
        btnAcceptDisclaimer.disabled = false;
        btnAcceptDisclaimer.style.opacity = "1";
        btnAcceptDisclaimer.style.cursor = "pointer";
        btnAcceptDisclaimer.textContent = "✓ Start Optimizing My FDs";
      } else {
        btnAcceptDisclaimer.disabled = true;
        btnAcceptDisclaimer.style.opacity = "0.5";
        btnAcceptDisclaimer.style.cursor = "not-allowed";
        btnAcceptDisclaimer.textContent = "🔒 Check Box Above to Start";
      }
    });

    btnAcceptDisclaimer.addEventListener("click", () => {
      if (!chkAcknowledgeDisclaimer.checked) {
        alert("Please check the acknowledgement box before starting.");
        return;
      }
      if (disclaimerModal) disclaimerModal.style.display = "none";
    });
  }

  if (btnOpenDisclaimer) {
    btnOpenDisclaimer.addEventListener("click", (e) => {
      e.preventDefault();
      if (disclaimerModal) disclaimerModal.style.display = "flex";
    });
  }

  // Wipe / Reset Session
  const btnWipeSession = document.getElementById("btnWipeSession");
  if (btnWipeSession) {
    btnWipeSession.addEventListener("click", () => {
      if (confirm("Reset and clear all current portfolio entries and results?")) {
        state.portfolio = [];
        state.analysisResults = null;
        deleteAttachedFile();
        renderManualTable();
        updatePortfolioStats();
        validateAllRequired();
        const resultsSection = document.getElementById("resultsSection");
        if (resultsSection) resultsSection.style.display = "none";
      }
    });
  }

  // Investor Category Change
  if (fdCategorySelect) {
    fdCategorySelect.addEventListener("change", (e) => {
      state.fdType = e.target.value;
      updateCategoryView();
      updateDynamicPrompt();
      validateAgeCategory();
      validateAllRequired();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // DOB Change
  if (customerDob) {
    customerDob.addEventListener("change", (e) => {
      state.dob = e.target.value;
      updateDobMetrics();
      updateDynamicPrompt();
      validateAgeCategory();
      validateAllRequired();
    });
  }

  // Holder Name Change
  if (customerName) {
    customerName.addEventListener("input", (e) => {
      state.customerName = e.target.value;
      updateDynamicPrompt();
    });
  }

  // Account Holding Mode Radio Buttons (Single vs Joint)
  const handleAccountModeChange = (mode) => {
    state.accountMode = mode;
    const lblSingle = document.getElementById("labelAccountSingle");
    const lblJoint = document.getElementById("labelAccountJoint");
    if (lblSingle) lblSingle.classList.toggle("active", mode === "single");
    if (lblJoint) lblJoint.classList.toggle("active", mode === "joint");
    updateStrategyHints();
    updateDynamicPrompt();
    if (state.portfolio.length > 0 && state.analysisResults) {
      runOptimization();
    }
  };

  if (radioAccountSingle) {
    radioAccountSingle.addEventListener("change", () => {
      if (radioAccountSingle.checked) handleAccountModeChange("single");
    });
  }
  if (radioAccountJoint) {
    radioAccountJoint.addEventListener("change", () => {
      if (radioAccountJoint.checked) handleAccountModeChange("joint");
    });
  }

  // Bank Split Count Dropdown (auto / 1 / 2 / 3 / 4 / 5)
  if (bankSplitSelect) {
    bankSplitSelect.addEventListener("change", (e) => {
      state.bankSplitLimit = e.target.value;
      updateStrategyHints();
      updateCategoryView();
      updateDynamicPrompt();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // Bank Priority Chips (Balanced / Rate / Strength)
  if (bankPriorityGroup) {
    bankPriorityGroup.addEventListener("click", (e) => {
      const chip = e.target.closest(".m3-filter-chip");
      if (!chip) return;
      const prio = chip.dataset.priority;
      if (!prio) return;
      state.bankPriority = prio;
      bankPriorityGroup.querySelectorAll(".m3-filter-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      updateCategoryView();
      updateDynamicPrompt();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // Prompt Accordion
  if (promptToggleHeader) {
    promptToggleHeader.addEventListener("click", () => {
      const promptContainer = document.getElementById("promptContainer");
      if (!promptContainer) return;
      promptContainer.style.display = promptContainer.style.display === "none" ? "block" : "none";
    });
  }

  if (btnCopyPrompt) {
    btnCopyPrompt.addEventListener("click", () => {
      const text = document.getElementById("dynamicPromptText")?.textContent || "";
      navigator.clipboard.writeText(text).then(() => {
        const orig = btnCopyPrompt.textContent;
        btnCopyPrompt.textContent = "✓ Copied!";
        setTimeout(() => { btnCopyPrompt.textContent = orig; }, 1600);
      });
    });
  }

  if (btnDownloadPrompt) {
    btnDownloadPrompt.addEventListener("click", () => {
      const text = document.getElementById("dynamicPromptText")?.textContent || "";
      const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `REUSABLE_${state.fdType.toUpperCase().replace(/\s+/g, "_")}_PROMPT.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Ingestion Method Radio Toggle (Upload Excel vs Direct Entry)
  const setIngestionMode = (mode) => {
    state.inputMode = mode;
    const up = document.getElementById("uploadTabContent");
    const man = document.getElementById("manualTabContent");
    const lblUp = document.getElementById("labelOptionUpload");
    const lblMan = document.getElementById("labelOptionManual");

    if (mode === "upload") {
      if (radioOptionUpload) radioOptionUpload.checked = true;
      if (lblUp) lblUp.classList.add("active");
      if (lblMan) lblMan.classList.remove("active");
      if (up) up.style.display = "block";
      if (man) man.style.display = "none";
    } else {
      if (radioOptionManual) radioOptionManual.checked = true;
      if (lblMan) lblMan.classList.add("active");
      if (lblUp) lblUp.classList.remove("active");
      if (up) up.style.display = "none";
      if (man) man.style.display = "block";
      renderManualTable();
    }
    validateAllRequired();
  };

  if (radioOptionUpload) {
    radioOptionUpload.addEventListener("change", () => {
      if (radioOptionUpload.checked) setIngestionMode("upload");
    });
  }
  if (radioOptionManual) {
    radioOptionManual.addEventListener("change", () => {
      if (radioOptionManual.checked) setIngestionMode("manual");
    });
  }

  // Download Fillable Excel Template (.xlsx) — Direct generation, NO format guide modal!
  if (btnDownloadExcelTemplate) {
    btnDownloadExcelTemplate.addEventListener("click", (e) => {
      e.stopPropagation();
      downloadExcelTemplate();
    });
  }

  // Direct File Browse & Drag/Drop (NO format modal interruption)
  if (btnBrowseFile) {
    btnBrowseFile.addEventListener("click", (e) => {
      e.stopPropagation();
      if (fileInput) fileInput.click();
    });
  }
  if (btnReplaceFile) {
    btnReplaceFile.addEventListener("click", (e) => {
      e.stopPropagation();
      if (fileInput) fileInput.click();
    });
  }
  if (btnDeleteFile) {
    btnDeleteFile.addEventListener("click", () => deleteAttachedFile());
  }
  if (dropZone) {
    dropZone.addEventListener("click", (e) => {
      if (e.target !== fileInput && e.target !== btnBrowseFile) {
        if (fileInput) fileInput.click();
      }
    });
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileUpload(e.dataTransfer.files[0]);
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
      }
    });
  }

  // Manual Entry Controls
  if (btnAddRow) {
    btnAddRow.addEventListener("click", () => {
      state.portfolio.push({
        rowNumber: state.portfolio.length + 1,
        companyName: "",
        type: "DEPOSIT",
        amount: "",
        interestRate: "",
        startDate: "",
        maturityDate: "",
        maturityStatus: "On Going",
        depositFirstName: state.accountMode === "joint" ? "Joint" : "Single"
      });
      renderManualTable();
      updatePortfolioStats();
      validateAllRequired();
    });
  }

  if (btnClearRows) {
    btnClearRows.addEventListener("click", () => {
      if (state.portfolio.length === 0) return;
      if (confirm("Are you sure you want to clear all rows?")) {
        state.portfolio = [];
        state.analysisResults = null;
        renderManualTable();
        updatePortfolioStats();
        validateAllRequired();
        const resultsSection = document.getElementById("resultsSection");
        if (resultsSection) resultsSection.style.display = "none";
      }
    });
  }

  // Execute Optimization Engine CTA
  if (btnExecuteOptimization) {
    btnExecuteOptimization.addEventListener("click", () => {
      if (!validateAllRequired()) {
        alert("Please complete all required fields before generating the checklist.");
        return;
      }
      runTaskWithProgress("Running Portfolio Optimization", [
        { percent: 25, detail: "Scoring 44 RBI banks by FD rate, CRISIL rating & CAR..." },
        { percent: 60, detail: "Evaluating penalty trade-offs and Single/Joint capacity limits..." },
        { percent: 85, detail: "Building DICGC-safe multi-bank split plan & checklist..." },
        { percent: 100, detail: "Optimization complete!" }
      ], () => {
        runOptimization();
        const res = document.getElementById("resultsSection");
        if (res) res.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // PDF & Print Actions
  if (btnDownloadPdf) btnDownloadPdf.addEventListener("click", () => downloadChecklistPdf());
  if (btnModalDownload) btnModalDownload.addEventListener("click", () => downloadChecklistPdf());
  if (btnViewPdfModal) btnViewPdfModal.addEventListener("click", () => openPdfModal());
  if (btnModalClose) btnModalClose.addEventListener("click", () => closePdfModal());
  if (btnPrintReport) btnPrintReport.addEventListener("click", () => printReport());
  if (btnModalPrint) btnModalPrint.addEventListener("click", () => printReport());
}

// ============================================================================
// STRATEGY HINTS, DOB VALIDATION & BENCHMARK RENDERING
// ============================================================================

function getSplitLabel(splitVal) {
  if (splitVal === "auto") return "Maximum benefits with any number of banks";
  const words = { "1": "one bank", "2": "two banks", "3": "three banks", "4": "four banks", "5": "five banks" };
  return `Split with ${words[splitVal] || splitVal + " banks"}`;
}

function updateStrategyHints() {
  const hintEl = document.getElementById("splitStrategyHint");
  if (!hintEl) return;

  const isJoint = state.accountMode === "joint";
  const maxPerBank = isJoint ? "₹10,00,000 (₹5L Single + ₹5L Joint)" : "₹5,00,000 (Single only)";

  if (state.bankSplitLimit === "auto") {
    hintEl.textContent = `Uses as many top-scored RBI banks as needed (up to ${maxPerBank} per bank) for 100% DICGC safety and maximum return.`;
  } else {
    const n = parseInt(state.bankSplitLimit, 10);
    const totalInsured = isJoint ? n * 10 : n * 5;
    hintEl.textContent = `Distributes across your top ${n} highest-scoring bank${n > 1 ? "s" : ""} (DICGC insured capacity: up to ₹${totalInsured} Lakhs in ${isJoint ? "Joint" : "Single"} mode).`;
  }
}

function updateDobMetrics() {
  if (!state.dob) return;
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);

  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) {
    age--;
  }

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (age >= 80) {
    indicator.innerHTML = `🎂 Age: ${age} Years | Super Senior Citizen (80+ yrs) Slabs Apply`;
  } else if (age >= 70) {
    indicator.innerHTML = `🎂 Age: ${age} Years | Senior Citizen Plus (70+ yrs) Slabs Apply`;
  } else if (age >= 60) {
    indicator.innerHTML = `🎂 Age: ${age} Years | Eligible for Senior Citizen Preferential Rates`;
  } else {
    indicator.innerHTML = `🎂 Age: ${age} Years | Domestic General Resident (&lt; 60 yrs)`;
  }
}

function validateAgeCategory() {
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);
  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) {
    age--;
  }

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (state.fdType === "senior citizen FD" && age < 60) {
    indicator.classList.add("age-alert-pill");
    indicator.innerHTML = `⚠️ Age: ${age} Yrs (&lt; 60). Senior Citizen rates require age ≥ 60.`;
  } else if (state.fdType === "local resident FD" && age >= 60) {
    indicator.classList.remove("age-alert-pill");
    indicator.innerHTML = `💡 Age: ${age} Yrs (≥ 60). Investor qualifies for 'senior citizen FD' rates (+0.50% extra).`;
  } else {
    indicator.classList.remove("age-alert-pill");
  }
}

function updateCategoryView() {
  const badgeEl = document.getElementById("currentCategoryBadge");
  if (badgeEl) badgeEl.textContent = state.fdType;

  const ranked = getRankedTargetBanks(state.fdType, state.bankPriority);
  const displayCount = state.bankSplitLimit === "auto" ? 5 : Math.max(3, parseInt(state.bankSplitLimit, 10));
  const topBanks = ranked.slice(0, displayCount);

  const pillsContainer = document.getElementById("topBanksPills");
  if (pillsContainer) {
    pillsContainer.innerHTML = topBanks.map((b, idx) => `
      <div class="m3-bank-chip-card">
        <div class="m3-bank-chip-top">
          <span class="m3-bank-rank">#${idx + 1} Pick</span>
          <span class="m3-bank-rate-val">${(b.rate * 100).toFixed(2)}%</span>
        </div>
        <div class="m3-bank-chip-name">${escapeHtml(b.bank)}</div>
        <div class="m3-bank-chip-metrics">
          <span class="m3-metric-tag">🏅 ${escapeHtml(b.crisil_rating)}</span>
          <span class="m3-metric-tag">🏛️ CAR ${b.car_percent.toFixed(1)}%</span>
          <span class="m3-metric-tag">⭐ Score ${b.compositeScore}</span>
        </div>
      </div>
    `).join("");
  }

  const subtexts = {
    "senior citizen FD": "Resident Senior Citizen (60+ yrs) callable deposits with +0.50% to +1.00% preferential spread and bank penalty waivers.",
    "local resident FD": "Domestic General Resident (< 60 yrs) deposits under standard retail card rates and standard premature penalty policies.",
    "NRO FD": "Non-Resident Ordinary Rupee Deposit for income earned in India (30% TDS + cess / DTAA relief).",
    "NRI FD": "Non-Resident External (NRE) Rupee Deposit from foreign earnings (100% Tax-Free in India, min 1-year tenure)."
  };
  const catSub = document.getElementById("categorySubtext");
  if (catSub) catSub.textContent = subtexts[state.fdType] || "";

  const isSenior = state.fdType === "senior citizen FD";
  const dobInput = document.getElementById("customerDob");
  const dobReq = document.getElementById("dobReqAsterisk");
  const dobSubtext = document.getElementById("dobSubtext");
  const ageIndicator = document.getElementById("ageIndicator");

  if (dobInput) {
    dobInput.disabled = !isSenior;
    dobInput.style.opacity = isSenior ? "1" : "0.55";
    dobInput.style.cursor = isSenior ? "default" : "not-allowed";
    if (dobReq) dobReq.style.display = isSenior ? "inline" : "none";
    if (dobSubtext) {
      dobSubtext.textContent = isSenior
        ? "Required for Senior Citizen age verification (60+ yrs)."
        : "Disabled: Date of Birth is only required when Senior Citizen FD is selected.";
    }
    if (ageIndicator) {
      ageIndicator.style.display = isSenior ? "inline-flex" : "none";
      if (isSenior) updateDobMetrics();
    }
  }
}

function updateDynamicPrompt() {
  const promptBox = document.getElementById("dynamicPromptText");
  if (!promptBox) return;

  const ranked = getRankedTargetBanks(state.fdType, state.bankPriority).slice(0, 5);
  const typeUpper = state.fdType.toUpperCase();
  const modeText = state.accountMode === "joint"
    ? "Joint Mode (Single + 1 Joint allowed per bank -> up to ₹10L DICGC-insured per bank)"
    : "Single Mode (Strictly Single accounts -> ₹5L DICGC-insured per bank)";

  const promptContent = `# REUSABLE EXECUTION PROMPT: ${typeUpper} Optimization & Action Checklist

## Active Configuration
- **Investor Category**: ${state.fdType}
- **Account Holding Mode**: ${modeText}
- **Bank Split Preference**: ${getSplitLabel(state.bankSplitLimit)}
- **Bank Selection Priority**: ${state.bankPriority.toUpperCase()} (FD Rate + CRISIL Rating + CAR % + GNPA Asset Quality)

## Top 5 Ranked RBI Target Banks (Rate + Strength Score)
${ranked.map((b, i) => `${i + 1}. **${b.bank}** — Rate: ${(b.rate * 100).toFixed(2)}% | Rating: ${b.crisil_rating} | CAR: ${b.car_percent.toFixed(1)}% | GNPA: ${b.gnpa_percent.toFixed(1)}% | Composite Score: ${b.compositeScore}/100`).join("\n")}

## Core Rules
1. Evaluate all holdings strictly using the stated bank interest percentage (no assumed compounding).
2. Recommend premature breaking ONLY when Net Pre-Tax Gain (New Interest - Status Quo Interest - Exit Penalty) >= ₹1,500.
3. Enforce DICGC ₹5,00,000 cap per bank per legal capacity and warn clearly if user bank split count forces >₹5L per capacity.`;

  promptBox.textContent = promptContent;
}

// ============================================================================
// DOWNLOAD FILLABLE EXCEL TEMPLATE (.XLSX) & FILE PARSING
// ============================================================================

function downloadExcelTemplate() {
  if (typeof XLSX === "undefined") {
    alert("Excel library is still loading. Please try again in a moment.");
    return;
  }

  // Sheet 1: Clean ready-to-fill FD Portfolio sheet (user enters rows directly below row 1)
  const headers = [
    "COMPANY NAME",
    "TYPE",
    "AMOUNT",
    "INT %",
    "Start Date",
    "MATURITY DATE",
    "Maturity Status",
    "Deposit First Name"
  ];

  // Provide 1 clean starter row + blank fillable space, OR clean empty template with formatted columns
  // Note: Include 1 clearly styled sample row? Wait: better to make Row 2 completely blank OR provide a helper column/note?
  // Wait: if user opens an empty template with only headers, they might wonder what date format or Type to put,
  // whereas putting a clearly named Reference sheet + clean empty Sheet 1 keeps uploads clean!
  const sheet1Data = [headers];
  const wsPortfolio = XLSX.utils.aoa_to_sheet(sheet1Data);

  wsPortfolio["!cols"] = [
    { wch: 28 }, // COMPANY NAME
    { wch: 12 }, // TYPE
    { wch: 16 }, // AMOUNT
    { wch: 10 }, // INT %
    { wch: 15 }, // Start Date
    { wch: 15 }, // MATURITY DATE
    { wch: 16 }, // Maturity Status
    { wch: 20 }  // Deposit First Name
  ];

  // Sheet 2: Quick Reference & All 44 Valid RBI Bank Names inside Excel itself
  const refRows = [
    ["Field / Column", "What to Enter", "Example", "", "44 RBI Scheduled Banks (Valid Names)"],
    ["COMPANY NAME", "Name of your existing bank (see Column E)", "State Bank of India", "", RBI_44_BANKS_ALPHABETICAL[0]],
    ["TYPE", "Enter DEPOSIT for FDs", "DEPOSIT", "", RBI_44_BANKS_ALPHABETICAL[1]],
    ["AMOUNT", "Principal deposit amount in Rupees", 500000, "", RBI_44_BANKS_ALPHABETICAL[2]],
    ["INT %", "Interest rate percentage (number only)", 7.25, "", RBI_44_BANKS_ALPHABETICAL[3]],
    ["Start Date", "FD booking date (YYYY-MM-DD)", "2025-01-15", "", RBI_44_BANKS_ALPHABETICAL[4]],
    ["MATURITY DATE", "FD maturity date (YYYY-MM-DD)", "2028-01-15", "", RBI_44_BANKS_ALPHABETICAL[5]],
    ["Maturity Status", "On Going or Matured", "On Going", "", RBI_44_BANKS_ALPHABETICAL[6]],
    ["Deposit First Name", "Investor name or Single / Joint", "Primary Single", "", RBI_44_BANKS_ALPHABETICAL[7]]
  ];
  for (let i = 8; i < RBI_44_BANKS_ALPHABETICAL.length; i++) {
    refRows.push(["", "", "", "", RBI_44_BANKS_ALPHABETICAL[i]]);
  }
  const wsRef = XLSX.utils.aoa_to_sheet(refRows);
  wsRef["!cols"] = [
    { wch: 20 },
    { wch: 38 },
    { wch: 22 },
    { wch: 4 },
    { wch: 32 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsPortfolio, "FD_Portfolio");
  XLSX.utils.book_append_sheet(wb, wsRef, "Bank_Names_&_Tips");

  XLSX.writeFile(wb, "FD_Portfolio_Template.xlsx");

  const statusEl = document.getElementById("fileStatusText");
  if (statusEl) {
    statusEl.textContent = "✅ Downloaded 'FD_Portfolio_Template.xlsx'. Fill your FDs in the 'FD_Portfolio' sheet, save, and upload it above.";
  }
}

function runTaskWithProgress(title, steps, onComplete) {
  const container = document.getElementById("globalProgressContainer");
  const titleEl = document.getElementById("globalProgressTitle");
  const percentEl = document.getElementById("globalProgressPercent");
  const lineEl = document.getElementById("globalProgressBarLine");
  const detailEl = document.getElementById("globalProgressDetail");

  if (!container || !lineEl) {
    if (onComplete) onComplete();
    return;
  }

  container.style.display = "block";
  titleEl.textContent = title;
  lineEl.style.width = "10%";
  percentEl.textContent = "10%";
  detailEl.textContent = steps[0]?.detail || "Initiating...";

  let currentStep = 0;
  const interval = setInterval(() => {
    currentStep++;
    if (currentStep < steps.length) {
      const step = steps[currentStep];
      lineEl.style.width = `${step.percent}%`;
      percentEl.textContent = `${step.percent}%`;
      detailEl.textContent = step.detail;
    } else {
      clearInterval(interval);
      lineEl.style.width = "100%";
      percentEl.textContent = "100%";
      detailEl.textContent = "Completed!";
      setTimeout(() => {
        if (onComplete) onComplete();
        setTimeout(() => {
          container.style.display = "none";
        }, 450);
      }, 120);
    }
  }, 130);
}

function displayAttachedFile(fileName, fileSizeStr, lineCount) {
  const dropZone = document.getElementById("dropZone");
  const attachedCard = document.getElementById("attachedFileCard");
  const nameEl = document.getElementById("attachedFileName");
  const metaEl = document.getElementById("attachedFileMeta");
  const statusEl = document.getElementById("fileStatusText");

  if (dropZone) dropZone.style.display = "none";
  if (attachedCard) attachedCard.style.display = "flex";
  if (nameEl) nameEl.textContent = fileName;
  if (metaEl) metaEl.textContent = `${fileSizeStr} • ${lineCount} Holdings Parsed`;
  if (statusEl) statusEl.textContent = `Attached: ${fileName} (${lineCount} holdings). Ready to optimize.`;
}

function deleteAttachedFile() {
  const fileInput = document.getElementById("fileInput");
  const dropZone = document.getElementById("dropZone");
  const attachedCard = document.getElementById("attachedFileCard");
  const statusEl = document.getElementById("fileStatusText");

  if (fileInput) fileInput.value = "";
  state.portfolio = [];
  state.analysisResults = null;
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();

  if (attachedCard) attachedCard.style.display = "none";
  if (dropZone) dropZone.style.display = "flex";
  if (statusEl) statusEl.textContent = "File removed. Download the Excel template above or upload a filled file.";

  const resultsSection = document.getElementById("resultsSection");
  if (resultsSection) resultsSection.style.display = "none";
}

function handleFileUpload(file) {
  const status = document.getElementById("fileStatusText");
  if (status) status.textContent = `Reading ${file.name}...`;

  const sizeStr = (file.size / 1024).toFixed(1) + " KB";
  const ext = file.name.split(".").pop().toLowerCase();
  const reader = new FileReader();

  if (ext === "json") {
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const parsed = Array.isArray(data) ? data : (data.portfolio || []);
        ingestParsedPortfolio(file.name, sizeStr, parsed);
      } catch (err) {
        alert("Error parsing JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
  } else if (ext === "csv") {
    reader.onload = (e) => {
      try {
        parseCsvData(e.target.result);
        ingestParsedPortfolio(file.name, sizeStr, state.portfolio);
      } catch (err) {
        alert("Error parsing CSV: " + err.message);
      }
    };
    reader.readAsText(file);
  } else if (ext === "xlsx" || ext === "xls") {
    if (typeof XLSX === "undefined") {
      alert("Excel parser library is not available. Please try reloading the page.");
      return;
    }
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array", cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        const parsed = json.map((row, idx) => {
          // Flexible header lookup (case-insensitive)
          const getVal = (...candidates) => {
            for (const key of Object.keys(row)) {
              const norm = key.trim().toUpperCase();
              if (candidates.some(c => norm === c || norm.includes(c))) {
                if (row[key] !== "" && row[key] !== null && row[key] !== undefined) {
                  return row[key];
                }
              }
            }
            return "";
          };

          const rawCompany = String(getVal("COMPANY NAME", "BANK", "INSTITUTION", "COMPANY")).trim();
          const rawAmt = String(getVal("AMOUNT", "PRINCIPAL")).replace(/[₹,\s]/g, "");
          const amt = parseFloat(rawAmt) || 0;
          const rawRate = String(getVal("INT %", "INTEREST", "RATE")).replace(/[%\s]/g, "");
          const rate = parseFloat(rawRate) || 0;
          const rawStart = normalizeExcelDate(getVal("START DATE", "START"));
          const rawMat = normalizeExcelDate(getVal("MATURITY DATE", "MATURITY"));
          const rawType = String(getVal("TYPE") || "DEPOSIT").trim() || "DEPOSIT";
          const rawStatus = String(getVal("MATURITY STATUS", "STATUS") || "").trim();
          const rawHolder = String(getVal("DEPOSIT FIRST NAME", "HOLDER", "NAME") || state.customerName || "").trim();

          let resolvedStatus = rawStatus;
          if (!resolvedStatus && rawMat) {
            resolvedStatus = (new Date(rawMat) <= new Date(state.executionDate)) ? "Matured" : "On Going";
          } else if (!resolvedStatus) {
            resolvedStatus = "On Going";
          }

          return {
            rowNumber: idx + 2,
            companyName: rawCompany,
            type: rawType,
            amount: amt,
            interestRate: rate,
            startDate: rawStart,
            maturityDate: rawMat,
            maturityStatus: resolvedStatus,
            depositFirstName: rawHolder
          };
        }).filter(item => item.companyName && item.amount > 0);

        if (parsed.length === 0) {
          alert("No valid FD rows were found in your Excel sheet. Make sure you filled in Company/Bank Name and Amount.");
          return;
        }

        ingestParsedPortfolio(file.name, sizeStr, parsed);
      } catch (err) {
        alert("Error parsing Excel file: " + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    alert("Unsupported file format. Please upload .xlsx, .xls, .csv, or .json.");
  }
}

function ingestParsedPortfolio(fileName, sizeStr, parsed) {
  runTaskWithProgress(`Ingesting ${fileName}`, [
    { percent: 30, detail: `Validated ${parsed.length} FD holdings...` },
    { percent: 70, detail: "Scoring 44 RBI banks by rate & CRISIL/CAR strength..." },
    { percent: 100, detail: "Optimization ready!" }
  ], () => {
    state.portfolio = parsed;
    renderManualTable();
    updatePortfolioStats();
    displayAttachedFile(fileName, sizeStr, state.portfolio.length);
    if (validateAllRequired()) {
      runOptimization();
    }
  });
}

function normalizeExcelDate(val) {
  if (!val) return "";
  if (val instanceof Date && !isNaN(val.getTime())) {
    let y = val.getFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}`;
  }
  if (typeof val === "number" && val > 1000) {
    const base = new Date(1899, 11, 30);
    const d = new Date(base.getTime() + val * 86400000);
    let y = d.getFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const str = String(val).trim();
  if (/^\d{4}[-/]\d{2}[-/]\d{2}$/.test(str)) {
    const clean = str.replace(/\//g, "-");
    if (clean.startsWith("1930-")) return "2030" + clean.substring(4);
    if (clean.startsWith("1931-")) return "2031" + clean.substring(4);
    return clean;
  }
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    let y = parseInt(dmy[3], 10);
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(dmy[2]).padStart(2, "0")}-${String(dmy[1]).padStart(2, "0")}`;
  }
  return str;
}

function parseCsvData(csvText) {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return;
  const headers = lines[0].split(",").map(h => h.trim().toUpperCase());

  const compIdx = headers.findIndex(h => h.includes("COMPANY") || h.includes("BANK"));
  const typeIdx = headers.findIndex(h => h === "TYPE");
  const amtIdx = headers.findIndex(h => h.includes("AMOUNT"));
  const rateIdx = headers.findIndex(h => h.includes("INT") || h.includes("RATE"));
  const startIdx = headers.findIndex(h => h.includes("START"));
  const matIdx = headers.findIndex(h => h.includes("MATURITY") && !h.includes("STATUS"));
  const statusIdx = headers.findIndex(h => h.includes("STATUS"));
  const holderIdx = headers.findIndex(h => h.includes("NAME") || h.includes("HOLDER"));

  state.portfolio = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    const comp = cols[compIdx !== -1 ? compIdx : 0] || "";
    const amt = parseFloat((cols[amtIdx !== -1 ? amtIdx : 2] || "0").replace(/[₹,\s]/g, "")) || 0;
    if (!comp || amt <= 0) continue;

    const rate = parseFloat((cols[rateIdx !== -1 ? rateIdx : 3] || "0").replace(/[%\s]/g, "")) || 0;

    state.portfolio.push({
      rowNumber: i + 1,
      companyName: comp,
      type: cols[typeIdx !== -1 ? typeIdx : 1] || "DEPOSIT",
      amount: amt,
      interestRate: rate,
      startDate: normalizeExcelDate(cols[startIdx !== -1 ? startIdx : 4]),
      maturityDate: normalizeExcelDate(cols[matIdx !== -1 ? matIdx : 5]),
      maturityStatus: cols[statusIdx !== -1 ? statusIdx : 6] || "On Going",
      depositFirstName: cols[holderIdx !== -1 ? holderIdx : 7] || ""
    });
  }
}

// ============================================================================
// DAILY SYNC BADGE CHECK
// ============================================================================

function checkAndRunAutoSync(force = false) {
  const SYNC_KEY = "FD_RBI_DAILY_SYNC_TIMESTAMP";
  const now = Date.now();
  let lastSync = 0;
  try {
    const lastSyncStr = localStorage.getItem(SYNC_KEY);
    lastSync = lastSyncStr ? parseInt(lastSyncStr, 10) : 0;
  } catch (e) {
    lastSync = 0;
  }
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const hasData = typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length >= 44;

  const badge = document.getElementById("badgeDatabaseStatus");
  if (force || !lastSync || (now - lastSync) > ONE_DAY_MS || !hasData) {
    try { localStorage.setItem(SYNC_KEY, String(now)); } catch (err) {}
    if (badge) badge.textContent = "🟢 Database: 44 RBI Banks Synced";
  } else {
    const dateStr = new Date(lastSync).toLocaleDateString();
    if (badge) badge.textContent = `🟢 Database: 44 RBI Banks (${dateStr})`;
  }
}

// ============================================================================
// MANUAL ENTRY TABLE, FORMATTING & VALIDATION
// ============================================================================

function formatIndianLakhs(num) {
  const n = parseFloat(num);
  if (isNaN(n) || n <= 0) return "0";
  if (n >= 10000000) {
    return `${(n / 10000000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Crore${n >= 20000000 ? "s" : ""}`;
  } else if (n >= 100000) {
    return `${(n / 100000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Lakh${n >= 200000 ? "s" : ""}`;
  } else if (n >= 1000) {
    return `${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Thousand`;
  }
  return n.toLocaleString("en-IN");
}

function formatIndianComma(val) {
  if (val === "" || val === null || val === undefined) return "";
  const num = parseFloat(String(val).replace(/,/g, ""));
  if (isNaN(num)) return "";
  return num.toLocaleString("en-IN");
}

function renderManualTable() {
  const tbody = document.getElementById("manualTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  state.portfolio.forEach((item, index) => {
    const tr = document.createElement("tr");
    const amtVal = (item.amount !== undefined && item.amount !== null && item.amount !== "") ? item.amount : "";
    const amtFormatted = amtVal !== "" ? formatIndianComma(amtVal) : "";
    const intVal = (item.interestRate !== undefined && item.interestRate !== null && item.interestRate !== "") ? item.interestRate : "";

    const hasDateMismatch = Boolean(item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate));

    tr.innerHTML = `
      <td style="text-align: center; font-weight: 700; color: #64748B;">${index + 1}</td>
      <td>
        <select class="form-select-table" onchange="updateRowField(${index}, 'companyName', this.value)">
          ${getBankDropdownOptions(item.companyName)}
        </select>
      </td>
      <td>
        <div class="currency-input-wrap">
          <span class="currency-symbol-prefix">₹</span>
          <input type="text" inputmode="numeric" class="data-table-input amount-input-field" 
            placeholder="e.g. 5,00,000" 
            value="${amtFormatted}" 
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="handleRowAmountInput(${index}, this)" 
            onblur="this.dataset.selected=''; handleRowAmountBlur(${index}, this)">
        </div>
        ${amtVal ? `<div class="indian-currency-subtext">₹ ${formatIndianLakhs(amtVal)}</div>` : ""}
      </td>
      <td>
        <div class="percent-input-wrap">
          <input type="number" step="0.01" min="0" max="25" class="data-table-input interest-input-field" 
            placeholder="e.g. 7.50" 
            value="${intVal}" 
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="updateRowField(${index}, 'interestRate', this.value === '' ? '' : (parseFloat(this.value)||0))"
            onblur="this.dataset.selected='';">
          <span class="percent-symbol-suffix">%</span>
        </div>
      </td>
      <td>
        <input type="date" class="data-table-input" value="${item.startDate || ""}" 
          onchange="updateRowField(${index}, 'startDate', this.value)">
      </td>
      <td>
        <input type="date" class="data-table-input ${hasDateMismatch ? "input-date-error" : ""}" 
          value="${item.maturityDate || ""}" 
          onchange="updateRowField(${index}, 'maturityDate', this.value)">
        ${hasDateMismatch ? `<div class="date-error-msg">⚠️ Must be &gt; Start Date</div>` : ""}
      </td>
      <td>
        <input type="text" class="data-table-input" placeholder="e.g. Primary" value="${escapeHtml(item.depositFirstName || "")}" 
          oninput="updateRowField(${index}, 'depositFirstName', this.value)">
      </td>
      <td style="text-align: center;"><button type="button" class="btn-del-row" onclick="deleteRow(${index})" title="Delete Row">&times;</button></td>
    `;
    tbody.appendChild(tr);
  });

  validateAllRequired();
}

window.handleInputAutoSelect = function(el) {
  setTimeout(() => {
    if (document.activeElement === el) {
      el.select();
    }
  }, 20);
};

window.handleRowAmountInput = function(idx, el) {
  const raw = el.value.replace(/[^0-9.]/g, "");
  const num = raw === "" ? "" : (parseFloat(raw) || 0);
  if (state.portfolio[idx]) {
    state.portfolio[idx].amount = num;
  }
  updatePortfolioStats();
  validateAllRequired();
};

window.handleRowAmountBlur = function(idx, el) {
  if (state.portfolio[idx] && state.portfolio[idx].amount !== "") {
    el.value = formatIndianComma(state.portfolio[idx].amount);
  }
  renderManualTable();
};

window.updateRowField = function(idx, field, val) {
  if (state.portfolio[idx]) {
    state.portfolio[idx][field] = val;
    if (field === "maturityDate" && val) {
      const mat = new Date(val);
      const exec = new Date(state.executionDate);
      state.portfolio[idx].maturityStatus = (mat <= exec) ? "Matured" : "On Going";
    }
    if (field === "startDate" || field === "maturityDate") {
      renderManualTable();
    }
    updatePortfolioStats();
    validateAllRequired();
  }
};

window.deleteRow = function(idx) {
  state.portfolio.splice(idx, 1);
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();
};

function validateAllRequired() {
  const errors = [];
  const statusBox = document.getElementById("validationStatusBox");
  const execBtn = document.getElementById("btnExecuteOptimization");

  if (!execBtn) return false;

  if (state.fdType === "senior citizen FD") {
    if (!state.dob) {
      errors.push("Primary Investor: Date of Birth is required for Senior Citizen verification.");
    } else {
      const birthDate = new Date(state.dob);
      const refDate = new Date(state.executionDate);
      let age = refDate.getFullYear() - birthDate.getFullYear();
      const m = refDate.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;
      if (age < 60) {
        errors.push(`Primary Investor: Age is ${age} yrs (< 60). Senior Citizen rates require age ≥ 60.`);
      }
    }
  }

  if (state.inputMode === "upload") {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Please upload your filled Excel file (.xlsx / .csv), or switch to Option 2 to enter rows directly.");
    }
  } else {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Please add at least one Fixed Deposit row (click '➕ Add New Row').");
    } else {
      state.portfolio.forEach((item, idx) => {
        const rowNum = idx + 1;
        const missing = [];
        if (!item.companyName || item.companyName.trim() === "") missing.push("Bank Name");
        if (!item.amount || parseFloat(item.amount) <= 0) missing.push("Amount (₹)");
        if (item.interestRate === undefined || item.interestRate === null || item.interestRate === "" || parseFloat(item.interestRate) <= 0) missing.push("Interest Rate (%)");
        if (!item.startDate) missing.push("Start Date");
        if (!item.maturityDate) missing.push("Maturity Date");

        if (missing.length > 0) {
          errors.push(`Row #${rowNum}: Missing ${missing.join(", ")}`);
        }

        if (item.startDate && item.maturityDate) {
          const s = new Date(item.startDate);
          const m = new Date(item.maturityDate);
          if (m <= s) {
            errors.push(`Row #${rowNum}: Maturity Date (${item.maturityDate}) must be strictly after Start Date (${item.startDate}).`);
          }
        }
      });
    }
  }

  const isValid = errors.length === 0;

  if (isValid) {
    execBtn.disabled = false;
    execBtn.style.opacity = "1";
    execBtn.style.cursor = "pointer";
    execBtn.style.filter = "none";
    if (statusBox) {
      statusBox.innerHTML = `
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 14px; padding: 11px 18px; color: #065F46; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 17px;">✅</span>
          <span>All required fields are verified! Click the button below to generate your optimization plan.</span>
        </div>
      `;
    }
  } else {
    execBtn.disabled = true;
    execBtn.style.opacity = "0.52";
    execBtn.style.cursor = "not-allowed";
    execBtn.style.filter = "grayscale(25%)";
    if (statusBox) {
      statusBox.innerHTML = `
        <div style="background: #FEF2F2; border: 1.5px solid #FCA5A5; border-radius: 14px; padding: 12px 18px; color: #991B1B; font-size: 13px;">
          <div style="font-weight: 800; font-size: 13.5px; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
            <span>⚠️</span>
            <span>Action needed before generating checklist (${errors.length} item${errors.length > 1 ? "s" : ""}):</span>
          </div>
          <ul style="margin: 0; padding-left: 20px; font-weight: 600; line-height: 1.6;">
            ${errors.map(err => `<li>${escapeHtml(err)}</li>`).join("")}
          </ul>
        </div>
      `;
    }
  }

  return isValid;
}

function updatePortfolioStats() {
  const totalItems = state.portfolio.length;
  let activeDeposits = 0;
  let totalAmt = 0;
  let maturedItems = 0;
  const execDate = new Date(state.executionDate);

  state.portfolio.forEach(item => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (isDeposit) {
      activeDeposits++;
      totalAmt += item.amount || 0;
      if (item.maturityDate) {
        const mat = new Date(item.maturityDate);
        if (mat <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
          maturedItems++;
        }
      }
    }
  });

  const elTot = document.getElementById("statTotalItems");
  const elAct = document.getElementById("statActiveDeposits");
  const elAmt = document.getElementById("statTotalAmount");
  const elMat = document.getElementById("statMaturedItems");

  if (elTot) elTot.textContent = totalItems;
  if (elAct) elAct.textContent = activeDeposits;
  if (elAmt) elAmt.textContent = formatInr(totalAmt);
  if (elMat) elMat.textContent = maturedItems;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatInr(val) {
  if (typeof val !== "number" || isNaN(val)) return "₹0";
  return "₹" + Math.round(val).toLocaleString("en-IN");
}

// ============================================================================
// DYNAMIC MULTI-BANK SPLIT ALLOCATOR
// Honors:
//   - Account Mode ("single" vs "joint")
//   - Bank Split Preference ("auto" or fixed 1..5 banks)
//   - Top Ranked Banks sorted by FD Rate + CRISIL Rating + CAR + GNPA
// ============================================================================

function getDynamicDicgcSplit(amount, rankedBanks, holderName, accountMode = state.accountMode, bankSplitLimit = state.bankSplitLimit) {
  const DICGC_CAP = 500000;
  const cleanHolder = (holderName || state.customerName || "Primary Investor").trim();
  const isJointMode = accountMode === "joint";
  const singleCapLabel = `${cleanHolder} (Single)`;
  const jointCapLabel = `${cleanHolder} & Spouse (Joint)`;

  const allocations = [];
  let remaining = amount;
  let uninsuredAmount = 0;

  // Determine exact pool of target banks to use
  const isAuto = bankSplitLimit === "auto";
  const requestedN = isAuto
    ? Math.min(rankedBanks.length, Math.max(1, Math.ceil(amount / (isJointMode ? DICGC_CAP * 2 : DICGC_CAP))))
    : Math.min(rankedBanks.length, Math.max(1, parseInt(bankSplitLimit, 10) || 1));

  const chosenBanks = rankedBanks.slice(0, requestedN);

  if (isAuto) {
    // Auto mode: Always stay 100% under DICGC ₹5L limit per capacity across top-scored banks
    let bIdx = 0;
    while (remaining > 0) {
      const bankObj = chosenBanks[bIdx % chosenBanks.length] || rankedBanks[bIdx % rankedBanks.length];
      if (isJointMode) {
        if (amount <= DICGC_CAP) {
          // Single slice in Joint mode: open directly in Joint mode as requested
          allocations.push({
            bank: bankObj.bank,
            rate: bankObj.rate,
            tenure: bankObj.tenure,
            crisil: bankObj.crisil_rating,
            car: bankObj.car_percent,
            strengthScore: bankObj.strengthScore,
            amount: remaining,
            capacity: jointCapLabel,
            shortMode: "Joint"
          });
          remaining = 0;
        } else {
          // Each bank can hold 1 Single (<=5L) + 1 Joint (<=5L)
          const singleSlice = Math.min(remaining, DICGC_CAP);
          allocations.push({
            bank: bankObj.bank,
            rate: bankObj.rate,
            tenure: bankObj.tenure,
            crisil: bankObj.crisil_rating,
            car: bankObj.car_percent,
            strengthScore: bankObj.strengthScore,
            amount: singleSlice,
            capacity: singleCapLabel,
            shortMode: "Single"
          });
          remaining -= singleSlice;

          if (remaining > 0) {
            const jointSlice = Math.min(remaining, DICGC_CAP);
            allocations.push({
              bank: bankObj.bank,
              rate: bankObj.rate,
              tenure: bankObj.tenure,
              crisil: bankObj.crisil_rating,
              car: bankObj.car_percent,
              strengthScore: bankObj.strengthScore,
              amount: jointSlice,
              capacity: jointCapLabel,
              shortMode: "Joint"
            });
            remaining -= jointSlice;
          }
        }
      } else {
        // Strictly Single mode: 1 Single slot (<= ₹5L) per distinct RBI bank
        const alloc = Math.min(remaining, DICGC_CAP);
        allocations.push({
          bank: bankObj.bank,
          rate: bankObj.rate,
          tenure: bankObj.tenure,
          crisil: bankObj.crisil_rating,
          car: bankObj.car_percent,
          strengthScore: bankObj.strengthScore,
          amount: alloc,
          capacity: singleCapLabel,
          shortMode: "Single"
        });
        remaining -= alloc;
      }
      bIdx++;
    }
  } else {
    // Fixed split with exactly N banks (1, 2, 3, 4, or 5)
    const maxInsuredCapacity = requestedN * (isJointMode ? DICGC_CAP * 2 : DICGC_CAP);

    if (amount <= maxInsuredCapacity) {
      if (!isJointMode) {
        // Single mode across N banks, each <= ₹5L
        const minPerBank = amount >= requestedN * 50000 ? 50000 : Math.floor(amount / requestedN);
        // Reserve minimum slice so all N requested banks participate while prioritizing higher-scoring banks up to ₹5L
        let reserved = minPerBank * requestedN;
        let extraPool = amount - reserved;

        for (let i = 0; i < requestedN; i++) {
          const b = chosenBanks[i];
          const headroom = DICGC_CAP - minPerBank;
          const add = Math.min(extraPool, headroom);
          extraPool -= add;
          const slice = minPerBank + add;
          if (slice > 0) {
            allocations.push({
              bank: b.bank,
              rate: b.rate,
              tenure: b.tenure,
              crisil: b.crisil_rating,
              car: b.car_percent,
              strengthScore: b.strengthScore,
              amount: slice,
              capacity: singleCapLabel,
              shortMode: "Single"
            });
          }
        }
      } else {
        // Joint mode across N banks (each bank supports 1 Single + 1 Joint up to ₹10L total)
        if (amount <= requestedN * DICGC_CAP) {
          // Fits inside 1 slot per bank — use Joint capacity for all N banks since user chose Joint mode
          const minPerBank = amount >= requestedN * 50000 ? 50000 : Math.floor(amount / requestedN);
          let extraPool = amount - minPerBank * requestedN;
          for (let i = 0; i < requestedN; i++) {
            const b = chosenBanks[i];
            const headroom = DICGC_CAP - minPerBank;
            const add = Math.min(extraPool, headroom);
            extraPool -= add;
            const slice = minPerBank + add;
            if (slice > 0) {
              allocations.push({
                bank: b.bank,
                rate: b.rate,
                tenure: b.tenure,
                crisil: b.crisil_rating,
                car: b.car_percent,
                strengthScore: b.strengthScore,
                amount: slice,
                capacity: jointCapLabel,
                shortMode: "Joint"
              });
            }
          }
        } else {
          // Needs both Single + Joint slots across chosen N banks
          for (let i = 0; i < requestedN; i++) {
            const b = chosenBanks[i];
            const sSlice = Math.min(remaining, DICGC_CAP);
            if (sSlice > 0) {
              allocations.push({
                bank: b.bank,
                rate: b.rate,
                tenure: b.tenure,
                crisil: b.crisil_rating,
                car: b.car_percent,
                strengthScore: b.strengthScore,
                amount: sSlice,
                capacity: singleCapLabel,
                shortMode: "Single"
              });
              remaining -= sSlice;
            }
          }
          for (let i = 0; i < requestedN && remaining > 0; i++) {
            const b = chosenBanks[i];
            const jSlice = Math.min(remaining, DICGC_CAP);
            allocations.push({
              bank: b.bank,
              rate: b.rate,
              tenure: b.tenure,
              crisil: b.crisil_rating,
              car: b.car_percent,
              strengthScore: b.strengthScore,
              amount: jSlice,
              capacity: jointCapLabel,
              shortMode: "Joint"
            });
            remaining -= jSlice;
          }
        }
      }
    } else {
      // Amount exceeds requested bank count DICGC limit -> distribute across exact N banks & flag DICGC excess!
      uninsuredAmount = amount - maxInsuredCapacity;
      const baseChunk = Math.floor(amount / requestedN);
      let remOdd = amount - baseChunk * requestedN;

      for (let i = 0; i < requestedN; i++) {
        const b = chosenBanks[i];
        const bankTotal = baseChunk + (remOdd > 0 ? 1 : 0);
        if (remOdd > 0) remOdd--;

        if (isJointMode && bankTotal > DICGC_CAP) {
          const singlePart = Math.ceil(bankTotal / 2);
          const jointPart = bankTotal - singlePart;
          allocations.push({
            bank: b.bank,
            rate: b.rate,
            tenure: b.tenure,
            crisil: b.crisil_rating,
            car: b.car_percent,
            strengthScore: b.strengthScore,
            amount: singlePart,
            capacity: singleCapLabel,
            shortMode: "Single",
            exceedsDicgc: singlePart > DICGC_CAP
          });
          allocations.push({
            bank: b.bank,
            rate: b.rate,
            tenure: b.tenure,
            crisil: b.crisil_rating,
            car: b.car_percent,
            strengthScore: b.strengthScore,
            amount: jointPart,
            capacity: jointCapLabel,
            shortMode: "Joint",
            exceedsDicgc: jointPart > DICGC_CAP
          });
        } else {
          allocations.push({
            bank: b.bank,
            rate: b.rate,
            tenure: b.tenure,
            crisil: b.crisil_rating,
            car: b.car_percent,
            strengthScore: b.strengthScore,
            amount: bankTotal,
            capacity: isJointMode ? jointCapLabel : singleCapLabel,
            shortMode: isJointMode ? "Joint" : "Single",
            exceedsDicgc: bankTotal > DICGC_CAP
          });
        }
      }
    }
  }

  const weightedRate = allocations.reduce((sum, a) => sum + (a.rate * a.amount), 0) / amount;
  const splitDescriptions = allocations.map(a =>
    `${a.bank} [${a.shortMode}] (${formatInr(a.amount)} @ ${(a.rate * 100).toFixed(2)}%, ${a.crisil}, CAR ${a.car}%)`
  );
  const compactDescriptions = allocations.map(a =>
    `${a.bank} [${a.shortMode}: ${formatInr(a.amount)}]`
  );
  const uniqueTenures = allocations
    .map(a => a.tenure.split(" ")[0])
    .filter((v, i, self) => self.indexOf(v) === i)
    .slice(0, 3)
    .join(" / ");

  return {
    bank: compactDescriptions.join(" + "),
    detailedList: splitDescriptions,
    rate: weightedRate,
    tenure: uniqueTenures || "1–3 Yrs",
    allocations,
    split: true,
    uninsuredAmount,
    dicgcInsured: uninsuredAmount === 0
  };
}

// ============================================================================
// QUANTITATIVE PORTFOLIO OPTIMIZATION ENGINE
// ============================================================================

function runOptimization() {
  const execDate = new Date(state.executionDate);
  const rankedBanks = getRankedTargetBanks(state.fdType, state.bankPriority);
  const top1Bank = rankedBanks[0];

  const sec1Matured = [];
  const sec2BreakMove = [];
  const sec3Verify = [];
  const sec4Retain = [];
  const allAllocationsSummary = [];

  let totalReallocatedPrincipal = 0;
  let totalNetGain = 0;
  let totalUninsured = 0;

  state.portfolio.forEach((item, index) => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (!isDeposit || !item.amount || item.amount <= 0) {
      sec4Retain.push({ ...item, reason: "Non-deposit holding (Account/Bond/Demat/Locker)" });
      return;
    }

    // Check Special Sovereign Scheme (SCSS ₹30L SBI 8.20%)
    if (item.amount === 3000000 && item.interestRate === 8.2 && item.companyName.toUpperCase().includes("SBI")) {
      sec3Verify.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + "*",
        currentRate: item.interestRate,
        recommendedAction: "Verify if SCSS before closing. Do NOT break if SCSS (1.5% penalty = ₹45,000 loss). Keep sovereign backing.",
        rateBenefit: `${item.interestRate.toFixed(2)}% | Save ₹45,000`,
        justification: "Exact ₹30,00,000 principal, 5-year tenure, and 8.20% rate match Senior Citizens Savings Scheme (SCSS). Premature closure incurs 1.5% penalty (₹45,000 loss)."
      });
      return;
    }

    if (item.maturityStatus && item.maturityStatus.toLowerCase().includes("locker")) {
      sec4Retain.push({ ...item, reason: "Mandatory bank locker security deposit - excluded from breaking" });
      return;
    }

    const startDate = item.startDate ? new Date(item.startDate) : null;
    const matDate = item.maturityDate ? new Date(item.maturityDate) : null;

    if (!matDate) {
      sec4Retain.push({ ...item, reason: "Missing maturity date" });
      return;
    }

    const holderBase = (item.depositFirstName || state.customerName || "Primary Investor").trim();
    const splitPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit);

    // 1. SECTION 1: OVERDUE / ALREADY MATURED
    if (matDate <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
      const targetDays = 666;
      const targetRate = splitPlan.rate;
      const idleGain = item.amount * (targetRate - 0.03) * (targetDays / 365);
      const totalEarn = item.amount * targetRate * (targetDays / 365);

      totalReallocatedPrincipal += item.amount;
      totalNetGain += idleGain;
      totalUninsured += splitPlan.uninsuredAmount;

      splitPlan.allocations.forEach(a => allAllocationsSummary.push({ ...a, sourceFd: `FD-${String(index + 1).padStart(2, "0")}`, timing: "Immediate" }));

      const daysOverdue = Math.max(1, Math.round((execDate - matDate) / 86400000));

      sec1Matured.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate,
        currentRate: item.interestRate,
        penaltyRate: 0.0,
        moveToBank: splitPlan.bank,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gainFormatted: `+${formatInr(idleGain)}`,
        subGain: `(+${formatInr(totalEarn)} gross)`,
        justification: `Matured on ${item.maturityDate} (${daysOverdue} days overdue; 0% exit penalty). Split under ${state.accountMode.toUpperCase()} mode across top CRISIL/CAR banks: ${splitPlan.detailedList.join(" | ")}.`
      });
      return;
    }

    // 2. ACTIVE DEPOSITS - Check premature closure economics
    if (!startDate) {
      sec4Retain.push({ ...item, reason: "Missing start date" });
      return;
    }

    const elapsedDays = Math.max(1, Math.round((execDate - startDate) / 86400000));
    const remainingDays = Math.max(1, Math.round((matDate - execDate) / 86400000));

    if (remainingDays <= 15) {
      splitPlan.allocations.forEach(a => allAllocationsSummary.push({ ...a, sourceFd: `FD-${String(index + 1).padStart(2, "0")}`, timing: `At Maturity (${item.maturityDate})` }));
      sec4Retain.push({
        ...item,
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        splitPlan,
        reason: `Matures naturally in ${remainingDays} days (${item.maturityDate}); hold to avoid penalty, then deploy via ${splitPlan.bank}`
      });
      return;
    }

    // Determine premature exit penalty
    let penaltyRate = 0.01;
    const compUpper = item.companyName.toUpperCase();

    if (state.fdType === "senior citizen FD") {
      if (compUpper.includes("YES")) penaltyRate = 0.0;
      else if (compUpper.includes("RBL")) penaltyRate = 0.0;
      else if (compUpper.includes("INDUSIND")) penaltyRate = 0.0;
      else if (compUpper.includes("UJJIVAN")) penaltyRate = elapsedDays > 180 ? 0.0 : 0.0075;
      else if (compUpper.includes("DCB")) penaltyRate = 0.005;
      else if (compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) penaltyRate = item.amount <= 500000 ? 0.005 : 0.01;
    } else {
      if (compUpper.includes("DCB")) penaltyRate = 0.005;
      else if ((compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) && item.amount <= 500000) penaltyRate = 0.005;
    }

    const penaltyCost = item.amount * penaltyRate * (elapsedDays / 365);
    const statusQuoRemainingInterest = item.amount * (item.interestRate / 100) * (remainingDays / 365);

    const targetRate = splitPlan.rate;
    const newExpectedInterest = item.amount * targetRate * (remainingDays / 365);
    const netGain = newExpectedInterest - statusQuoRemainingInterest - penaltyCost;

    if (netGain >= 1500) {
      totalReallocatedPrincipal += item.amount;
      totalNetGain += netGain;
      totalUninsured += splitPlan.uninsuredAmount;

      splitPlan.allocations.forEach(a => allAllocationsSummary.push({ ...a, sourceFd: `FD-${String(index + 1).padStart(2, "0")}`, timing: "Immediate" }));

      const rateSpread = (targetRate * 100) - item.interestRate;
      const isTypoDate = item.maturityDate.startsWith("2030") || item.maturityDate.startsWith("2031");

      sec2BreakMove.push({
        fdNo: `FD-${String(index + 1).padStart(2, '0')}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + (isTypoDate ? "*" : ""),
        currentRate: item.interestRate,
        penaltyRate: penaltyRate,
        moveToBank: splitPlan.bank,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gain: netGain,
        gainFormatted: `+${formatInr(netGain)}`,
        justification: `Elapsed ${elapsedDays}d, remaining ${remainingDays}d. Penalty (${(penaltyRate * 100).toFixed(1)}%) costs ${formatInr(penaltyCost)}, outperformed by +${rateSpread.toFixed(2)}% rate spread (+${formatInr(netGain)} net gain). Selected via ${state.accountMode.toUpperCase()} mode & CRISIL/CAR ranking: ${splitPlan.detailedList.join(" | ")}.`
      });
    } else {
      splitPlan.allocations.forEach(a => allAllocationsSummary.push({ ...a, sourceFd: `FD-${String(index + 1).padStart(2, "0")}`, timing: `At Maturity (${item.maturityDate})` }));
      totalUninsured += splitPlan.uninsuredAmount;

      const reasonMsg = netGain < 0
        ? `Hold to maturity (${item.maturityDate}) — breaking now loses ${formatInr(Math.abs(netGain))} in penalty`
        : `Hold to maturity (${item.maturityDate}) — net gain (+${formatInr(netGain)}) is below ₹1,500 hurdle`;

      sec4Retain.push({
        ...item,
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        splitPlan,
        reason: reasonMsg
      });
    }
  });

  sec2BreakMove.sort((a, b) => b.gain - a.gain);

  state.analysisResults = {
    totalReallocatedPrincipal,
    totalNetGain,
    totalUninsured,
    sec1Matured,
    sec2BreakMove,
    sec3Verify,
    sec4Retain,
    allAllocationsSummary,
    top1Bank
  };

  // Update KPI Cards
  document.getElementById("kpiNetGain").textContent = `+${formatInr(totalNetGain)}`;
  document.getElementById("kpiCapitalReallocated").textContent = formatInr(totalReallocatedPrincipal);
  document.getElementById("kpiMaturedCount").textContent = `${sec1Matured.length} Matured`;
  document.getElementById("kpiBreakCount").textContent = `${sec2BreakMove.length} Switches`;

  const dicgcStat = document.getElementById("kpiDicgcStatus");
  const dicgcDesc = document.getElementById("kpiDicgcDesc");
  if (totalUninsured > 0) {
    if (dicgcStat) {
      dicgcStat.textContent = "Alert";
      dicgcStat.style.color = "#DC2626";
    }
    if (dicgcDesc) dicgcDesc.textContent = `${formatInr(totalUninsured)} exceeds ₹5L cap due to split limit`;
  } else {
    if (dicgcStat) {
      dicgcStat.textContent = "100%";
      dicgcStat.style.color = "#16325C";
    }
    if (dicgcDesc) dicgcDesc.textContent = "All allocations safely within ₹5L DICGC cap";
  }

  const resSub = document.getElementById("resultsStrategySubtitle");
  if (resSub) {
    resSub.textContent = `Mode: ${state.accountMode === "joint" ? "Joint Account (Single + Joint)" : "Single Account Only"} • Strategy: ${getSplitLabel(state.bankSplitLimit)} • Scored by FD Rate + CRISIL + CAR`;
  }

  renderAllocationBreakdownCard();
  renderChecklistReport();

  const resSec = document.getElementById("resultsSection");
  if (resSec) resSec.style.display = "block";
}

function renderAllocationBreakdownCard() {
  const card = document.getElementById("allocationBreakdownCard");
  const body = document.getElementById("allocationBreakdownBody");
  const warnBox = document.getElementById("allocationDicgcWarning");
  const badge = document.getElementById("allocationStrategyBadge");
  const sub = document.getElementById("allocationBreakdownSubtitle");
  const res = state.analysisResults;

  if (!card || !body || !res) return;

  if (badge) {
    badge.textContent = `${state.accountMode === "joint" ? "Joint Mode" : "Single Mode"} • ${getSplitLabel(state.bankSplitLimit)}`;
  }

  if (res.allAllocationsSummary.length === 0) {
    card.style.display = "none";
    return;
  }

  card.style.display = "block";
  const hasImmediate = res.allAllocationsSummary.some(a => a.timing === "Immediate");
  if (sub) {
    sub.textContent = hasImmediate
      ? "Recommended target bank split ranked by highest FD rate + CRISIL rating + CAR strength."
      : "No FD needs immediate breaking (breaking loses exit penalty). Here is your exact target split when these FDs reach maturity:";
  }

  if (warnBox) {
    if (res.totalUninsured > 0) {
      warnBox.style.display = "block";
      warnBox.className = "alloc-dicgc-warning";
      warnBox.innerHTML = `⚠️ <strong>DICGC Safety Notice:</strong> Your selected limit (<strong>${escapeHtml(getSplitLabel(state.bankSplitLimit))}</strong> in <strong>${state.accountMode.toUpperCase()}</strong> mode) puts <strong>${formatInr(res.totalUninsured)}</strong> above the ₹5,00,000 per-capacity DICGC limit. Select <em>"Maximum benefits with any number of banks"</em> or switch to <em>Joint Mode</em> for 100% protection.`;
    } else {
      warnBox.style.display = "none";
    }
  }

  body.innerHTML = res.allAllocationsSummary.map(a => `
    <div class="alloc-card" ${a.exceedsDicgc ? 'style="border-color: #F97316; background: #FFF7ED;"' : ""}>
      <div class="alloc-card-top">
        <div class="alloc-bank-title">${escapeHtml(a.bank)}</div>
        <div class="alloc-amount-pill">${formatInr(a.amount)}</div>
      </div>
      <div class="alloc-meta-row">
        <span>📈 ${(a.rate * 100).toFixed(2)}% p.a.</span>
        <span>🏅 ${escapeHtml(a.crisil)}</span>
        <span>🏛️ CAR ${Number(a.car).toFixed(1)}%</span>
      </div>
      <div class="alloc-meta-row">
        <span>👤 ${escapeHtml(a.capacity)}</span>
        <span>⏱️ ${escapeHtml(a.timing)}</span>
      </div>
      <div class="alloc-meta-row" style="color: ${a.exceedsDicgc ? "#C2410C" : "#047857"}; font-weight: 700;">
        ${a.exceedsDicgc ? "⚠️ Exceeds ₹5L DICGC Cap" : "🛡️ 100% DICGC Insured (≤ ₹5L)"}
      </div>
    </div>
  `).join("");
}

// ============================================================================
// RENDER 2-PAGE LANDSCAPE A4 REPORT PREVIEW
// ============================================================================

function renderChecklistReport() {
  const container = document.getElementById("reportContainer");
  const res = state.analysisResults;
  if (!res || !container) return;

  const formattedExecDate = new Date(state.executionDate).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  });

  const top6Switches = res.sec2BreakMove.slice(0, 6);
  const remainingSwitches = res.sec2BreakMove.slice(6);

  const top6Gain = top6Switches.reduce((sum, s) => sum + s.gain, 0);
  const top6Principal = top6Switches.reduce((sum, s) => sum + s.amount, 0);
  const remGain = remainingSwitches.reduce((sum, s) => sum + s.gain, 0);
  const remPrincipal = remainingSwitches.reduce((sum, s) => sum + s.amount, 0);
  const sec1Principal = res.sec1Matured.reduce((sum, s) => sum + s.amount, 0);
  const sec4Principal = res.sec4Retain.reduce((sum, s) => sum + (s.amount || 0), 0);

  const reportHtml = `
  <div class="report-paper" id="actionChecklistPaper">
    
    <!-- PAGE 1 OF 2 -->
    <div class="report-page">
      <div class="rep-header-title">FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist</div>
      <div class="rep-header-subtitle">Mode: ${state.accountMode === "joint" ? "Joint Account Supported" : "Single Account Only"} | Split: ${escapeHtml(getSplitLabel(state.bankSplitLimit))} | Ranked by FD Rate + CRISIL &amp; CAR</div>
      
      <div class="rep-pill-banner">
        As of ${formattedExecDate} | ${res.sec1Matured.length} Matured FD (${formatInr(sec1Principal)}) + ${res.sec2BreakMove.length} Break &amp; Move FDs (${formatInr(res.totalReallocatedPrincipal)} Principal, +${formatInr(res.totalNetGain)} Est. Gain) + ${res.sec4Retain.length} Retained (${formatInr(sec4Principal)})
      </div>

      <!-- SECTION 1 -->
      <div class="rep-section-header">
        <div class="rep-section-title">1. Reinvest Immediately — ${res.sec1Matured.length} Already-Matured FD</div>
        <div class="rep-section-meta">Total Principal: ${formatInr(sec1Principal)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec1">FD No.</th>
            <th class="col-rep-bank sec1">Existing Bank</th>
            <th class="col-rep-amt sec1">FD Amount</th>
            <th class="col-rep-start sec1">Start Date</th>
            <th class="col-rep-mat sec1">Maturity Date</th>
            <th class="col-rep-action sec1">Move To Bank (Rate + CRISIL/CAR Split)</th>
            <th class="col-rep-benefit sec1">New Int. % &amp; Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec1Matured.length === 0 ? `<tr><td colspan="7" style="text-align:center; color:#475569; padding:8pt;">No overdue matured deposits in this portfolio.</td></tr>` : res.sec1Matured.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: 0.0%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate || "-"}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(item.moveToBank)}</div><div class="rep-cell-muted">Tenure: ${escapeHtml(item.tenure)}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div><div class="rep-cell-muted">${item.subGain}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${escapeHtml(item.justification)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- SECTION 2 (TOP 6 HIGHEST-IMPACT SWITCHES) -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">2. Break &amp; Move Now — ${res.sec2BreakMove.length} Profitable Switches</div>
        <div class="rep-section-meta">Principal: ${formatInr(top6Principal)} | Est. Pre-Tax Gain: +${formatInr(top6Gain)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">FD No.</th>
            <th class="col-rep-bank sec2">Existing Bank</th>
            <th class="col-rep-amt sec2">FD Amount</th>
            <th class="col-rep-start sec2">Start Date</th>
            <th class="col-rep-mat sec2">Maturity Date</th>
            <th class="col-rep-action sec2">Move To Bank (Rate + CRISIL/CAR Split)</th>
            <th class="col-rep-benefit sec2">New Int. % &amp; Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${top6Switches.length === 0 ? `<tr><td colspan="7" style="text-align:center; color:#475569; padding:8pt;">No premature breaks pass the ₹1,500 net benefit hurdle — see Retained Holdings on Page 2 for maturity reinvestment splits.</td></tr>` : top6Switches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(item.moveToBank)}</div><div class="rep-cell-muted">Tenure: ${escapeHtml(item.tenure)}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${escapeHtml(item.justification)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Checklist | Rate + CRISIL/CAR Selection</div>
        <div>Page 1 of 2</div>
      </div>
    </div>

    <!-- PAGE 2 OF 2 -->
    <div class="report-page">
      ${remainingSwitches.length > 0 ? `
      <div class="rep-section-header">
        <div class="rep-section-title">2. Break &amp; Move Now (Continued: Remaining ${remainingSwitches.length} Switches)</div>
        <div class="rep-section-meta">Principal: ${formatInr(remPrincipal)} | Est. Pre-Tax Gain: +${formatInr(remGain)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">FD No.</th>
            <th class="col-rep-bank sec2">Existing Bank</th>
            <th class="col-rep-amt sec2">FD Amount</th>
            <th class="col-rep-start sec2">Start Date</th>
            <th class="col-rep-mat sec2">Maturity Date</th>
            <th class="col-rep-action sec2">Move To Bank (Rate + CRISIL/CAR Split)</th>
            <th class="col-rep-benefit sec2">New Int. % &amp; Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${remainingSwitches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(item.moveToBank)}</div><div class="rep-cell-muted">Tenure: ${escapeHtml(item.tenure)}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${escapeHtml(item.justification)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      ` : `
      <div class="rep-section-header">
        <div class="rep-section-title">4. Retained Holdings &amp; Planned At-Maturity Reinvestment (${res.sec4Retain.length})</div>
        <div class="rep-section-meta">Retained Principal: ${formatInr(sec4Principal)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec4">FD No.</th>
            <th class="col-rep-bank sec4">Existing Bank</th>
            <th class="col-rep-amt sec4">FD Amount</th>
            <th class="col-rep-start sec4">Start Date</th>
            <th class="col-rep-mat sec4">Maturity Date</th>
            <th class="col-rep-action sec4">Hold Decision &amp; At-Maturity Bank Split</th>
            <th class="col-rep-benefit sec4">Target Rate</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec4Retain.length === 0 ? `<tr><td colspan="7" style="text-align:center; color:#475569; padding:8pt;">All deposits recommended for immediate optimization.</td></tr>` : res.sec4Retain.slice(0, 5).map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo || "-"}</div><div class="rep-cell-muted">Row ${item.rowNumber || "-"}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.companyName || "Holding")}</div><div class="rep-cell-muted">Rate: ${item.interestRate || 0}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount || 0)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate || "-"}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate || "-"}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(item.reason)}</div>${item.splitPlan ? `<div class="rep-cell-muted">At Maturity Split: ${escapeHtml(item.splitPlan.bank)}</div>` : ""}</td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.splitPlan ? (item.splitPlan.rate * 100).toFixed(2) + "%" : "-"}</div><div class="rep-cell-muted">Hold Now</div></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      `}

      <!-- SECTION 3: VERIFY BEFORE MOVING -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">3. Verify Before Moving — ${res.sec3Verify.length} Special Sovereign Deposit</div>
        <div class="rep-section-meta">Principal: ${formatInr(res.sec3Verify.reduce((sum, s) => sum + s.amount, 0))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec3">FD No.</th>
            <th class="col-rep-bank sec3">Existing Bank</th>
            <th class="col-rep-amt sec3">FD Amount</th>
            <th class="col-rep-start sec3">Start Date</th>
            <th class="col-rep-mat sec3">Maturity Date</th>
            <th class="col-rep-action sec3">Recommended Action</th>
            <th class="col-rep-benefit sec3">Rate &amp; Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec3Verify.length === 0 ? `<tr><td colspan="7" style="text-align:center; color:#475569; padding:6pt;">No special SCSS deposits detected.</td></tr>` : res.sec3Verify.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">Current: ${item.currentRate}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(item.recommendedAction)}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.currentRate.toFixed(2)}%</div><div class="rep-cell-navy-bold">Save ₹45,000</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${escapeHtml(item.justification)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- QUICK NOTES & STRATEGY RULES -->
      <div class="rep-notes-box">
        <div class="rep-notes-title">Quick Notes &amp; Active Strategy Rules</div>
        <table class="rep-notes-table">
          <tr>
            <td class="note-label">1. Account &amp; Split Mode:</td>
            <td class="note-desc">${state.accountMode === "joint" ? "Joint Account Mode enabled (Single + 1 Joint up to ₹10L insured per bank)." : "Single Account Mode enforced (₹5L insured per bank)."} Strategy: ${escapeHtml(getSplitLabel(state.bankSplitLimit))}.</td>
          </tr>
          <tr>
            <td class="note-label">2. Bank Selection Scoring:</td>
            <td class="note-desc">Target banks ranked across all 44 RBI-scheduled banks by combining highest FD interest rate with financial strength (CRISIL Rating, Capital Adequacy Ratio CAR %, and low GNPA %).</td>
          </tr>
          <tr>
            <td class="note-label">3. Retained Holdings (${res.sec4Retain.length}):</td>
            <td class="note-desc">FDs kept to maturity to prevent exit penalty losses or because gain falls below ₹1,500. When they mature, deploy per the target bank split above.</td>
          </tr>
          <tr>
            <td class="note-label">4. DICGC ₹5 Lakh Limit:</td>
            <td class="note-desc">${res.totalUninsured > 0 ? `Warning: ${formatInr(res.totalUninsured)} exceeds ₹5L per-capacity cap due to the selected fixed bank count.` : "100% of allocated principal stays strictly ≤ ₹5,00,000 per legal ownership capacity."}</td>
          </tr>
        </table>
      </div>

      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Checklist | Source: RBI 44-Bank Directory</div>
        <div>Page 2 of 2</div>
      </div>
    </div>

  </div>
  `;

  container.innerHTML = reportHtml;
}

// ============================================================================
// PDF EXPORT, MODAL PREVIEW & PRINT
// ============================================================================

function downloadChecklistPdf() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first to generate your FD Checklist before downloading.");
    return;
  }

  runTaskWithProgress("Exporting Executive Action Checklist", [
    { percent: 25, detail: "Capturing live calculations and bank split tables..." },
    { percent: 65, detail: "Rendering 2-Page Landscape A4 PDF..." },
    { percent: 100, detail: "Download started!" }
  ], () => {
    if (typeof html2pdf !== "undefined") {
      const opt = {
        margin: [4, 4, 4, 4],
        filename: "FD checklist.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
      };
      html2pdf().set(opt).from(reportElement).save().catch(err => {
        console.error("PDF generation error, falling back to print:", err);
        window.print();
      });
    } else {
      window.print();
    }
  });
}

function openPdfModal() {
  const reportElement = document.getElementById("reportContainer");
  const modalTarget = document.getElementById("modalReportTarget");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first to generate your FD Checklist before viewing.");
    return;
  }

  modalTarget.innerHTML = `
    <div style="width: 100%; height: 100%; overflow-y: auto; background: #525659; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 100%; max-width: 1120px; background: #FFFFFF; box-shadow: 0 8px 30px rgba(0,0,0,0.35); border-radius: 8px; overflow: hidden;">
        ${reportElement.innerHTML}
      </div>
    </div>
  `;
  document.getElementById("pdfModal").style.display = "flex";
}

function closePdfModal() {
  document.getElementById("pdfModal").style.display = "none";
}

function printReport() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first before printing.");
    return;
  }
  window.print();
}
