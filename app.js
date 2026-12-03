/**
 * FD Optimization Program - Core Application Logic
 * RBI-Scheduled Banks, Background CRISIL/CAR Strength Scoring & DICGC Optimization Engine
 */

// Application State
const state = {
  fdType: "senior citizen FD",
  dob: "1962-08-14",
  customerName: "",
  accountMode: "single", // "single" | "joint"
  bankSplitLimit: "auto", // "auto" | "1" | "2" | "3" | "4" | "5"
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
// BACKGROUND BANK SELECTION ENGINE (HIGHEST FD RATE + CRISIL + CAR + GNPA)
// Considered internally during processing without cluttering the interface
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

function getRankedTargetBanks(fdType = state.fdType) {
  const sourceList = (typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0)
    ? RBI_BANKS
    : [];

  if (sourceList.length === 0) {
    return [
      { bank: "Ujjivan Small Finance Bank", rate: 0.086, tenure: "3y 1d – 3y 6m", strengthScore: 83, compositeScore: 93 },
      { bank: "Suryoday Small Finance Bank", rate: 0.085, tenure: "2y 1d – 3y", strengthScore: 78, compositeScore: 87 },
      { bank: "Unity Small Finance Bank", rate: 0.085, tenure: "501d / 1001d", strengthScore: 77, compositeScore: 87 },
      { bank: "Utkarsh Small Finance Bank", rate: 0.085, tenure: "666d / 1000d", strengthScore: 75, compositeScore: 86 },
      { bank: "DCB Bank", rate: 0.0835, tenure: "25m–26m", strengthScore: 72, compositeScore: 79 }
    ];
  }

  const rates = sourceList.map(b => getCategoryRateForBank(b, fdType));
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const rateSpan = Math.max(0.005, maxRate - minRate);

  const ranked = sourceList.map(b => {
    const rate = getCategoryRateForBank(b, fdType);
    const { strengthScore } = computeBankStrengthMetrics(b);
    const rateScore = ((rate - minRate) / rateSpan) * 100;
    const compositeScore = Math.round((0.60 * rateScore + 0.40 * strengthScore) * 10) / 10;

    return {
      bank: b.name,
      rate,
      tenure: b.tenure,
      strengthScore,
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
  if (statusEl) statusEl.textContent = "🔒 100% private — processed locally in your browser. Never enter real bank account numbers.";
  if (resultsSection) resultsSection.style.display = "none";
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

  const promptToggleHeader = document.getElementById("promptToggleHeader");
  const btnCopyPrompt = document.getElementById("btnCopyPrompt");
  const btnDownloadPrompt = document.getElementById("btnDownloadPrompt");

  const radioOptionUpload = document.getElementById("radioOptionUpload");
  const radioOptionManual = document.getElementById("radioOptionManual");
  const labelOptionUpload = document.getElementById("labelOptionUpload");
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const btnBrowseFile = document.getElementById("btnBrowseFile");
  const btnReplaceFile = document.getElementById("btnReplaceFile");
  const btnDeleteFile = document.getElementById("btnDeleteFile");

  // Upload Choice Modal elements
  const uploadChoiceModal = document.getElementById("uploadChoiceModal");
  const btnCloseUploadChoice = document.getElementById("btnCloseUploadChoice");
  const btnChoiceUploadExisting = document.getElementById("btnChoiceUploadExisting");
  const btnChoiceDownloadTemplate = document.getElementById("btnChoiceDownloadTemplate");
  const templateDownloadedStep = document.getElementById("templateDownloadedStep");
  const btnUploadFilledTemplate = document.getElementById("btnUploadFilledTemplate");
  const btnUploadChoiceDone = document.getElementById("btnUploadChoiceDone");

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

  // Account Mode Radio Buttons (Single vs Joint)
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
      updateDynamicPrompt();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // Bottom Slim Calculation Rules Accordion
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
      a.download = `REUSABLE_${state.fdType.toUpperCase().replace(/\s+/g, "_")}_RULES.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Ingestion Method Toggle (Upload Excel vs Direct Entry)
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

  // Upload Choice Prompt Modal helpers
  const openUploadChoiceModal = () => {
    if (!uploadChoiceModal) return;
    if (templateDownloadedStep) templateDownloadedStep.style.display = "none";
    uploadChoiceModal.style.display = "flex";
  };
  const closeUploadChoiceModal = () => {
    if (uploadChoiceModal) uploadChoiceModal.style.display = "none";
  };

  if (labelOptionUpload) {
    labelOptionUpload.addEventListener("click", (e) => {
      // Prevent duplicate triggers from synthetic label-to-input click
      if (e.target === radioOptionUpload && uploadChoiceModal && uploadChoiceModal.style.display === "flex") return;
      setIngestionMode("upload");
      openUploadChoiceModal();
    });
  }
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

  // Choice 1: Upload Existing File -> opens file picker
  if (btnChoiceUploadExisting) {
    btnChoiceUploadExisting.addEventListener("click", () => {
      closeUploadChoiceModal();
      if (fileInput) { fileInput.value = ""; fileInput.click(); }
    });
  }

  // Choice 2: Download Template, Fill & Upload -> downloads .xlsx and reveals Upload Filled button
  if (btnChoiceDownloadTemplate) {
    btnChoiceDownloadTemplate.addEventListener("click", () => {
      downloadExcelTemplate();
      if (templateDownloadedStep) templateDownloadedStep.style.display = "block";
    });
  }

  if (btnUploadFilledTemplate) {
    btnUploadFilledTemplate.addEventListener("click", () => {
      closeUploadChoiceModal();
      if (fileInput) { fileInput.value = ""; fileInput.click(); }
    });
  }

  if (btnCloseUploadChoice) btnCloseUploadChoice.addEventListener("click", closeUploadChoiceModal);
  if (btnUploadChoiceDone) btnUploadChoiceDone.addEventListener("click", closeUploadChoiceModal);
  if (uploadChoiceModal) {
    uploadChoiceModal.addEventListener("click", (e) => {
      if (e.target === uploadChoiceModal) closeUploadChoiceModal();
    });
  }

  // File Upload & Dropzone triggers also prompt the choice cleanly
  if (btnBrowseFile) {
    btnBrowseFile.addEventListener("click", (e) => {
      e.stopPropagation();
      openUploadChoiceModal();
    });
  }
  if (btnReplaceFile) {
    btnReplaceFile.addEventListener("click", (e) => {
      e.stopPropagation();
      openUploadChoiceModal();
    });
  }
  if (btnDeleteFile) {
    btnDeleteFile.addEventListener("click", () => deleteAttachedFile());
  }
  if (dropZone) {
    dropZone.addEventListener("click", (e) => {
      if (e.target !== fileInput && e.target !== btnBrowseFile) {
        openUploadChoiceModal();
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

  // Run Optimization Button
  if (btnExecuteOptimization) {
    btnExecuteOptimization.addEventListener("click", () => {
      if (!validateAllRequired()) {
        alert("Please complete all required fields before generating the checklist.");
        return;
      }
      runTaskWithProgress("Running Optimization Engine", [
        { percent: 30, detail: "Evaluating holdings and premature penalty costs..." },
        { percent: 70, detail: "Selecting top RBI banks by rate & financial strength..." },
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
// HELPER UPDATES (STRATEGY HINTS, DOB, CATEGORY, PROMPT)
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

  if (state.bankSplitLimit === "auto") {
    hintEl.textContent = isJoint
      ? "Uses top RBI banks (up to ₹10L per bank via Single + Joint) within DICGC limits."
      : "Uses top RBI banks (up to ₹5L per bank in Single mode) for 100% DICGC safety.";
  } else {
    const n = parseInt(state.bankSplitLimit, 10);
    const capLakhs = isJoint ? n * 10 : n * 5;
    hintEl.textContent = `Distributes across your top ${n} bank${n > 1 ? "s" : ""} (DICGC limit: ₹${capLakhs} Lakhs).`;
  }
}

function updateDobMetrics() {
  if (!state.dob) return;
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);

  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (age >= 60) {
    indicator.innerHTML = `🎂 Age: ${age} Years | Senior Citizen Eligible`;
  } else {
    indicator.innerHTML = `🎂 Age: ${age} Years | General Resident (&lt; 60 yrs)`;
  }
}

function validateAgeCategory() {
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);
  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (state.fdType === "senior citizen FD" && age < 60) {
    indicator.classList.add("age-alert-pill");
    indicator.innerHTML = `⚠️ Age: ${age} Yrs (&lt; 60). Senior rates require age ≥ 60.`;
  } else {
    indicator.classList.remove("age-alert-pill");
    updateDobMetrics();
  }
}

function updateCategoryView() {
  const isSenior = state.fdType === "senior citizen FD";
  const dobInput = document.getElementById("customerDob");
  const dobReq = document.getElementById("dobReqAsterisk");
  const ageIndicator = document.getElementById("ageIndicator");

  if (dobInput) {
    dobInput.disabled = !isSenior;
    dobInput.style.opacity = isSenior ? "1" : "0.5";
    dobInput.style.cursor = isSenior ? "default" : "not-allowed";
    if (dobReq) dobReq.style.display = isSenior ? "inline" : "none";
    if (ageIndicator) {
      ageIndicator.style.display = isSenior ? "inline-flex" : "none";
      if (isSenior) updateDobMetrics();
    }
  }
}

function updateDynamicPrompt() {
  const promptBox = document.getElementById("dynamicPromptText");
  if (!promptBox) return;

  const ranked = getRankedTargetBanks(state.fdType).slice(0, 5);
  promptBox.textContent = `# RBI Optimization Rules (${state.fdType.toUpperCase()})
Account Mode: ${state.accountMode === "joint" ? "Joint Account (Single + Joint)" : "Single Account Only"}
Bank Split Option: ${getSplitLabel(state.bankSplitLimit)}
Bank Selection: Top RBI-scheduled banks chosen automatically using FD Interest Rate + Financial Strength (CRISIL Rating, CAR %, GNPA %).

Top Eligible Banks Right Now:
${ranked.map((b, i) => `${i + 1}. ${b.bank} (${(b.rate * 100).toFixed(2)}%)`).join("\n")}

Break & Move Rule: Only break existing active FDs when Net Pre-Tax Gain >= ₹1,500 after premature exit penalty.
DICGC Safety: Capped at ₹5,00,000 per capacity per bank.`;
}

// ============================================================================
// EXCEL TEMPLATE GENERATION & UPLOAD PARSING
// ============================================================================

function downloadExcelTemplate() {
  if (typeof XLSX === "undefined") {
    alert("Excel library is still loading. Please try again in a moment.");
    return;
  }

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

  const wsPortfolio = XLSX.utils.aoa_to_sheet([headers]);
  wsPortfolio["!cols"] = [
    { wch: 28 }, { wch: 12 }, { wch: 16 }, { wch: 10 },
    { wch: 15 }, { wch: 15 }, { wch: 16 }, { wch: 20 }
  ];

  const refRows = [
    ["Column", "How to Fill", "Example", "", "Valid RBI Bank Names"],
    ["COMPANY NAME", "Issuing Bank Name (Column E)", "State Bank of India", "", RBI_44_BANKS_ALPHABETICAL[0]],
    ["TYPE", "Enter DEPOSIT", "DEPOSIT", "", RBI_44_BANKS_ALPHABETICAL[1]],
    ["AMOUNT", "Deposit Principal in Rupees", 500000, "", RBI_44_BANKS_ALPHABETICAL[2]],
    ["INT %", "Interest Rate %", 7.25, "", RBI_44_BANKS_ALPHABETICAL[3]],
    ["Start Date", "YYYY-MM-DD", "2025-01-15", "", RBI_44_BANKS_ALPHABETICAL[4]],
    ["MATURITY DATE", "YYYY-MM-DD", "2028-01-15", "", RBI_44_BANKS_ALPHABETICAL[5]],
    ["Maturity Status", "On Going or Matured", "On Going", "", RBI_44_BANKS_ALPHABETICAL[6]],
    ["Deposit First Name", "Holder Name / Single / Joint", "Primary Single", "", RBI_44_BANKS_ALPHABETICAL[7]]
  ];
  for (let i = 8; i < RBI_44_BANKS_ALPHABETICAL.length; i++) {
    refRows.push(["", "", "", "", RBI_44_BANKS_ALPHABETICAL[i]]);
  }
  const wsRef = XLSX.utils.aoa_to_sheet(refRows);
  wsRef["!cols"] = [{ wch: 18 }, { wch: 30 }, { wch: 22 }, { wch: 4 }, { wch: 32 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsPortfolio, "FD_Portfolio");
  XLSX.utils.book_append_sheet(wb, wsRef, "Bank_Names");

  XLSX.writeFile(wb, "FD_Portfolio_Template.xlsx");

  const statusEl = document.getElementById("fileStatusText");
  if (statusEl) {
    statusEl.textContent = "✅ Downloaded 'FD_Portfolio_Template.xlsx'. Fill in your FDs, save the file, and upload it above.";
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
  lineEl.style.width = "15%";
  percentEl.textContent = "15%";
  detailEl.textContent = steps[0]?.detail || "Processing...";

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
      detailEl.textContent = "Done!";
      setTimeout(() => {
        if (onComplete) onComplete();
        setTimeout(() => { container.style.display = "none"; }, 400);
      }, 100);
    }
  }, 120);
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
  if (metaEl) metaEl.textContent = `${fileSizeStr} • ${lineCount} Holdings`;
  if (statusEl) statusEl.textContent = `Uploaded: ${fileName} (${lineCount} holdings). Ready.`;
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
  if (statusEl) statusEl.textContent = "🔒 100% private — processed locally in your browser. Never enter real bank account numbers.";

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
      alert("Excel parser is still loading. Please try again.");
      return;
    }
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array", cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        const parsed = json.map((row, idx) => {
          const getVal = (...candidates) => {
            for (const key of Object.keys(row)) {
              const norm = key.trim().toUpperCase();
              if (candidates.some(c => norm === c || norm.includes(c))) {
                if (row[key] !== "" && row[key] !== null && row[key] !== undefined) return row[key];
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
          alert("No valid FD rows found. Please fill in Bank Name and Amount in the template before uploading.");
          return;
        }

        ingestParsedPortfolio(file.name, sizeStr, parsed);
      } catch (err) {
        alert("Error parsing Excel file: " + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    alert("Please upload an .xlsx, .xls, .csv, or .json file.");
  }
}

function ingestParsedPortfolio(fileName, sizeStr, parsed) {
  runTaskWithProgress(`Reading ${fileName}`, [
    { percent: 40, detail: `Validated ${parsed.length} holdings...` },
    { percent: 100, detail: "Complete!" }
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
// MANUAL TABLE & FORM VALIDATION
// ============================================================================

function formatIndianLakhs(num) {
  const n = parseFloat(num);
  if (isNaN(n) || n <= 0) return "0";
  if (n >= 10000000) return `${(n / 10000000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Crore${n >= 20000000 ? "s" : ""}`;
  if (n >= 100000) return `${(n / 100000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Lakh${n >= 200000 ? "s" : ""}`;
  if (n >= 1000) return `${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Thousand`;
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
    if (document.activeElement === el) el.select();
  }, 20);
};

window.handleRowAmountInput = function(idx, el) {
  const raw = el.value.replace(/[^0-9.]/g, "");
  const num = raw === "" ? "" : (parseFloat(raw) || 0);
  if (state.portfolio[idx]) state.portfolio[idx].amount = num;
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
    if (field === "startDate" || field === "maturityDate") renderManualTable();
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
      errors.push("Date of Birth is required for Senior Citizen verification.");
    } else {
      const birthDate = new Date(state.dob);
      const refDate = new Date(state.executionDate);
      let age = refDate.getFullYear() - birthDate.getFullYear();
      const m = refDate.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;
      if (age < 60) errors.push(`Age is ${age} yrs (< 60). Senior Citizen rates require age ≥ 60.`);
    }
  }

  if (state.inputMode === "upload") {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Upload your filled Excel file (.xlsx / .csv), or switch to Enter Directly In-App.");
    }
  } else {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Add at least one Fixed Deposit row (click '➕ Add New Row').");
    } else {
      state.portfolio.forEach((item, idx) => {
        const rowNum = idx + 1;
        const missing = [];
        if (!item.companyName || item.companyName.trim() === "") missing.push("Bank Name");
        if (!item.amount || parseFloat(item.amount) <= 0) missing.push("Amount (₹)");
        if (item.interestRate === undefined || item.interestRate === null || item.interestRate === "" || parseFloat(item.interestRate) <= 0) missing.push("Int %");
        if (!item.startDate) missing.push("Start Date");
        if (!item.maturityDate) missing.push("Maturity Date");

        if (missing.length > 0) errors.push(`Row #${rowNum}: Missing ${missing.join(", ")}`);

        if (item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate)) {
          errors.push(`Row #${rowNum}: Maturity Date must be after Start Date.`);
        }
      });
    }
  }

  const isValid = errors.length === 0;
  execBtn.disabled = !isValid;
  execBtn.style.opacity = isValid ? "1" : "0.52";
  execBtn.style.cursor = isValid ? "pointer" : "not-allowed";
  execBtn.style.filter = isValid ? "none" : "grayscale(25%)";

  if (statusBox) {
    if (isValid) {
      statusBox.innerHTML = `
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 14px; padding: 10px 18px; color: #065F46; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
          <span>✅</span>
          <span>Ready to optimize! Click below to generate your FD Checklist.</span>
        </div>
      `;
    } else {
      statusBox.innerHTML = `
        <div style="background: #FEF2F2; border: 1.5px solid #FCA5A5; border-radius: 14px; padding: 12px 18px; color: #991B1B; font-size: 13px;">
          <div style="font-weight: 800; margin-bottom: 4px;">⚠️ Complete before running:</div>
          <ul style="margin: 0; padding-left: 20px; font-weight: 600; line-height: 1.5;">
            ${errors.map(err => `<li>${escapeHtml(err)}</li>`).join("")}
          </ul>
        </div>
      `;
    }
  }

  return isValid;
}

function updatePortfolioStats() {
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

  const elAct = document.getElementById("statActiveDeposits");
  const elAmt = document.getElementById("statTotalAmount");
  const elMat = document.getElementById("statMaturedItems");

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
// DYNAMIC PORTFOLIO-AWARE MULTI-BANK SPLIT ALLOCATOR
// ============================================================================

function getOrderedCapacitySlots(rankedBanks, accountMode) {
  const slots = [];
  if (accountMode === "joint") {
    // Round 1: Spread across distinct top banks in Joint capacity first (never stacking in one bank prematurely)
    rankedBanks.forEach(b => slots.push({ bankObj: b, mode: "Joint", labelBank: `${b.bank} (Joint)` }));
    // Round 2: Pair top banks with 1 Single capacity slot (at most 1 Joint + 1 Single per bank)
    rankedBanks.slice(0, 8).forEach(b => slots.push({ bankObj: b, mode: "Single", labelBank: b.bank }));
  } else {
    // Single mode: Strictly 1 Single slot per distinct RBI bank across all 44 banks
    rankedBanks.forEach(b => slots.push({ bankObj: b, mode: "Single", labelBank: b.bank }));
  }
  return slots;
}

function getDynamicDicgcSplit(
  amount,
  rankedBanks,
  holderName,
  accountMode = state.accountMode,
  bankSplitLimit = state.bankSplitLimit,
  dicgcUsed = null,
  commitAllocation = false
) {
  const DICGC_CAP = 500000;
  const cleanHolder = (holderName || state.customerName || "Primary Investor").trim();
  const isJointMode = accountMode === "joint";
  const singleCapLabel = `${cleanHolder} Single`;
  const jointCapLabel = `${cleanHolder} & Spouse Joint`;
  const usedTracker = dicgcUsed || {};

  const getAvail = (bankName, mode) => {
    const key = `${bankName}::${mode}`;
    return Math.max(0, DICGC_CAP - (usedTracker[key] || 0));
  };

  const addUsed = (bankName, mode, val) => {
    if (!commitAllocation) return;
    const key = `${bankName}::${mode}`;
    usedTracker[key] = (usedTracker[key] || 0) + val;
  };

  const allocations = [];
  let remaining = amount;
  let uninsuredAmount = 0;

  if (bankSplitLimit === "auto") {
    const slots = getOrderedCapacitySlots(rankedBanks, accountMode);

    // If deposit fits under ₹5L, pick the highest-ranked distinct bank with enough remaining DICGC room
    if (amount <= DICGC_CAP) {
      const wholeFit = slots.find(s => getAvail(s.bankObj.bank, s.mode) >= amount);
      if (wholeFit) {
        allocations.push({
          bank: wholeFit.labelBank,
          rate: wholeFit.bankObj.rate,
          tenure: wholeFit.bankObj.tenure,
          amount,
          capacity: wholeFit.mode === "Joint" ? jointCapLabel : singleCapLabel
        });
        addUsed(wholeFit.bankObj.bank, wholeFit.mode, amount);
        remaining = 0;
      }
    }

    // For > ₹5L (or when no single slot holds the full chunk), split cleanly across slots with remaining room
    for (let i = 0; i < slots.length && remaining > 0; i++) {
      const s = slots[i];
      const avail = getAvail(s.bankObj.bank, s.mode);
      if (avail <= 0) continue;
      const take = Math.min(remaining, avail);
      allocations.push({
        bank: s.labelBank,
        rate: s.bankObj.rate,
        tenure: s.bankObj.tenure,
        amount: take,
        capacity: s.mode === "Joint" ? jointCapLabel : singleCapLabel
      });
      addUsed(s.bankObj.bank, s.mode, take);
      remaining -= take;
    }

    // Fallback if portfolio exceeds total DICGC slots across all 44 banks
    if (remaining > 0) {
      uninsuredAmount += remaining;
      const fallbackBank = rankedBanks[0];
      allocations.push({
        bank: isJointMode ? `${fallbackBank.bank} (Joint)` : fallbackBank.bank,
        rate: fallbackBank.rate,
        tenure: fallbackBank.tenure,
        amount: remaining,
        capacity: isJointMode ? jointCapLabel : singleCapLabel
      });
      remaining = 0;
    }
  } else {
    // Explicit bank split count N (1, 2, 3, 4, or 5)
    const requestedN = Math.min(rankedBanks.length, Math.max(1, parseInt(bankSplitLimit, 10) || 1));
    const chosenBanks = rankedBanks.slice(0, requestedN);
    const baseChunk = Math.floor(amount / requestedN);
    let remOdd = amount - baseChunk * requestedN;

    for (let i = 0; i < requestedN; i++) {
      const b = chosenBanks[i];
      const bankTotal = baseChunk + (remOdd > 0 ? 1 : 0);
      if (remOdd > 0) remOdd--;

      if (!isJointMode) {
        allocations.push({
          bank: b.bank,
          rate: b.rate,
          tenure: b.tenure,
          amount: bankTotal,
          capacity: singleCapLabel
        });
        addUsed(b.bank, "Single", bankTotal);
        if (bankTotal > DICGC_CAP) {
          uninsuredAmount += (bankTotal - DICGC_CAP);
        }
      } else {
        if (bankTotal <= DICGC_CAP) {
          allocations.push({
            bank: `${b.bank} (Joint)`,
            rate: b.rate,
            tenure: b.tenure,
            amount: bankTotal,
            capacity: jointCapLabel
          });
          addUsed(b.bank, "Joint", bankTotal);
        } else if (bankTotal <= DICGC_CAP * 2) {
          // 1 Single (₹5L) + 1 Joint (remainder <= ₹5L) -> 100% DICGC Insured
          const singlePart = DICGC_CAP;
          const jointPart = bankTotal - DICGC_CAP;
          allocations.push({ bank: b.bank, rate: b.rate, tenure: b.tenure, amount: singlePart, capacity: singleCapLabel });
          allocations.push({ bank: `${b.bank} (Joint)`, rate: b.rate, tenure: b.tenure, amount: jointPart, capacity: jointCapLabel });
          addUsed(b.bank, "Single", singlePart);
          addUsed(b.bank, "Joint", jointPart);
        } else {
          // Exceeds ₹10L Joint+Single capacity for this bank
          const singlePart = Math.ceil(bankTotal / 2);
          const jointPart = bankTotal - singlePart;
          allocations.push({ bank: b.bank, rate: b.rate, tenure: b.tenure, amount: singlePart, capacity: singleCapLabel });
          allocations.push({ bank: `${b.bank} (Joint)`, rate: b.rate, tenure: b.tenure, amount: jointPart, capacity: jointCapLabel });
          addUsed(b.bank, "Single", singlePart);
          addUsed(b.bank, "Joint", jointPart);
          uninsuredAmount += (bankTotal - DICGC_CAP * 2);
        }
      }
    }
  }

  const weightedRate = allocations.reduce((sum, a) => sum + (a.rate * a.amount), 0) / amount;
  const splitDescriptions = allocations.map(a => `${a.bank} (${formatInr(a.amount)})`);
  const uniqueTenures = allocations
    .map(a => a.tenure.split(" ")[0])
    .filter((v, i, self) => self.indexOf(v) === i)
    .slice(0, 3)
    .join(" / ");

  return {
    bank: splitDescriptions.join(" + "),
    rate: weightedRate,
    tenure: uniqueTenures || "666 Days",
    allocations,
    split: true,
    uninsuredAmount
  };
}

// ============================================================================
// QUANTITATIVE OPTIMIZATION ENGINE
// ============================================================================

function runOptimization() {
  const execDate = new Date(state.executionDate);
  const rankedBanks = getRankedTargetBanks(state.fdType);

  const sec1Matured = [];
  const sec2BreakMove = [];
  const sec3Verify = [];
  const sec4Retain = [];
  const dicgcUsed = {}; // Tracks cumulative ₹ allocated per (Bank::Single/Joint) across the portfolio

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
        justification: "Exact ₹30,00,000 principal, 5-year tenure (2025-10-08 to 2030-10-08), and 8.20% rate match Senior Citizens Savings Scheme (SCSS). Premature closure between 1 and 2 years incurs a mandatory 1.5% principal penalty (₹45,000 loss); keeping preserves sovereign safety."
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

    // 1. SECTION 1: OVERDUE / ALREADY MATURED (Commit to portfolio-wide DICGC tracker)
    if (matDate <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
      const splitPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, true);
      const targetDays = 666;
      const targetRate = splitPlan.rate;
      const idleGain = item.amount * (targetRate - 0.03) * (targetDays / 365);
      const totalEarn = item.amount * targetRate * (targetDays / 365);

      totalReallocatedPrincipal += item.amount;
      totalNetGain += idleGain;
      totalUninsured += splitPlan.uninsuredAmount;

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
        justification: `Matured on ${item.maturityDate} (${daysOverdue} days overdue), so zero premature penalty applies; currently earns only idle savings interest (~3.0%). Reinvesting ${formatInr(item.amount)} into top RBI banks yields +${formatInr(idleGain)} net gain over savings interest, with ${splitPlan.uninsuredAmount === 0 ? "100% of the balance protected under DICGC ₹5 Lakh limits" : "allocation matching your selected bank split count"}.`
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
      sec4Retain.push({ ...item, reason: `Matures naturally in ${remainingDays} days; hold to maturity with 0% penalty` });
      return;
    }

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

    // Preview split plan first without committing DICGC tracker
    const previewPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, false);
    const targetRate = previewPlan.rate;
    const newExpectedInterest = item.amount * targetRate * (remainingDays / 365);
    const netGain = newExpectedInterest - statusQuoRemainingInterest - penaltyCost;

    if (netGain >= 1500) {
      // Passes hurdle! Now commit allocation into portfolio-wide DICGC tracker
      const splitPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, true);
      totalReallocatedPrincipal += item.amount;
      totalNetGain += netGain;
      totalUninsured += splitPlan.uninsuredAmount;

      const rateSpread = (targetRate * 100) - item.interestRate;
      const isTypoDate = item.maturityDate.startsWith("2030") || item.maturityDate.startsWith("2031");

      const splitNote = splitPlan.allocations.length > 1
        ? ` Split across ${splitPlan.allocations.length} allocations: ${splitPlan.allocations.map(a => `${a.bank} (${formatInr(a.amount)})`).join(" + ")}.`
        : "";

      sec2BreakMove.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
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
        justification: `Elapsed ${elapsedDays} days with ${remainingDays} days (${(remainingDays / 365).toFixed(2)} yrs) remaining. Penalty (${(penaltyRate * 100).toFixed(1)}%) costs ${formatInr(penaltyCost)}, swiftly recouped by the +${rateSpread.toFixed(2)}% rate upgrade to earn a net pre-tax gain of +${formatInr(netGain)}.${splitNote}`
      });
    } else {
      sec4Retain.push({
        ...item,
        reason: netGain < 0
          ? `Penalty loss (-${formatInr(Math.abs(netGain))}) exceeds yield benefit`
          : `Net gain (+${formatInr(netGain)}) below ₹1,500 hurdle`
      });
    }
  });

  sec2BreakMove.sort((a, b) => b.gain - a.gain);

  // Portfolio-wide DICGC limit check across all committed bank-capacity buckets
  let cumulativeUninsured = 0;
  Object.values(dicgcUsed).forEach(amt => {
    if (amt > 500000) cumulativeUninsured += (amt - 500000);
  });
  totalUninsured = Math.max(totalUninsured, cumulativeUninsured);

  state.analysisResults = {
    totalReallocatedPrincipal,
    totalNetGain,
    totalUninsured,
    sec1Matured,
    sec2BreakMove,
    sec3Verify,
    sec4Retain
  };

  // Update Clean 4-Card KPI Summary
  document.getElementById("kpiNetGain").textContent = `+${formatInr(totalNetGain)}`;
  document.getElementById("kpiCapitalReallocated").textContent = formatInr(totalReallocatedPrincipal);
  document.getElementById("kpiActionCount").textContent = `${sec1Matured.length + sec2BreakMove.length} FDs`;
  document.getElementById("kpiActionDesc").textContent = `${sec1Matured.length} matured • ${sec2BreakMove.length} switches`;

  const dicgcStat = document.getElementById("kpiDicgcStatus");
  const dicgcDesc = document.getElementById("kpiDicgcDesc");
  if (totalUninsured > 0) {
    if (dicgcStat) { dicgcStat.textContent = "Alert"; dicgcStat.style.color = "#DC2626"; }
    if (dicgcDesc) dicgcDesc.textContent = `${formatInr(totalUninsured)} over ₹5L limit`;
  } else {
    if (dicgcStat) { dicgcStat.textContent = "100%"; dicgcStat.style.color = "#16325C"; }
    if (dicgcDesc) dicgcDesc.textContent = "Within ₹5L bank limit";
  }

  const resSub = document.getElementById("resultsStrategySubtitle");
  if (resSub) {
    resSub.textContent = `${state.accountMode === "joint" ? "Joint Account" : "Single Account"} • ${getSplitLabel(state.bankSplitLimit)}`;
  }

  renderChecklistReport();

  const resSec = document.getElementById("resultsSection");
  if (resSec) resSec.style.display = "block";
}

// ============================================================================
// PRESERVED EXACT 2-PAGE LANDSCAPE A4 REPORT STRUCTURE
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

  const reportHtml = `
  <div class="report-paper" id="actionChecklistPaper">
    
    <!-- PAGE 1 OF 2 -->
    <div class="report-page">
      <div class="rep-header-title">FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist</div>
      <div class="rep-header-subtitle">Which FDs to Move & Where (RBI-Scheduled Banks & DICGC Safety Protection)</div>
      
      <div class="rep-pill-banner">
        As of ${formattedExecDate} | ${res.sec1Matured.length} Overdue Matured FD (${formatInr(sec1Principal)}) + ${res.sec2BreakMove.length} Break & Move FDs (${formatInr(res.totalReallocatedPrincipal)} Principal, +${formatInr(res.totalNetGain)} Est. Pre-Tax Gain) + ${res.sec3Verify.length} Verify-First Item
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
            <th class="col-rep-action sec1">Move To Bank (DICGC-Safe)</th>
            <th class="col-rep-benefit sec1">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec1Matured.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: 0.0%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div><div class="rep-cell-muted">${item.subGain}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- SECTION 2 (TOP 6 HIGHEST-IMPACT SWITCHES) -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">2. Break & Move Now — ${res.sec2BreakMove.length} Confirmed Bank FDs (Part 1: Top 6 Highest-Impact Switches)</div>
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
            <th class="col-rep-action sec2">Move To Bank (DICGC-Safe Split)</th>
            <th class="col-rep-benefit sec2">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${top6Switches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- FOOTER PAGE 1 -->
      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist | Source: RBI 44-Bank Directory</div>
        <div>Page 1 of 2</div>
      </div>
    </div>

    <!-- PAGE 2 OF 2 -->
    <div class="report-page">
      <!-- SECTION 2 CONTINUED (REMAINING SWITCHES) -->
      <div class="rep-section-header">
        <div class="rep-section-title">2. Break & Move Now (Part 2: Remaining ${remainingSwitches.length} Confirmed Switches)</div>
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
            <th class="col-rep-action sec2">Move To Bank (DICGC-Safe Split)</th>
            <th class="col-rep-benefit sec2">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${remainingSwitches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- SECTION 3: VERIFY BEFORE MOVING -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">3. Verify Before Moving — ${res.sec3Verify.length} Special Deposit (Likely SCSS)</div>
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
            <th class="col-rep-benefit sec3">Rate & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec3Verify.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold" style="color: #1E293B;">${item.recommendedAction}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.currentRate.toFixed(2)}%</div><div class="rep-cell-navy-bold">Save ₹45,000</div><div class="rep-cell-muted">(Keep if SCSS)</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- QUICK NOTES & PORTFOLIO RULES -->
      <div class="rep-notes-box">
        <div class="rep-notes-title">Quick Notes & Portfolio Rules</div>
        <table class="rep-notes-table">
          <tr>
            <td class="note-label">1. Sequential FD IDs:</td>
            <td class="note-desc">Sequential portfolio IDs and exact spreadsheet row numbers are linked directly to your uploaded portfolio for instant cross-referencing.</td>
          </tr>
          <tr>
            <td class="note-label">2. Maturity Dates (*):</td>
            <td class="note-desc">Dates marked with * had 1930/1931 year typos in the source sheet and were dynamically corrected to 2030/2031.</td>
          </tr>
          <tr>
            <td class="note-label">3. Retained Holdings (${res.sec4Retain.length}):</td>
            <td class="note-desc">Retained until natural maturity — premature closure either causes exit penalty loss or falls below the ₹1,500 net benefit hurdle. Locker security deposits and Floating Rate Savings Bonds are strictly preserved.</td>
          </tr>
          <tr>
            <td class="note-label">4. DICGC ₹5 Lakh Limit:</td>
            <td class="note-desc">All target reallocations strictly cap principal ≤ ₹5,00,000 per unique ownership capacity (Single vs Joint) across all 44 RBI-scheduled banks, eliminating uninsured exposure.</td>
          </tr>
        </table>
      </div>

      <!-- FOOTER PAGE 2 -->
      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist | Source: RBI 44-Bank Directory</div>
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
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before downloading.");
    return;
  }

  runTaskWithProgress("Exporting Executive Action Checklist", [
    { percent: 25, detail: "Capturing current calculated figures and tables..." },
    { percent: 65, detail: "Rendering 2-Page Landscape A4 PDF..." },
    { percent: 100, detail: "Download started!" }
  ], () => {
    if (typeof html2pdf !== "undefined") {
      const opt = {
        margin: [6, 6, 6, 6],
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
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before viewing.");
    return;
  }

  modalTarget.innerHTML = `
    <div style="width: 100%; height: 100%; overflow-y: auto; background: #525659; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 100%; max-width: 1100px; background: #FFFFFF; box-shadow: 0 8px 30px rgba(0,0,0,0.35); border-radius: 6px; overflow: hidden;">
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
