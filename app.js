/**
 * FD Optimization Program - Core Application Logic
 * RBI-Scheduled Banks, Background CRISIL/CAR Strength Scoring & DICGC Optimization Engine
 */

function getTodayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYearsAgoLocalIso(years) {
  const now = new Date();
  const targetYear = now.getFullYear() - years;
  const monthIndex = now.getMonth();
  const maxDayInMonth = new Date(targetYear, monthIndex + 1, 0).getDate();
  const day = Math.min(now.getDate(), maxDayInMonth);
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${targetYear}-${m}-${d}`;
}

function addDaysLocalIso(isoStr, days) {
  const m = String(isoStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return getTodayLocalIso();
  const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10) + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Application State
const state = {
  language: "en",
  fdType: "",
  dob: "",
  customerName: "",
  jointHolderNames: ["", "", "", "", ""], // Holder 1..5 actual names (holder count inferred dynamically per FD)
  bankSplitLimit: "auto", // "auto" | "1" | "2" | "3" | "4" | "5"
  bankSelectionMode: "unlimited", // "unlimited" (All Banks) | "selected"
  bankFilterMode: "include", // "include" (only checked) | "exclude" (only unchecked)
  selectedTargetBanks: [],
  riskMode: "safe", // "safe" | "balanced" | "high_risk" (legacy "partial_risk" normalized to "balanced")
  reportDetailMode: "detailed", // "simple" | "detailed"
  executionDate: getTodayLocalIso(),
  inputMode: "", // "" | "upload" | "manual"
  portfolio: [],
  uploadRowErrors: [],
  analysisResults: null,
  livePrematureRatesCache: {},
  livePrematureSyncState: { status: "idle", message: "" }
};

// ============================================================================
// MULTI-LANGUAGE INDIAN LOCALIZATION ENGINE (DEFAULT: ENGLISH)
// ============================================================================

const TRANSLATIONS = {
  en: {
    appTitle: "FD Optimization Program",
    appSubtitle: "Smart Fixed Deposit Optimizer across All 44 RBI-Scheduled Banks",
    modalSubtitle: "Simple, Safe Fixed Deposit Planning",
    lblSelectLang: "🌐 Language",
    btnDisclaimer: "⚖️ Disclaimer",
    btnViewBankRates: "📊 Latest Bank Rates",
    bankRatesTitle: "📊 Latest Bank FD Interest Rates & Updates",
    lblSort: "Sort:",
    btnReset: "🔒 Reset",
    modalWhatAppDoesHeading: "What This App Does For You",
    modalExactPoint1: "<strong>Earn more on existing FD Or New FD:</strong> This program gets live rates from credible websites to find the highest interest-paying banks and shows your exact extra earnings figures from switching—even after the premature breaking penalty.",
    modalExactPoint2: "<strong>Only RBI-regulated banks:</strong> Every recommended bank is governed by the Reserve Bank of India (RBI).",
    modalExactPoint3: "<strong>Keeps your money insured:</strong> Advises keeping large FDs under ₹5 lakh per bank; if that isn't possible, ₹5 lakh stays insured as per the DICGC norms.",
    popupMainHeading: "Make Your Existing Indian Bank Fixed Deposits Earn More!",
    popupLeadQuestion: "<strong>Are your existing FDs giving you the best possible interest? Find out!</strong>",
    popupUploadIntro: "Upload your existing FD details (without FD account numbers) using our downloadable Excel template or enter them manually. <strong>For your safety, FD account numbers are NOT required.</strong>",
    popupOptimizerLead: "Our Smart FD Optimizer helps you:",
    popupBullet1: "<strong>Find Better Interest Rates:</strong> Identifies Indian banks governed by RBI offering higher interest rates.",
    popupBullet2: "<strong>Check Before Breaking an FD:</strong> Calculates whether moving your existing FD to another bank is worthwhile, even after premature closure penalties.",
    popupBullet3: "<strong>Know Your Exact Gain or Loss:</strong> Shows exactly how much additional interest you could earn or lose after accounting for penalties.",
    popupBullet4: "<strong>Get Stay or Switch Guidance:</strong> Helps you decide whether to continue your existing FD or move it to another bank.",
    popupBullet5: "<strong>Consider Safety:</strong> Takes applicable ₹5 lakh DICGC deposit insurance limits and bank safety factors into account.",
    popupPrivacyHeading: "Your Privacy. Your Money. Your Decision.",
    popupPrivacy1: "No FD account numbers, bank passwords or login credentials required.",
    popupPrivacy2: "Your details are used only for analysis and recommendations.",
    popupPrivacy3: "The application does not break or transfer your FDs or move your money.",
    popupPrivacy4: "It provides guidance only. <strong>The final decision is entirely yours.</strong>",
    popupVerifyHeading: "Important: Verify Before You Act",
    popupVerifyP1: "Before breaking your existing FD or transferring money to another bank, <strong>you must independently confirm the applicable interest rates, premature closure penalties and other terms directly with the concerned banks.</strong>",
    popupVerifyP2: "Proceed with switching your FD only after verifying the details and being fully satisfied.",
    popupDisclaimerHeading: "Disclaimer",
    popupDisclaimerP1: "This application provides information and guidance for comparison purposes only. It does not guarantee returns or take responsibility for any technical glitches, calculation errors, financial losses or other damages arising from decisions made based on its recommendations. All decisions and transactions are entirely your responsibility.",
    popupDisclaimerP2: "<strong>Don't break your existing FD blindly. Calculate first, verify with the bank, compare and then decide!</strong>",
    popupTagline: "<em>Make your money work harder, with peace of mind.</em>",
    simpleHeading: "💡 What This App Does (In Simple Words)",
    welcomeHeadline: "Earn more interest on your Fixed Deposits safely — without the guesswork.",
    simpleText: "Earn higher interest on your existing Fixed or New Fixed Deposits with peace of mind. Upload our Excel template or enter your FDs below — this app automatically picks top-performing RBI-scheduled Indian banks with the highest interest rates and splits large deposits within ₹5 Lakh government insurance limits whenever possible.",
    simplePoint1: "<strong>Earn more on existing FD Or New FD:</strong> This program gets live rates from credible websites to find the highest interest-paying banks and shows your exact extra earnings from switching—even after the premature breaking penalty.",
    simplePoint2: "<strong>Only RBI-regulated banks:</strong> Every recommended bank is governed by the Reserve Bank of India (RBI).",
    simplePoint3: "<strong>Keeps your money insured:</strong> Advises keeping large FDs under ₹5 lakh per bank; if that isn't possible, ₹5 lakh stays insured.",
    legalEdu: "<strong>Educational Guidance:</strong> Results are for guidance only. Always verify live rates and terms directly with your bank before breaking or opening an FD.",
    legalPrivacy: "<strong>100% Private:</strong> Never enter real bank account numbers. All calculations run strictly inside your browser.",
    chkAcceptLabel: "I have read and accept the verification requirement and disclaimer above, and take full responsibility for my decisions.",
    footerLocalNote: "🔒 Runs 100% locally in your browser",
    btnCheckToStart: "🔒 Check Box Above to Start",
    btnStartOptimizing: "✓ Start Optimizing My FDs",
    sec1Title: "1. Investor Profile & Account Preferences",
    sec1Subtitle: "Set your FD category and how many banks to split across",
    lblCategory: "FD Category",
    catSelectPlaceholder: "-- Select FD Category --",
    gateCompleteSec1Title: "🔒 Complete Section 1 correctly before proceeding to Section 2:",
    errSelectCategory: "Select an FD Category in Section 1.",
    errSelectAccountMode: "Select Single or Joint Account Mode in Section 1.",
    catSenior: "Senior Citizen FD (60+ yrs)",
    catResident: "Local Resident FD (< 60 yrs)",
    catNro: "NRO FD (Non-Resident Ordinary)",
    catNri: "NRI FD (NRE Tax-Free)",
    lblDob: "Date of Birth",
    lblInvestorName: "Account Holder Name",
    lblAccountMode: "Account Mode",
    optSingleTitle: "👤 Single Account",
    optSingleDesc: "₹5L DICGC limit per bank",
    optJointTitle: "👥 Joint Account",
    optJointDesc: "Up to ₹5L per active holder per bank (2–5 holders)",
    lblRiskPreference: "Safety & Return Preferences",
    optRiskSafeTitle: "🛡️ 100% DICGC Safe",
    optRiskSafeDesc: "Strict ₹5L per active holder per bank (₹0 uninsured risk)",
    optRiskPartialTitle: "📈 Partial Risk (Higher Returns)",
    optRiskPartialDesc: "Up to ₹7.5L in very strong SFBs (₹7L other strong SFBs), ₹12L in very strong Private Banks (₹9L other strong Pvt), ₹17.5L in strong Public Sector Banks (lower-rated / poor-performing banks kept within ₹5L DICGC limit)",
    sec3Subtitle: "Choose between complete DICGC government insurance safety and higher interest returns with limited uninsured exposure",
    lblJointCount: "How many joint holders?",
    thCurrentFdGroup: "Current FD (Existing Deposit Details)",
    thNewFdGroup: "Processed New FD (Splitting Logic & Payout)",
    thPayoutFreq: "Interest Payout Frequency",
    bankSplitTitle: "🏦 FD Split – Bank Selection",
    bankSplitSub: "Choose whether FD splitting and bank concentration consider all eligible banks or only banks you select.",
    bankSplitAllTitle: "🌐 All",
    bankSplitSelectedTitle: "☑️ Selected Banks",
    lblReportView: "Report View:",
    btnSimpleReport: "Show Simple Report",
    btnDetailedReport: "Show Detailed Report",
    riskSafeCompTitle: "🛡️ 100% DICGC Safe — Protection First",
    riskSafeCompDesc: "Your entire eligible deposit amount stays protected within the applicable <strong>₹5,00,000 DICGC insurance limit</strong> per ownership capacity per bank. Because individual banks are capped once insured capacity fills, you may not always earn the single highest available market interest rate.",
    riskPartialCompTitle: "📈 Partial Risk (Higher Returns) — Yield First",
    riskPartialCompDesc: "Allows larger deposits at top-rated CRISIL AA-/+ & Public Sector banks to maximize overall returns. Any amount above the <strong>₹5,00,000 DICGC limit</strong> per capacity carries partial uninsured risk if a bank fails, while weaker banks (< CRISIL AA- or GNPA ≥ 4%) remain strictly ₹5L-capped.",
    bankSplitAllDesc: "Considers all eligible RBI-scheduled banks for FD splitting & bank concentration.",
    bankSplitSelectedDesc: "Restricts FD splitting & bank concentration strictly to banks you select below.",
    lblSplitOption: "Bank Split Option",
    split1: "Split with one bank",
    split2: "Split with two banks",
    split3: "Split with three banks",
    split4: "Split with four banks",
    split5: "Split with five banks",
    splitAuto: "Maximum benefits with any number of banks (Recommended)",
    hintAutoJoint: "Uses top RBI banks (up to ₹10L per bank via Single + Joint) within DICGC limits.",
    hintAutoSingle: "Uses top RBI banks (up to ₹5L per bank in Single mode) for 100% DICGC safety.",
    hintFixedN: "Distributes across your top {n} bank(s) (DICGC limit: ₹{cap} Lakhs).",
    ageEligible: "🎂 Age: {age} Years | Senior Citizen Eligible",
    ageResident: "🎂 Age: {age} Years | General Resident (< 60 yrs)",
    ageWarn: "⚠️ Age: {age} Yrs (< 60). Senior rates require age ≥ 60.",
    sec2Title: "2. Your Fixed Deposits",
    sec2Subtitle: "Upload an existing Excel file, download a template to fill, or enter FD details directly below",
    optUploadTitle: "📂 Upload Excel File",
    optUploadDesc: "Upload existing file or download template to fill",
    optManualTitle: "✍️ Enter Directly In-App",
    optManualDesc: "Add your FDs row-by-row on screen",
    badgeReady: "✅ Ready",
    btnUploadFileShort: "📂 Upload File",
    btnRemoveFile: "🗑️ Remove",
    dropzoneHint: "<strong>Click \"Upload Excel File\" or drag &amp; drop here</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 Upload Excel File",
    privacyLine: "🔒 100% private — processed locally in your browser. Never enter real bank account numbers.",
    manualPrivacyHint: "🔒 Keep account numbers private — enter bank, amount, rate, and dates.",
    btnAddRow: "➕ Add New Row",
    btnClearRows: "🗑️ Clear All",
    thBank: "Bank Name<span class=\"th-subhint\">(where you currently hold your FD)</span>",
    thAmount: "Amount (₹)<span class=\"th-subhint\">(how much FD you are holding)</span>",
    thInt: "Int %<span class=\"th-subhint\">(at what interest percentage you booked FD)</span>",
    thStart: "FD Start Date",
    thMat: "FD Maturity Date",
    thHolder: "FD Holder's Name",
    statFds: "FDs Entered",
    statPrincipal: "Total Principal",
    statMatured: "Already Matured",
    btnRunOpt: "📄 View FD Optimization Report ↓",
    resReadyTitle: "✅ Optimization Results Ready",
    btnDownloadPdf: "📥 Download FD Checklist (PDF)",
    btnViewPdf: "👁️ View FD Checklist (PDF)",
    btnPrint: "🖨️ Print",
    kpiGainTitle: "Net Extra Gain",
    kpiGainDesc: "After exit penalties",
    kpiCapTitle: "Capital Reallocated",
    kpiCapDesc: "Moved to top RBI banks",
    kpiActTitle: "Actionable FDs",
    kpiDicgcTitle: "DICGC Safety",
    kpiFdsSuffix: "{count} FDs",
    kpiMaturedSwitches: "{matured} matured • {switches} switches",
    kpiDicgcSafe: "Within ₹5L bank limit",
    kpiDicgcOver: "{amt} over ₹5L limit",
    kpiAlert: "Alert",
    previewTitle: "📄 FD Checklist Preview",
    previewSubtitle: "Ready to view, save, share, or print as 'FD checklist.pdf'",
    bottomActionsTitle: "What would you like to do with your report?",
    bottomActionsSub: "Save a PDF copy, share your report summary, or print directly",
    btnSaveReport: "💾 Save",
    btnShareReport: "📤 Share",
    btnPrintReport: "🖨️ Print",
    btnRulesToggle: "⚙️ View Calculation Rules & RBI Criteria",
    btnCopyRules: "📋 Copy Rules",
    btnDlRules: "💾 Download (.md)",
    choiceModalTitle: "📂 Upload Excel File",
    choiceModalSub: "Choose whether to upload your existing file or download a blank template first",
    choiceOpt1Title: "Upload an Existing File",
    choiceOpt1Desc: "Select an Excel (.xlsx / .xls) or CSV file you already have on your device",
    choiceOpt2Title: "Download Template, Fill & Then Upload",
    choiceOpt2Desc: "Download our blank Excel template, enter your FD details, save it, and upload it back",
    tplDoneTitle: "✅ Template Downloaded (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "Open the downloaded Excel file, fill in your FDs, save it, and click below to upload it.",
    btnUploadFilled: "📂 Upload Filled Excel File",
    btnFillLater: "Fill Later",
    pdfModalTitle: "📑 FD Checklist — PDF Preview",
    readyBanner: "Report updated automatically below! Click the button to jump to your FD Checklist.",
    completeBefore: "Complete before running:",
    // Report translations
    repTitle: "FD Optimization Program — {category} Action Checklist",
    repSubtitle: "Which FDs to Move & Where (RBI-Scheduled Banks & DICGC Safety Protection)",
    repBannerSummary: "As of {date} | {sec1Count} Matured FD ({sec1Amt}) + {sec2Count} Break & Move FDs ({sec2Amt}, +{gain} Est. Pre-Tax Gain) + {sec3Count} Verify-First Item",
    repSec1Title: "1. Reinvest Immediately — {count} Already-Matured FD(s)",
    repSec2PartTitle: "2. Break & Move Now — {total} Confirmed Bank FD(s) (Part {part}: Priority Switches)",
    repSec2ContTitle: "2. Break & Move Now (Part {part}: Remaining {count} Confirmed Switch(es))",
    repSec2SingleTitle: "2. Break & Move Now — {total} Confirmed Bank FD(s)",
    repSec3Title: "3. Verify Before Moving — {count} Special Deposit (Likely SCSS)",
    repTotalPrincipal: "Total Principal: {amt}",
    repPrincipalEstGain: "Principal: {amt} | Est. Pre-Tax Gain: +{gain}",
    thRepFdNo: "FD No.",
    thRepBank: "Existing Bank",
    thRepAmt: "FD Amount & Dates",
    thRepStart: "Start Date",
    thRepMat: "Maturity Date",
    thRepActionMove: "Move To Bank (DICGC-Safe Split)",
    thRepActionRec: "Recommended Action",
    thRepBenefit: "New Int. % & Benefit",
    thRepRateBenefit: "Rate & Benefit",
    lblRow: "Row {row}",
    lblCurrent: "Current: {rate}%",
    lblPen: "Pen: {pen}%",
    lblTenure: "Tenure: {tenure}",
    lblGain: "Gain: {gain}",
    lblGross: "(+{gross} gross)",
    lblJustification: "Justification:",
    lblSave45k: "Save ₹45,000",
    lblKeepIfScss: "(Keep if SCSS)",
    jointSuffix: " (Joint)",
    repNotesTitle: "Quick Notes & Portfolio Rules",
    note1Label: "1. Sequential FD IDs:",
    note1Desc: "Sequential portfolio IDs and exact spreadsheet row numbers are linked directly to your uploaded portfolio for instant cross-referencing.",
    note2Label: "2. Maturity Dates (*):",
    note2Desc: "Dates marked with * had 1930/1931 year typos in the source sheet and were dynamically corrected to 2030/2031.",
    note3Label: "3. Retained Holdings ({count}):",
    note3Desc: "Retained until natural maturity — premature closure either causes exit penalty loss or falls below the ₹1,500 net benefit hurdle. Locker security deposits and Floating Rate Savings Bonds are strictly preserved.",
    note4Label: "4. DICGC ₹5 Lakh Limit:",
    note4Desc: "All target reallocations strictly cap principal ≤ ₹5,00,000 per unique ownership capacity (Single vs Joint) across all 44 RBI-scheduled banks (12 Public, 21 Private, 11 Small Finance), eliminating uninsured exposure.",
    repFooterSource: "FD Optimization Program — {category} Action Checklist | Source: RBI 44-Bank Directory",
    repPageOf: "Page {current} of {total}",
    justMatured: "Matured on {matDate} ({days} days overdue), so 0% premature penalty applies (currently earning ~3.0% savings rate). Reinvesting {amt} into top RBI banks yields +{gain} net extra gain over savings interest, with {safety}.",
    justSafetyFull: "100% DICGC protection within ₹5 Lakh limits",
    justSafetySplit: "allocation matching your selected bank split count",
    justSwitch: "Elapsed {elapsed} days with {remDays} days ({remYrs} yrs) remaining. Penalty ({pen}%) costs {penCost}, swiftly recouped by +{spread}% rate upgrade for +{gain} net pre-tax gain.{splitNote}",
    justSplitAddon: " Split across {count} allocations: {details}.",
    justScssAction: "Verify if SCSS before closing. Do NOT break if SCSS (1.5% penalty = ₹45,000 loss). Keep sovereign backing.",
    justScssBody: "Exact ₹30,00,000 principal, 5-year tenure (2025-10-08 to 2030-10-08), and 8.20% rate match Senior Citizens Savings Scheme (SCSS). Premature closure incurs a mandatory 1.5% penalty (₹45,000 loss); keeping preserves sovereign safety.",
    emailAccountLine: "Account Mode: {mode} | {split}",
    emailNetGain: "Net Extra Pre-Tax Gain: +{gain}",
    emailTotalCap: "Total Capital Reallocated: {amt}",
    emailRetained: "Retained Holdings: {count}",
    emailGeneratedBy: "Generated by BB Innovators — FD Optimization Program"
  },
  hi: {
    appTitle: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम",
    appSubtitle: "शीर्ष 44 आरबीआई बैंकों में स्मार्ट फिक्स्ड डिपॉज़िट ऑप्टिमाइज़र",
    modalSubtitle: "सरल और सुरक्षित फिक्स्ड डिपॉज़िट योजना",
    lblSelectLang: "🌐 भाषा चुनें",
    btnDisclaimer: "⚖️ अस्वीकरण",
    btnViewBankRates: "📊 नवीनतम बैंक दरें",
    bankRatesTitle: "📊 नवीनतम बैंक एफडी ब्याज दरें और अपडेट",
    lblSort: "क्रम:",
    btnReset: "🔒 रीसेट",
    modalWhatAppDoesHeading: "यह ऐप आपके लिए क्या करता है",
    modalExactPoint1: "<strong>मौजूदा एफडी पर अधिक कमाई करें:</strong> यह प्रोग्राम सबसे अधिक ब्याज देने वाले बैंकों को खोजने के लिए विश्वसनीय वेबसाइटों से लाइव दरें प्राप्त करता है और समय से पहले तोड़ने के जुर्माने के बाद भी स्विच करने से होने वाली आपकी सटीक अतिरिक्त कमाई के आंकड़े दिखाता है।",
    modalExactPoint2: "<strong>केवल आरबीआई-विनियमित बैंक:</strong> अनुशंसित प्रत्येक बैंक भारतीय रिज़र्व बैंक (RBI) द्वारा शासित है।",
    modalExactPoint3: "<strong>आपके पैसे को बीमित रखता है:</strong> बड़ी एफडी को प्रति बैंक ₹5 लाख से कम रखने की सलाह देता है; यदि यह संभव न हो, तो DICGC नियमों के अनुसार ₹5 लाख बीमित रहते हैं।",
    popupMainHeading: "अपनी मौजूदा भारतीय बैंक फिक्स्ड डिपॉज़िट पर अधिक कमाई करें!",
    popupLeadQuestion: "<strong>क्या आपकी मौजूदा एफडी आपको सर्वोत्तम संभव ब्याज दे रही है? अभी जानें!</strong>",
    popupUploadIntro: "हमारे डाउनलोड करने योग्य एक्सेल टेम्पलेट का उपयोग करके या मैन्युअल रूप से अपनी मौजूदा एफडी जानकारी (बिना एफडी खाता संख्या के) अपलोड करें। <strong>आपकी सुरक्षा के लिए, एफडी खाता संख्या की आवश्यकता नहीं है।</strong>",
    popupOptimizerLead: "हमारा स्मार्ट एफडी ऑप्टिमाइज़र आपकी मदद करता है:",
    popupBullet1: "<strong>बेहतर ब्याज दरें खोजें:</strong> आरबीआई द्वारा शासित अधिक ब्याज दरें देने वाले भारतीय बैंकों की पहचान करता है।",
    popupBullet2: "<strong>एफडी तोड़ने से पहले जांचें:</strong> समय से पहले बंद करने के जुर्माने के बाद भी यह गणना करता है कि आपकी एफडी को दूसरे बैंक में स्थानांतरित करना फायदेमंद है या नहीं।",
    popupBullet3: "<strong>अपना सटीक लाभ या हानि जानें:</strong> जुर्माना घटाने के बाद आपको ठीक-ठीक कितना अतिरिक्त ब्याज मिलेगा या नुकसान होगा, यह दिखाता है।",
    popupBullet4: "<strong>बने रहें या बदलें मार्गदर्शन पाएं:</strong> यह तय करने में मदद करता है कि मौजूदा एफडी जारी रखें या दूसरे बैंक में ले जाएं।",
    popupBullet5: "<strong>सुरक्षा का ध्यान रखें:</strong> ₹5 लाख की लागू डीआईसीजीसी जमा बीमा सीमा और बैंक सुरक्षा कारकों को ध्यान में रखता है।",
    popupPrivacyHeading: "आपकी गोपनीयता। आपका पैसा। आपका निर्णय।",
    popupPrivacy1: "कोई एफडी खाता संख्या, बैंक पासवर्ड या लॉगिन विवरण आवश्यक नहीं।",
    popupPrivacy2: "आपका विवरण केवल विश्लेषण और सुझावों के लिए उपयोग किया जाता है।",
    popupPrivacy3: "यह एप्लिकेशन आपकी एफडी को तोड़ता, ट्रांसफर करता या आपका पैसा नहीं भेजता।",
    popupPrivacy4: "यह केवल मार्गदर्शन प्रदान करता है। <strong>अंतिम निर्णय पूरी तरह आपका है।</strong>",
    popupVerifyHeading: "महत्वपूर्ण: कार्रवाई करने से पहले सत्यापित करें",
    popupVerifyP1: "अपनी मौजूदा एफडी तोड़ने या दूसरे बैंक में पैसे ट्रांसफर करने से पहले, <strong>आपको संबंधित बैंकों से सीधे लागू ब्याज दरों, समयपूर्व निकासी जुर्माने और अन्य शर्तों की स्वतंत्र रूप से पुष्टि करनी होगी।</strong>",
    popupVerifyP2: "सभी विवरण सत्यापित करने और पूरी तरह संतुष्ट होने के बाद ही अपनी एफडी बदलने की प्रक्रिया आगे बढ़ाएं।",
    popupDisclaimerHeading: "अस्वीकरण (Disclaimer)",
    popupDisclaimerP1: "यह एप्लिकेशन केवल तुलना के उद्देश्य से जानकारी और मार्गदर्शन प्रदान करता है। यह रिटर्न की गारंटी नहीं देता और इसकी सिफारिशों के आधार पर लिए गए निर्णयों से होने वाली किसी भी तकनीकी गड़बड़ी, गणना त्रुटि, वित्तीय हानि या अन्य क्षति की जिम्मेदारी नहीं लेता। सभी निर्णय और लेन-देन पूरी तरह आपकी जिम्मेदारी हैं।",
    popupDisclaimerP2: "<strong>अपनी मौजूदा एफडी को आँख मूँदकर न तोड़ें। पहले गणना करें, बैंक से सत्यापित करें, तुलना करें और फिर निर्णय लें!</strong>",
    popupTagline: "<em>मन की शांति के साथ, अपने पैसे से अधिक मेहनत करवाएं।</em>",
    simpleHeading: "💡 यह ऐप क्या करता है (सरल शब्दों में)",
    welcomeHeadline: "बिना किसी उलझन के अपनी एफडी पर सुरक्षित रूप से अधिक ब्याज कमाएं।",
    simpleText: "मन की शांति के साथ अपनी एफडी पर अधिक ब्याज पाएं। हमारा एक्सेल टेम्पलेट अपलोड करें या नीचे अपनी एफडी दर्ज करें — यह ऐप सबसे सुरक्षित और अधिक ब्याज देने वाले भारतीय बैंकों को चुनता है और ₹5 लाख के सरकारी बीमा नियम के अनुसार राशि को बांटता है।",
    simplePoint1: "<strong>मौजूदा एफडी पर अधिक कमाई करें:</strong> यह प्रोग्राम सबसे अधिक ब्याज देने वाले बैंकों को खोजने के लिए विश्वसनीय वेबसाइटों से लाइव दरें प्राप्त करता है और समय से पहले तोड़ने के जुर्माने के बाद भी आपकी सटीक अतिरिक्त कमाई दिखाता है।",
    simplePoint2: "<strong>केवल आरबीआई-विनियमित बैंक:</strong> अनुशंसित प्रत्येक बैंक भारतीय रिज़र्व बैंक (RBI) द्वारा शासित है।",
    simplePoint3: "<strong>आपके पैसे को बीमित रखता है:</strong> बड़ी एफडी को प्रति बैंक ₹5 लाख से कम रखने की सलाह देता है; यदि यह संभव न हो, तो ₹5 लाख बीमित रहते हैं।",
    legalEdu: "<strong>शैक्षिक मार्गदर्शन:</strong> परिणाम केवल मार्गदर्शन के लिए हैं। एफडी तोड़ने या खोलने से पहले बैंक से लाइव दरें अवश्य जांचें।",
    legalPrivacy: "<strong>100% निजी:</strong> कभी भी असली बैंक खाता नंबर दर्ज न करें। सारी गणना आपके ब्राउज़र में होती है।",
    chkAcceptLabel: "मैंने ऊपर दी गई सत्यापन आवश्यकता और अस्वीकरण को पढ़ व स्वीकार कर लिया है, और अपने निर्णयों की पूरी जिम्मेदारी लेता/लेती हूं।",
    footerLocalNote: "🔒 आपके ब्राउज़र में 100% सुरक्षित",
    btnCheckToStart: "🔒 शुरू करने के लिए ऊपर बॉक्स चुनें",
    btnStartOptimizing: "✓ मेरी एफडी ऑप्टिमाइज़ करना शुरू करें",
    sec1Title: "1. निवेशक प्रोफ़ाइल और खाता प्राथमिकताएं",
    sec1Subtitle: "अपनी एफडी श्रेणी, सिंगल या जॉइंट खाता मोड और बैंकों की संख्या चुनें",
    lblCategory: "एफडी श्रेणी",
    catSelectPlaceholder: "-- एफडी श्रेणी चुनें --",
    gateCompleteSec1Title: "🔒 चरण 2 पर जाने से पहले चरण 1 को सही ढंग से पूरा करें:",
    errSelectCategory: "चरण 1 में एफडी श्रेणी चुनें।",
    errSelectAccountMode: "चरण 1 में सिंगल या जॉइंट खाता मोड चुनें।",
    catSenior: "सीनियर सिटिज़न एफडी (60+ वर्ष)",
    catResident: "सामान्य निवासी एफडी (< 60 वर्ष)",
    catNro: "एनआरओ एफडी (NRO)",
    catNri: "एनआरआई एफडी (NRE कर-मुक्त)",
    lblDob: "जन्म तिथि",
    lblInvestorName: "निवेशक का नाम (वैकल्पिक)",
    lblAccountMode: "खाता मोड",
    optSingleTitle: "👤 सिंगल खाता",
    optSingleDesc: "प्रति बैंक ₹5 लाख डीआईसीजीसी सीमा",
    optJointTitle: "👥 जॉइंट खाता",
    optJointDesc: "प्रति बैंक ₹10 लाख तक सुरक्षित",
    lblRiskPreference: "सुरक्षा और रिटर्न प्राथमिकता",
    optRiskSafeTitle: "🛡️ 100% DICGC सुरक्षित",
    optRiskSafeDesc: "प्रति सक्रिय खाताधारक प्रति बैंक सख्त ₹5 लाख सीमा (₹0 बिना बीमा जोखिम)",
    optRiskPartialTitle: "📈 आंशिक जोखिम (अधिक रिटर्न)",
    optRiskPartialDesc: "मजबूत SFB में ₹7.5 लाख, निजी बैंकों में ₹9 लाख और सरकारी बैंकों में असीमित (कम रेटिंग वाले बैंक ₹5 लाख सीमा में)",
    sec3Subtitle: "पूर्ण DICGC सरकारी बीमा सुरक्षा या अधिक ब्याज रिटर्न में से चुनें",
    lblJointCount: "कितने जॉइंट धारक हैं?",
    thCurrentFdGroup: "वर्तमान एफडी विवरण",
    thNewFdGroup: "प्रोसेस्ड नई एफडी (विभाजन और भुगतान)",
    thPayoutFreq: "ब्याज भुगतान आवृत्ति",
    bankSplitTitle: "🏦 एफडी विभाजन – बैंक चयन",
    bankSplitSub: "चुनें कि सभी पात्र बैंक शामिल हों या केवल आपके द्वारा चुने गए बैंक।",
    bankSplitAllTitle: "🌐 सभी बैंक",
    bankSplitSelectedTitle: "☑️ चुने हुए बैंक",
    lblReportView: "रिपोर्ट दृश्य:",
    btnSimpleReport: "सरल रिपोर्ट दिखाएं",
    btnDetailedReport: "विस्तृत रिपोर्ट दिखाएं",
    riskSafeCompTitle: "🛡️ 100% DICGC सुरक्षित — पहले सुरक्षा",
    riskSafeCompDesc: "आपकी पूरी पात्र राशि प्रति बैंक प्रति स्वामित्व क्षमता <strong>₹5,00,000 DICGC बीमा सीमा</strong> के भीतर सुरक्षित रहती है। बीमा सीमा भरने पर बैंक कैप हो जाते हैं, इसलिए हमेशा बाजार की अधिकतम एकल दर संभव नहीं हो सकती।",
    riskPartialCompTitle: "📈 आंशिक जोखिम (अधिक रिटर्न) — पहले लाभ",
    riskPartialCompDesc: "अधिकतम रिटर्न के लिए शीर्ष CRISIL AA-/+ और सरकारी बैंकों में बड़ी जमा की अनुमति देता है। प्रति क्षमता <strong>₹5,00,000 DICGC सीमा</strong> से ऊपर की राशि पर आंशिक जोखिम रहता है, जबकि कमजोर बैंक ₹5L तक सीमित रहते हैं।",
    bankSplitAllDesc: "एफडी विभाजन के लिए सभी पात्र आरबीआई बैंकों पर विचार करता है।",
    bankSplitSelectedDesc: "एफडी विभाजन को केवल नीचे चुने गए बैंकों तक सीमित करता है।",
    lblSplitOption: "बैंक विभाजन विकल्प",
    split1: "1 बैंक में बांटें",
    split2: "2 बैंकों में बांटें",
    split3: "3 बैंकों में बांटें",
    split4: "4 बैंकों में बांटें",
    split5: "5 बैंकों में बांटें",
    splitAuto: "कितने भी बैंकों के साथ अधिकतम लाभ (अनुशंसित)",
    hintAutoJoint: "डीआईसीजीसी सीमा के भीतर शीर्ष आरबीआई बैंकों (सिंगल + जॉइंट में ₹10 लाख प्रति बैंक) का उपयोग करता है।",
    hintAutoSingle: "100% डीआईसीजीसी सुरक्षा के लिए शीर्ष आरबीआई बैंकों (₹5 लाख प्रति बैंक) का उपयोग करता है।",
    hintFixedN: "शीर्ष {n} बैंक(बैंकों) में बांटता है (डीआईसीजीसी सीमा: ₹{cap} लाख)।",
    ageEligible: "🎂 आयु: {age} वर्ष | सीनियर सिटिज़न पात्र",
    ageResident: "🎂 आयु: {age} वर्ष | सामान्य निवासी (< 60 वर्ष)",
    ageWarn: "⚠️ आयु: {age} वर्ष (< 60)। सीनियर दरों के लिए आयु ≥ 60 आवश्यक है।",
    sec2Title: "2. आपकी फिक्स्ड डिपॉज़िट (FD)",
    sec2Subtitle: "एक्सेल फ़ाइल अपलोड करें, टेम्पलेट डाउनलोड करें, या नीचे सीधे दर्ज करें",
    optUploadTitle: "📂 एक्सेल फ़ाइल अपलोड करें",
    optUploadDesc: "मौजूदा फ़ाइल अपलोड करें या टेम्पलेट डाउनलोड करें",
    optManualTitle: "✍️ ऐप में सीधे दर्ज करें",
    optManualDesc: "स्क्रीन पर एक-एक करके एफडी जोड़ें",
    badgeReady: "✅ तैयार",
    btnUploadFileShort: "📂 फ़ाइल अपलोड करें",
    btnRemoveFile: "🗑️ हटाएं",
    dropzoneHint: "<strong>\"एक्सेल फ़ाइल अपलोड करें\" पर क्लिक करें या फ़ाइल यहाँ खींचें</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 एक्सेल फ़ाइल अपलोड करें",
    privacyLine: "🔒 100% निजी — आपके ब्राउज़र में संसाधित। असली खाता संख्या न डालें।",
    manualPrivacyHint: "🔒 खाता संख्या गुप्त रखें — बैंक, राशि, ब्याज दर और तिथियां दर्ज करें।",
    btnAddRow: "➕ नई पंक्ति जोड़ें",
    btnClearRows: "🗑️ सब साफ़ करें",
    thBank: "बैंक का नाम<span class=\"th-subhint\">(जहाँ आपकी वर्तमान एफडी है)</span>",
    thAmount: "राशि (₹)<span class=\"th-subhint\">(आप कितनी एफडी रख रहे हैं)</span>",
    thInt: "ब्याज %<span class=\"th-subhint\">(आपने किस ब्याज प्रतिशत पर एफडी बुक की)</span>",
    thStart: "एफडी शुरू तिथि",
    thMat: "एफडी परिपक्वता तिथि",
    thHolder: "एफडी खाताधारक का नाम",
    statFds: "दर्ज एफडी",
    statPrincipal: "कुल मूलधन",
    statMatured: "परिपक्व एफडी",
    btnRunOpt: "🚀 ऑप्टिमाइज़ेशन चलाएं और चेकलिस्ट बनाएं",
    resReadyTitle: "✅ ऑप्टिमाइज़ेशन परिणाम तैयार हैं",
    btnDownloadPdf: "📥 एफडी चेकलिस्ट डाउनलोड (PDF)",
    btnViewPdf: "👁️ चेकलिस्ट देखें (PDF)",
    btnPrint: "🖨️ प्रिंट करें",
    kpiGainTitle: "शुद्ध अतिरिक्त लाभ",
    kpiGainDesc: "जुर्माना घटाने के बाद",
    kpiCapTitle: "पुनर्निवेशित पूंजी",
    kpiCapDesc: "शीर्ष आरबीआई बैंकों में",
    kpiActTitle: "कार्रवाई योग्य एफडी",
    kpiDicgcTitle: "डीआईसीजीसी सुरक्षा",
    kpiFdsSuffix: "{count} एफडी",
    kpiMaturedSwitches: "{matured} परिपक्व • {switches} बदलाव",
    kpiDicgcSafe: "₹5 लाख बैंक सीमा के भीतर",
    kpiDicgcOver: "₹5 लाख सीमा से {amt} अधिक",
    kpiAlert: "चेतावनी",
    previewTitle: "📄 एफडी चेकलिस्ट पूर्वावलोकन",
    previewSubtitle: "'FD checklist.pdf' के रूप में सहेजने, साझा करने या प्रिंट करने के लिए तैयार",
    bottomActionsTitle: "आप इस रिपोर्ट के साथ क्या करना चाहते हैं?",
    bottomActionsSub: "पीडीएफ सहेजें, रिपोर्ट साझा करें, या सीधे प्रिंट करें",
    btnSaveReport: "💾 सहेजें (Save)",
    btnShareReport: "📤 साझा करें (Share)",
    btnPrintReport: "🖨️ प्रिंट (Print)",
    btnRulesToggle: "⚙️ गणना नियम और आरबीआई मानदंड देखें",
    btnCopyRules: "📋 नियम कॉपी करें",
    btnDlRules: "💾 डाउनलोड (.md)",
    choiceModalTitle: "📂 एक्सेल फ़ाइल अपलोड करें",
    choiceModalSub: "चुनें कि आप मौजूदा फ़ाइल अपलोड करना चाहते हैं या पहले टेम्पलेट डाउनलोड करना चाहते हैं",
    choiceOpt1Title: "मौजूदा फ़ाइल अपलोड करें",
    choiceOpt1Desc: "अपने डिवाइस से Excel (.xlsx/.xls) या CSV फ़ाइल चुनें",
    choiceOpt2Title: "टेम्पलेट डाउनलोड करें, भरें और फिर अपलोड करें",
    choiceOpt2Desc: "खाली एक्सेल टेम्पलेट डाउनलोड करें, एफडी भरें, सहेजें और अपलोड करें",
    tplDoneTitle: "✅ टेम्पलेट डाउनलोड हो गया (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "डाउनलोड की गई फ़ाइल खोलें, अपनी एफडी भरें, सहेजें और नीचे क्लिक करके अपलोड करें।",
    btnUploadFilled: "📂 भरी हुई एक्सेल फ़ाइल अपलोड करें",
    btnFillLater: "बाद में भरें",
    pdfModalTitle: "📑 एफडी चेकलिस्ट — PDF पूर्वावलोकन",
    readyBanner: "तैयार! अपनी एफडी चेकलिस्ट बनाने के लिए नीचे क्लिक करें।",
    completeBefore: "आगे बढ़ने से पहले पूरा करें:",
    repTitle: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम — {category} कार्य चेकलिस्ट",
    repSubtitle: "कौन सी एफडी बदलें और कहाँ लगाएं (आरबीआई बैंक और डीआईसीजीसी सुरक्षा)",
    repBannerSummary: "दिनांक {date} तक | {sec1Count} परिपक्व एफडी ({sec1Amt}) + {sec2Count} तोड़ें और बदलें एफडी ({sec2Amt}, +{gain} अनुमानित लाभ) + {sec3Count} जांचने योग्य जमा",
    repSec1Title: "1. तुरंत पुनर्निवेश करें — {count} पहले से परिपक्व एफडी",
    repSec2PartTitle: "2. अभी तोड़ें और स्थानांतरित करें — {total} पक्की एफडी (भाग {part}: मुख्य बदलाव)",
    repSec2ContTitle: "2. अभी तोड़ें और स्थानांतरित करें (भाग {part}: शेष {count} बदलाव)",
    repSec2SingleTitle: "2. अभी तोड़ें और स्थानांतरित करें — {total} पक्की एफडी",
    repSec3Title: "3. बदलने से पहले जांचें — {count} विशेष जमा (संभावित SCSS)",
    repTotalPrincipal: "कुल मूलधन: {amt}",
    repPrincipalEstGain: "मूलधन: {amt} | अनुमानित लाभ: +{gain}",
    thRepFdNo: "एफडी क्र.",
    thRepBank: "मौजूदा बैंक",
    thRepAmt: "एफडी राशि",
    thRepStart: "शुरू तिथि",
    thRepMat: "परिपक्वता तिथि",
    thRepActionMove: "नया बैंक (डीआईसीजीसी-सुरक्षित)",
    thRepActionRec: "सुझाई गई कार्रवाई",
    thRepBenefit: "नई दर % और लाभ",
    thRepRateBenefit: "दर और लाभ",
    lblRow: "पंक्ति {row}",
    lblCurrent: "वर्तमान: {rate}%",
    lblPen: "जुर्माना: {pen}%",
    lblTenure: "अवधि: {tenure}",
    lblGain: "लाभ: {gain}",
    lblGross: "(+{gross} कुल)",
    lblJustification: "विवरण:",
    lblSave45k: "₹45,000 बचाएं",
    lblKeepIfScss: "(SCSS हो तो रखें)",
    jointSuffix: " (जॉइंट)",
    repNotesTitle: "महत्वपूर्ण नोट्स और पोर्टफोलियो नियम",
    note1Label: "1. क्रमबद्ध एफडी आईडी:",
    note1Desc: "प्रत्येक एफडी आईडी और स्प्रेडशीट पंक्ति संख्या आपकी अपलोड फ़ाइल से सीधे जुड़ी है।",
    note2Label: "2. परिपक्वता तिथियाँ (*):",
    note2Desc: "* चिह्नित तिथियों में स्रोत शीट के 1930/1931 वर्ष टाइपिंग दोष को 2030/2031 में सुधारा गया है।",
    note3Label: "3. सुरक्षित रखी गई एफडी ({count}):",
    note3Desc: "परिपक्वता तक रखी गईं — समयपूर्व निकासी से जुर्माना हानि होती या शुद्ध लाभ ₹1,500 से कम था। लॉकर जमा और बॉन्ड सुरक्षित रखे गए हैं।",
    note4Label: "4. डीआईसीजीसी ₹5 लाख सीमा:",
    note4Desc: "शीर्ष 44 आरबीआई बैंकों में प्रति खाता स्वामित्व मूलधन ≤ ₹5,00,000 तक सीमित रखा गया है।",
    repFooterSource: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम — {category} चेकलिस्ट | स्रोत: आरबीआई शीर्ष-44 बैंक निर्देशिका",
    repPageOf: "पृष्ठ {current} / {total}",
    justMatured: "{matDate} को परिपक्व ({days} दिन अधिक), अतः 0% जुर्माना (अभी ~3.0% बचत ब्याज)। शीर्ष आरबीआई बैंकों में {amt} पुनर्निवेश करने से +{gain} अतिरिक्त शुद्ध लाभ और {safety} मिलती है।",
    justSafetyFull: "₹5 लाख सीमा के भीतर 100% डीआईसीजीसी सुरक्षा",
    justSafetySplit: "चयनित बैंक विभाजन के अनुसार आवंटन",
    justSwitch: "{elapsed} दिन पूरे, {remDays} दिन ({remYrs} वर्ष) शेष। जुर्माना ({pen}%) लागत {penCost}, +{spread}% अधिक ब्याज से तुरंत वसूल होकर +{gain} शुद्ध कर-पूर्व लाभ।{splitNote}",
    justSplitAddon: " {count} भागों में विभाजित: {details}।",
    justScssAction: "बंद करने से पहले जांचें कि यह SCSS तो नहीं। SCSS होने पर न तोड़ें (1.5% जुर्माना = ₹45,000 हानि)।",
    justScssBody: "₹30,00,000 मूलधन, 5 वर्ष अवधि (2025-10-08 से 2030-10-08) और 8.20% दर SCSS से मेल खाती है। समयपूर्व बंद करने पर 1.5% जुर्माना (₹45,000 हानि) लगेगा।",
    emailAccountLine: "खाता मोड: {mode} | {split}",
    emailNetGain: "शुद्ध अतिरिक्त लाभ: +{gain}",
    emailTotalCap: "कुल पुनर्निवेशित पूंजी: {amt}",
    emailRetained: "सुरक्षित रखी गई जमा: {count}",
    emailGeneratedBy: "BB Innovators द्वारा जनित — एफडी ऑप्टिमाइज़ेशन प्रोग्राम"
  },
  ml: {
    appTitle: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം",
    appSubtitle: "മികച്ച 44 ആർബിഐ ബാങ്കുകളിലുടനീളം മികച്ച ഫിക്സഡ് ഡെപ്പോസിറ്റ് പ്ലാനർ",
    modalSubtitle: "ലളിതവും സുരക്ഷിതവുമായ സ്ഥിരനിക്ഷേപ ആസൂത്രണം",
    lblSelectLang: "🌐 ഭാഷ തിരഞ്ഞെടുക്കുക",
    btnDisclaimer: "⚖️ നിബന്ധനകൾ",
    btnViewBankRates: "📊 പുതിയ ബാങ്ക് നിരക്കുകൾ",
    bankRatesTitle: "📊 ഏറ്റവും പുതിയ ബാങ്ക് FD പലിശ നിരക്കുകളും അപ്‌ഡേറ്റുകളും",
    lblSort: "ക്രമം:",
    btnReset: "🔒 റീസെറ്റ്",
    modalWhatAppDoesHeading: "ഈ ആപ്പ് നിങ്ങൾക്കായി എന്താണ് ചെയ്യുന്നത്",
    modalExactPoint1: "<strong>നിലവിലുള്ള എഫ്‌ഡികളിൽ കൂടുതൽ വരുമാനം നേടൂ:</strong> ഏറ്റവും ഉയർന്ന പലിശ നൽകുന്ന ബാങ്കുകളെ കണ്ടെത്താൻ ഈ പ്രോഗ്രാം വിശ്വസനീയ വെബ്‌സൈറ്റുകളിൽ നിന്ന് തത്സമയ നിരക്കുകൾ ശേഖരിക്കുകയും, കാലാവധിക്ക് മുമ്പ് പിൻവലിക്കുമ്പോഴുള്ള പിഴയ്ക്ക് ശേഷവും മാറുന്നതിലൂടെ ലഭിക്കുന്ന കൃത്യമായ അധിക വരുമാന കണക്കുകൾ കാണിക്കുകയും ചെയ്യുന്നു.",
    modalExactPoint2: "<strong>ആർബിഐ നിയന്ത്രണത്തിലുള്ള ബാങ്കുകൾ മാത്രം:</strong> ശുപാർശ ചെയ്യുന്ന ഓരോ ബാങ്കും റിസർവ് ബാങ്ക് ഓഫ് ഇന്ത്യയുടെ (RBI) നിയന്ത്രണത്തിലുള്ളതാണ്.",
    modalExactPoint3: "<strong>നിങ്ങളുടെ പണം ഇൻഷുറൻസ് പരിരക്ഷയിൽ സൂക്ഷിക്കുന്നു:</strong> വലിയ എഫ്‌ഡികൾ ഒരു ബാങ്കിൽ ₹5 ലക്ഷത്തിന് താഴെയായി സൂക്ഷിക്കാൻ നിർദ്ദേശിക്കുന്നു; അത് സാധ്യമല്ലെങ്കിൽ, DICGC മാനദണ്ഡങ്ങൾ പ്രകാരം ₹5 ലക്ഷം ഇൻഷുറൻസ് പരിരക്ഷയിൽ തുടരും.",
    popupMainHeading: "നിങ്ങളുടെ നിലവിലുള്ള ഇന്ത്യൻ ബാങ്ക് ഫിക്സഡ് ഡെപ്പോസിറ്റുകളിൽ നിന്ന് കൂടുതൽ നേടൂ!",
    popupLeadQuestion: "<strong>നിങ്ങളുടെ നിലവിലുള്ള എഫ്‌ഡികൾക്ക് ഏറ്റവും മികച്ച പലിശ ലഭിക്കുന്നുണ്ടോ? ഇപ്പോൾ പരിശോധിക്കൂ!</strong>",
    popupUploadIntro: "ഡൗൺലോഡ് ചെയ്യാവുന്ന എക്സൽ ടെംപ്ലേറ്റ് വഴിയോ നേരിട്ടോ നിങ്ങളുടെ നിലവിലുള്ള എഫ്‌ഡി വിവരങ്ങൾ (എഫ്‌ഡി അക്കൗണ്ട് നമ്പറുകളില്ലാതെ) നൽകുക. <strong>നിങ്ങളുടെ സുരക്ഷയ്ക്കായി എഫ്‌ഡി അക്കൗണ്ട് നമ്പറുകൾ ആവശ്യമില്ല.</strong>",
    popupOptimizerLead: "ഞങ്ങളുടെ സ്മാർട്ട് എഫ്‌ഡി ഒപ്റ്റിമൈസർ നിങ്ങളെ സഹായിക്കുന്നു:",
    popupBullet1: "<strong>മികച്ച പലിശ നിരക്കുകൾ കണ്ടെത്തുക:</strong> ഉയർന്ന പലിശ നിരക്കുകൾ നൽകുന്ന ആർബിഐ നിയന്ത്രിത ഇന്ത്യൻ ബാങ്കുകളെ കണ്ടെത്തുന്നു.",
    popupBullet2: "<strong>എഫ്‌ഡി പിൻവലിക്കുന്നതിന് മുമ്പ് പരിശോധിക്കുക:</strong> കാലാവധി തികയും മുമ്പേ പിൻവലിക്കുന്നതിനുള്ള പിഴയ്ക്കു ശേഷവും മറ്റൊരു ബാങ്കിലേക്ക് മാറ്റുന്നത് ലാഭകരമാണോ എന്ന് കണക്കാക്കുന്നു.",
    popupBullet3: "<strong>കൃത്യമായ ലാഭമോ നഷ്ടമോ അറിയുക:</strong> പിഴകൾ കിഴിച്ചതിനു ശേഷം നിങ്ങൾക്ക് ലഭിക്കുന്ന അധിക പലിശയോ നഷ്ടമോ കൃത്യമായി കാണിക്കുന്നു.",
    popupBullet4: "<strong>തുടരണോ മാറ്റണോ എന്ന മാർഗ്ഗനിർദ്ദേശം:</strong> നിലവിലുള്ള എഫ്‌ഡി തുടരണോ അതോ മറ്റൊരു ബാങ്കിലേക്ക് മാറ്റണോ എന്ന് തീരുമാനിക്കാൻ സഹായിക്കുന്നു.",
    popupBullet5: "<strong>സുരക്ഷ പരിഗണിക്കുക:</strong> ബാധകമായ ₹5 ലക്ഷം DICGC നിക്ഷേപ ഇൻഷുറൻസ് പരിധിയും ബാങ്ക് സുരക്ഷാ ഘടകങ്ങളും കണക്കിലെടുക്കുന്നു.",
    popupPrivacyHeading: "നിങ്ങളുടെ സ്വകാര്യത. നിങ്ങളുടെ പണം. നിങ്ങളുടെ തീരുമാനം.",
    popupPrivacy1: "എഫ്‌ഡി അക്കൗണ്ട് നമ്പറുകളോ ബാങ്ക് പാസ്‌വേഡുകളോ ലോഗിൻ വിവരങ്ങളോ ആവശ്യമില്ല.",
    popupPrivacy2: "നിങ്ങളുടെ വിവരങ്ങൾ വിശകലനത്തിനും നിർദ്ദേശങ്ങൾക്കും മാത്രമായി ഉപയോഗിക്കുന്നു.",
    popupPrivacy3: "ഈ ആപ്ലിക്കേഷൻ നിങ്ങളുടെ എഫ്‌ഡികൾ പിൻവലിക്കുകയോ മാറ്റുകയോ പണം കൈമാറുകയോ ചെയ്യുന്നില്ല.",
    popupPrivacy4: "ഇത് മാർഗ്ഗനിർദ്ദേശം മാത്രമാണ് നൽകുന്നത്. <strong>അന്തിമ തീരുമാനം പൂർണ്ണമായും നിങ്ങളുടേതാണ്.</strong>",
    popupVerifyHeading: "പ്രധാനം: പ്രവർത്തിക്കുന്നതിന് മുമ്പ് ഉറപ്പുവരുത്തുക",
    popupVerifyP1: "നിലവിലുള്ള എഫ്‌ഡി പിൻവലിക്കുന്നതിനോ മറ്റൊരു ബാങ്കിലേക്ക് പണം മാറ്റുന്നതിനോ മുമ്പ്, <strong>ബാധകമായ പലിശ നിരക്കുകൾ, കാലാവധിക്ക് മുമ്പുള്ള പിൻവലിക്കൽ പിഴകൾ, മറ്റ് നിബന്ധനകൾ എന്നിവ ബന്ധപ്പെട്ട ബാങ്കുകളുമായി നേരിട്ട് ഉറപ്പുവരുത്തണം.</strong>",
    popupVerifyP2: "വിവരങ്ങൾ പരിശോധിച്ച് പൂർണ്ണമായും തൃപ്തരായ ശേഷം മാത്രം എഫ്‌ഡി മാറ്റുന്ന നടപടികളുമായി മുന്നോട്ട് പോവുക.",
    popupDisclaimerHeading: "നിരാകരണം (Disclaimer)",
    popupDisclaimerP1: "ഈ ആപ്ലിക്കേഷൻ താരതമ്യ ആവശ്യങ്ങൾക്കായി മാത്രമുള്ള വിവരങ്ങളും മാർഗ്ഗനിർദ്ദേശവുമാണ് നൽകുന്നത്. ഇതിലെ നിർദ്ദേശങ്ങളുടെ അടിസ്ഥാനത്തിൽ എടുക്കുന്ന തീരുമാനങ്ങളിൽ നിന്നുള്ള സാങ്കേതിക തകരാറുകൾ, കണക്കുകൂട്ടൽ പിഴവുകൾ, സാമ്പത്തിക നഷ്ടങ്ങൾ അല്ലെങ്കിൽ മറ്റ് നാശനഷ്ടങ്ങൾ എന്നിവയ്ക്ക് ഉത്തരവാദിത്തം ഏറ്റെടുക്കുന്നില്ല. എല്ലാ തീരുമാനങ്ങളും ഇടപാടുകളും പൂർണ്ണമായും നിങ്ങളുടെ ഉത്തരവാദിത്തമാണ്.",
    popupDisclaimerP2: "<strong>നിലവിലുള്ള എഫ്‌ഡി കണ്ണുമടച്ച് പിൻവലിക്കരുത്. ആദ്യം കണക്കാക്കുക, ബാങ്കുമായി ഉറപ്പുവരുത്തുക, താരതമ്യം ചെയ്യുക, എന്നിട്ട് തീരുമാനിക്കുക!</strong>",
    popupTagline: "<em>മനസ്സമാധാനത്തോടെ, നിങ്ങളുടെ പണം കൂടുതൽ കാര്യക്ഷമമായി പ്രവർത്തിപ്പിക്കുക.</em>",
    simpleHeading: "💡 ഈ ആപ്പ് എന്താണ് ചെയ്യുന്നത് (ലളിതമായ വാക്കുകളിൽ)",
    welcomeHeadline: "നിങ്ങളുടെ ഫിക്സഡ് ഡെപ്പോസിറ്റുകളിൽ നിന്ന് കൂടുതൽ പലിശ സുരക്ഷിതമായി നേടൂ.",
    simpleText: "മനഃസമാധാനത്തോടെ എഫ്‌ഡികളിൽ കൂടുതൽ പലിശ നേടൂ. ഞങ്ങളുടെ എക്സൽ ടെംപ്ലേറ്റ് അപ്‌ലോഡ് ചെയ്യുകയോ താഴെ എഫ്‌ഡി വിവരങ്ങൾ നൽകുകയോ ചെയ്യുക — ഏറ്റവും സുരക്ഷിതവും ഉയർന്ന പലിശയും നൽകുന്ന ഇന്ത്യൻ ബാങ്കുകൾ തിരഞ്ഞെടുത്ത് ₹5 ലക്ഷം സർക്കാർ ഇൻഷുറൻസ് പരിധിക്കുള്ളിൽ നിക്ഷേപം വിഭജിക്കുന്നു.",
    simplePoint1: "<strong>നിലവിലെ എഫ്‌ഡികളിൽ കൂടുതൽ നേടൂ:</strong> ഏറ്റവും ഉയർന്ന പലിശ നൽകുന്ന ബാങ്കുകൾ കണ്ടെത്താൻ ഈ പ്രോഗ്രാം വിശ്വസനീയ വെബ്സൈറ്റുകളിൽ നിന്ന് തത്സമയ നിരക്കുകൾ ശേഖരിച്ച് പ്രീമെച്വർ പിഴ കഴിഞ്ഞുള്ള കൃത്യമായ അധിക ലാഭം കാണിക്കുന്നു.",
    simplePoint2: "<strong>ആർബിഐ നിയന്ത്രിത ബാങ്കുകൾ മാത്രം:</strong> ശുപാർശ ചെയ്യുന്ന എല്ലാ ബാങ്കുകളും റിസർവ് ബാങ്ക് ഓഫ് ഇന്ത്യയുടെ (RBI) നിയന്ത്രണത്തിലാണ്.",
    simplePoint3: "<strong>നിങ്ങളുടെ പണം ഇൻഷുറൻസ് സുരക്ഷിതം:</strong> വലിയ എഫ്‌ഡികൾ ഒരു ബാങ്കിൽ ₹5 ലക്ഷത്തിന് താഴെ സൂക്ഷിക്കാൻ നിർദ്ദേശിക്കുന്നു; സാധ്യമല്ലെങ്കിൽ ₹5 ലക്ഷം ഇൻഷുറൻസ് പരിരക്ഷിതമായിരിക്കും.",
    legalEdu: "<strong>വിദ്യാഭ്യാസപരമായ മാർഗ്ഗനിർദ്ദേശം:</strong> ഇതിലെ വിവരങ്ങൾ മാർഗ്ഗനിർദ്ദേശത്തിന് മാത്രമാണ്. നിക്ഷേപം മാറ്റുന്നതിന് മുമ്പ് ബാങ്കുമായി നേരിട്ട് പലിശ നിരക്കുകൾ ഉറപ്പുവരുത്തുക.",
    legalPrivacy: "<strong>100% സ്വകാര്യം:</strong> ഒരിക്കലും നിങ്ങളുടെ യഥാർത്ഥ ബാങ്ക് അക്കൗണ്ട് നമ്പർ നൽകരുത്. എല്ലാ കണക്കുകൂട്ടലുകളും നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രമാണ് നടക്കുന്നത്.",
    chkAcceptLabel: "മുകളിലെ പരിശോധനാ നിബന്ധനയും നിരാകരണവും ഞാൻ വായിച്ച് അംഗീകരിക്കുകയും എന്റെ തീരുമാനങ്ങളുടെ പൂർണ്ണ ഉത്തരവാദിത്തം ഏറ്റെടുക്കുകയും ചെയ്യുന്നു.",
    footerLocalNote: "🔒 നിങ്ങളുടെ ബ്രൗസറിൽ 100% സുരക്ഷിതം",
    btnCheckToStart: "🔒 തുടങ്ങാൻ മുകളിലെ ബോക്സ് ടിക്ക് ചെയ്യുക",
    btnStartOptimizing: "✓ എന്റെ എഫ്‌ഡികൾ പരിശോധിച്ചു തുടങ്ങുക",
    sec1Title: "1. നിക്ഷേപക വിവരങ്ങളും അക്കൗണ്ട് രീതിയും",
    sec1Subtitle: "എഫ്‌ഡി വിഭാഗം, സിംഗിൾ അല്ലെങ്കിൽ ജോയിന്റ് അക്കൗണ്ട്, ബാങ്കുകളുടെ എണ്ണം എന്നിവ തിരഞ്ഞെടുക്കുക",
    lblCategory: "എഫ്‌ഡി വിഭാഗം",
    catSelectPlaceholder: "-- എഫ്‌ഡി വിഭാഗം തിരഞ്ഞെടുക്കുക --",
    gateCompleteSec1Title: "🔒 വിഭാഗം 2-ലേക്ക് പോകുന്നതിന് മുമ്പ് വിഭാഗം 1 ശരിയായി പൂർത്തിയാക്കുക:",
    errSelectCategory: "വിഭാഗം 1-ൽ ഒരു എഫ്‌ഡി വിഭാഗം തിരഞ്ഞെടുക്കുക.",
    errSelectAccountMode: "വിഭാഗം 1-ൽ സിംഗിൾ അല്ലെങ്കിൽ ജോയിന്റ് അക്കൗണ്ട് മോഡ് തിരഞ്ഞെടുക്കുക.",
    catSenior: "സീനിയർ സിറ്റിസൺ എഫ്‌ഡി (60+ വയസ്സ്)",
    catResident: "സാധാരണ നിക്ഷേപം (< 60 വയസ്സ്)",
    catNro: "എൻആർഒ (NRO FD)",
    catNri: "എൻആർഐ (NRE നികുതി രഹിതം)",
    lblDob: "ജനനത്തീയതി",
    lblInvestorName: "നിക്ഷേപകന്റെ പേര് (ഐച്ഛികം)",
    lblAccountMode: "അക്കൗണ്ട് രീതി",
    optSingleTitle: "👤 സിംഗിൾ അക്കൗണ്ട്",
    optSingleDesc: "ഒരു ബാങ്കിൽ ₹5 ലക്ഷം DICGC പരിധി",
    optJointTitle: "👥 ജോയിന്റ് അക്കൗണ്ട്",
    optJointDesc: "ഒരു ബാങ്കിൽ ₹10 ലക്ഷം വരെ സുരക്ഷ",
    lblRiskPreference: "സുരക്ഷയും വരുമാന മുൻഗണനയും",
    optRiskSafeTitle: "🛡️ 100% DICGC സുരക്ഷിതം",
    optRiskSafeDesc: "ഓരോ ബാങ്കിലും സജീവ ഉടമയ്ക്ക് കർശനമായ ₹5 ലക്ഷം പരിധി (ഇൻഷുറൻസ് ഇല്ലാത്ത നഷ്ടസാധ്യത ₹0)",
    optRiskPartialTitle: "📈 ഭാഗിക റിസ്ക് (ഉയർന്ന വരുമാനം)",
    optRiskPartialDesc: "ശക്തമായ SFB-കളിൽ ₹7.5 ലക്ഷം വരെയും സ്വകാര്യ ബാങ്കുകളിൽ ₹9 ലക്ഷം വരെയും പൊതുമേഖലാ ബാങ്കുകളിൽ പരിധിയില്ലാതെയും (കുറഞ്ഞ റേറ്റിംഗ് ബാങ്കുകൾ ₹5 ലക്ഷം പരിധിയിൽ)",
    sec3Subtitle: "പൂർണ്ണ DICGC ഇൻഷുറൻസ് സുരക്ഷയും ഉയർന്ന പലിശ വരുമാനവും തമ്മിൽ തിരഞ്ഞെടുക്കുക",
    lblJointCount: "എത്ര ജോയിന്റ് അക്കൗണ്ട് ഉടമകൾ?",
    thCurrentFdGroup: "നിലവിലെ എഫ്‌ഡി വിവരങ്ങൾ",
    thNewFdGroup: "പുതിയ എഫ്‌ഡി വിഭജനവും പേഔട്ടും",
    thPayoutFreq: "പലിശ പേഔട്ട് രീതി",
    bankSplitTitle: "🏦 എഫ്‌ഡി വിഭജനം – ബാങ്ക് തിരഞ്ഞെടുക്കൽ",
    bankSplitSub: "യോഗ്യമായ എല്ലാ ബാങ്കുകളെയും ഉൾപ്പെടുത്തണോ നിങ്ങൾ തിരഞ്ഞെടുക്കുന്ന ബാങ്കുകൾ മാത്രമാക്കണോ എന്ന് തീരുമാനിക്കുക.",
    bankSplitAllTitle: "🌐 എല്ലാ ബാങ്കുകളും",
    bankSplitSelectedTitle: "☑️ തിരഞ്ഞെടുത്ത ബാങ്കുകൾ",
    lblReportView: "റിപ്പോർട്ട് കാഴ്ച:",
    btnSimpleReport: "ലളിതമായ റിപ്പോർട്ട്",
    btnDetailedReport: "വിശദമായ റിപ്പോർട്ട്",
    riskSafeCompTitle: "🛡️ 100% DICGC സുരക്ഷിതം — സുരക്ഷയ്ക്ക് മുൻഗണന",
    riskSafeCompDesc: "നിങ്ങളുടെ മുഴുവൻ തുകയും ഓരോ ബാങ്കിലും <strong>₹5,00,000 DICGC ഇൻഷുറൻസ് പരിധിക്കുള്ളിൽ</strong> സുരക്ഷിതമായിരിക്കും. ഇൻഷുറൻസ് പരിധി തികഞ്ഞാൽ ബാങ്കുകൾ പരിമിതപ്പെടുന്നതിനാൽ എല്ലായ്പ്പോഴും ഏറ്റവും ഉയർന്ന നിരക്ക് ലഭിക്കണമെന്നില്ല.",
    riskPartialCompTitle: "📈 ഭാഗിക റിസ്ക് (ഉയർന്ന വരുമാനം) — വരുമാനത്തിന് മുൻഗണന",
    riskPartialCompDesc: "ഉയർന്ന വരുമാനത്തിനായി ശക്തമായ CRISIL AA-/+, പൊതുമേഖലാ ബാങ്കുകളിൽ കൂടുതൽ തുക നിക്ഷേപിക്കാൻ അനുവദിക്കുന്നു. <strong>₹5,00,000 DICGC പരിധിക്ക്</strong> മുകളിലുള്ള തുകയ്ക്ക് ഭാഗിക റിസ്ക് ഉണ്ട്; ദുർബല ബാങ്കുകൾ ₹5L-ൽ പരിമിതമാണ്.",
    bankSplitAllDesc: "എഫ്‌ഡി വിഭജനത്തിനായി യോഗ്യമായ എല്ലാ ആർബിഐ ബാങ്കുകളെയും പരിഗണിക്കുന്നു.",
    bankSplitSelectedDesc: "താഴെ നിങ്ങൾ തിരഞ്ഞെടുത്ത ബാങ്കുകളിൽ മാത്രമായി എഫ്‌ഡി വിഭജനം പരിമിതപ്പെടുത്തുന്നു.",
    lblSplitOption: "ബാങ്ക് വിഭജന രീതി",
    split1: "ഒരു ബാങ്കിൽ",
    split2: "രണ്ട് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split3: "മൂന്ന് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split4: "നാല് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split5: "അഞ്ച് ബാങ്കുകളിലായി വിഭജിക്കുക",
    splitAuto: "എത്ര ബാങ്കുകളിലും പരമാവധി നേട്ടം (ശുപാർശ ചെയ്യുന്നത്)",
    hintAutoJoint: "DICGC പരിധിക്കുള്ളിൽ മികച്ച RBI ബാങ്കുകൾ (സിംഗിൾ + ജോയിന്റ് വഴി ബാങ്കിന് ₹10 ലക്ഷം വരെ) ഉപയോഗിക്കുന്നു.",
    hintAutoSingle: "100% DICGC സുരക്ഷയ്ക്കായി മികച്ച RBI ബാങ്കുകൾ (സിംഗിൾ മോഡിൽ ബാങ്കിന് ₹5 ലക്ഷം വരെ) ഉപയോഗിക്കുന്നു.",
    hintFixedN: "മികച്ച {n} ബാങ്കുകളിലായി വിഭജിക്കുന്നു (DICGC പരിധി: ₹{cap} ലക്ഷം).",
    ageEligible: "🎂 പ്രായം: {age} വയസ്സ് | സീനിയർ സിറ്റിസൺ ആനുകൂല്യത്തിന് അർഹം",
    ageResident: "🎂 പ്രായം: {age} വയസ്സ് | സാധാരണ നിക്ഷേപകൻ (< 60 വയസ്സ്)",
    ageWarn: "⚠️ പ്രായം: {age} വയസ്സ് (< 60). സീനിയർ നിരക്കുകൾക്ക് 60 വയസ്സ് വേണം.",
    sec2Title: "2. നിങ്ങളുടെ ഫിക്സഡ് ഡെപ്പോസിറ്റുകൾ",
    sec2Subtitle: "എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക, ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യുക, അല്ലെങ്കിൽ താഴെ നേരിട്ട് ചേർക്കുക",
    optUploadTitle: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    optUploadDesc: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യുക",
    optManualTitle: "✍️ ആപ്പിൽ നേരിട്ട് ചേർക്കുക",
    optManualDesc: "സ്ക്രീനിൽ ഓരോ എഫ്‌ഡിയും നേരിട്ട് ചേർക്കുക",
    badgeReady: "✅ തയ്യാർ",
    btnUploadFileShort: "📂 ഫയൽ അപ്‌ലോഡ്",
    btnRemoveFile: "🗑️ നീക്കം ചെയ്യുക",
    dropzoneHint: "<strong>\"എക്സൽ ഫയൽ അപ്‌ലോഡ്\" ക്ലിക്ക് ചെയ്യുക അല്ലെങ്കിൽ ഫയൽ ഇവിടെ ഇടുക</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    privacyLine: "🔒 100% സുരക്ഷിതം — യഥാർത്ഥ അക്കൗണ്ട് നമ്പറുകൾ നൽകരുത്.",
    manualPrivacyHint: "🔒 അക്കൗണ്ട് നമ്പർ നൽകരുത് — ബാങ്ക്, തുക, പലിശ, തീയതികൾ മാത്രം നൽകുക.",
    btnAddRow: "➕ പുതിയ വരി ചേർക്കുക",
    btnClearRows: "🗑️ എല്ലാം മായ്ക്കുക",
    thBank: "ബാങ്കിന്റെ പേര്<span class=\"th-subhint\">(നിലവിൽ എഫ്‌ഡി ഉള്ള ബാങ്ക്)</span>",
    thAmount: "തുക (₹)<span class=\"th-subhint\">(നിങ്ങൾ കൈവശം വച്ചിരിക്കുന്ന എഫ്‌ഡി തുക)</span>",
    thInt: "പലിശ %<span class=\"th-subhint\">(എത്ര പലിശ ശതമാനത്തിൽ എഫ്‌ഡി ബുക്ക് ചെയ്തു)</span>",
    thStart: "എഫ്‌ഡി തുടങ്ങിയ തീയതി",
    thMat: "എഫ്‌ഡി കാലാവധി തീയതി",
    thHolder: "എഫ്‌ഡി ഉടമയുടെ പേര്",
    statFds: "ആകെ എഫ്‌ഡികൾ",
    statPrincipal: "ആകെ തുക",
    statMatured: "കാലാവധി കഴിഞ്ഞവ",
    btnRunOpt: "🚀 പരിശോധന നടത്തി ചെക്ക്‌ലിസ്റ്റ് തയ്യാറാക്കുക",
    resReadyTitle: "✅ ഒപ്റ്റിമൈസേഷൻ റിപ്പോർട്ട് തയ്യാർ",
    btnDownloadPdf: "📥 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് ഡൗൺലോഡ് (PDF)",
    btnViewPdf: "👁️ ചെക്ക്‌ലിസ്റ്റ് കാണുക (PDF)",
    btnPrint: "🖨️ പ്രിന്റ്",
    kpiGainTitle: "അധിക ലാഭം",
    kpiGainDesc: "പിഴ കുറച്ചതിന് ശേഷം",
    kpiCapTitle: "മാറ്റുന്ന തുക",
    kpiCapDesc: "മികച്ച ആർബിഐ ബാങ്കുകളിലേക്ക്",
    kpiActTitle: "നടപടി വേണ്ടവ",
    kpiDicgcTitle: "DICGC സുരക്ഷ",
    kpiFdsSuffix: "{count} എഫ്‌ഡികൾ",
    kpiMaturedSwitches: "{matured} കാലാവധി കഴിഞ്ഞത് • {switches} മാറ്റങ്ങൾ",
    kpiDicgcSafe: "₹5 ലക്ഷം ബാങ്ക് പരിധിക്കുള്ളിൽ",
    kpiDicgcOver: "₹5 ലക്ഷം പരിധിക്ക് മുകളിൽ {amt}",
    kpiAlert: "മുന്നറിയിപ്പ്",
    previewTitle: "📄 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് പ്രിവ്യൂ",
    previewSubtitle: "'FD checklist.pdf' ആയി സേവ് ചെയ്യാനോ ഇമെയിൽ ചെയ്യാനോ പ്രിന്റ് ചെയ്യാനോ തയ്യാർ",
    bottomActionsTitle: "ഈ റിപ്പോർട്ട് എന്ത് ചെയ്യാൻ ആഗ്രഹിക്കുന്നു?",
    bottomActionsSub: "PDF സേവ് ചെയ്യുക, ഇമെയിൽ അയയ്ക്കുക, അല്ലെങ്കിൽ പ്രിന്റ് ചെയ്യുക",
    btnSaveReport: "💾 സേവ് (Save)",
    btnShareReport: "📤 ഷെയർ (Share)",
    btnPrintReport: "🖨️ പ്രിന്റ് (Print)",
    btnRulesToggle: "⚙️ കണക്കുകൂട്ടൽ നിയമങ്ങൾ കാണുക",
    btnCopyRules: "📋 കോപ്പി ചെയ്യുക",
    btnDlRules: "💾 ഡൗൺലോഡ് (.md)",
    choiceModalTitle: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ്",
    choiceModalSub: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യണോ അതോ പുതിയ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യണോ എന്ന് തിരഞ്ഞെടുക്കുക",
    choiceOpt1Title: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    choiceOpt1Desc: "നിങ്ങളുടെ കമ്പ്യൂട്ടറിലോ ഫോണിലോ ഉള്ള Excel അല്ലെങ്കിൽ CSV ഫയൽ തിരഞ്ഞെടുക്കുക",
    choiceOpt2Title: "ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്ത് പൂരിപ്പിച്ച ശേഷം അപ്‌ലോഡ് ചെയ്യുക",
    choiceOpt2Desc: "ഒഴിഞ്ഞ എക്സൽ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്ത് വിവരങ്ങൾ ചേർത്ത് സേവ് ചെയ്ത ശേഷം അപ്‌ലോഡ് ചെയ്യുക",
    tplDoneTitle: "✅ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്തു (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ഡൗൺലോഡ് ചെയ്ത ഫയൽ തുറന്ന് എഫ്‌ഡി വിവരങ്ങൾ ചേർത്ത് സേവ് ചെയ്ത ശേഷം താഴെ അപ്‌ലോഡ് ചെയ്യുക.",
    btnUploadFilled: "📂 പൂരിപ്പിച്ച എക്സൽ അപ്‌ലോഡ് ചെയ്യുക",
    btnFillLater: "പിന്നീട് ചെയ്യാം",
    pdfModalTitle: "📑 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് — PDF പ്രിവ്യൂ",
    readyBanner: "തയ്യാറാണ്! ചെക്ക്‌ലിസ്റ്റ് നിർമ്മിക്കാൻ താഴെ ക്ലിക്ക് ചെയ്യുക.",
    completeBefore: "തുടരുന്നതിന് മുമ്പ് പൂർത്തിയാക്കുക:",
    repTitle: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം — {category} കർമ്മ ചെക്ക്‌ലിസ്റ്റ്",
    repSubtitle: "ഏതൊക്കെ എഫ്‌ഡികൾ മാറ്റണം, എവിടേക്ക് മാറ്റണം (ആർബിഐ ബാങ്കുകളും DICGC സുരക്ഷയും)",
    repBannerSummary: "{date} പ്രകാരം | {sec1Count} കാലാവധി കഴിഞ്ഞ എഫ്‌ഡി ({sec1Amt}) + {sec2Count} മാറ്റി നിക്ഷേപിക്കാവുന്നവ ({sec2Amt}, +{gain} ഏകദേശ അധിക ലാഭം) + {sec3Count} പരിശോധിക്കേണ്ടത്",
    repSec1Title: "1. ഉടൻ പുനർനിക്ഷേപിക്കുക — {count} കാലാവധി കഴിഞ്ഞ എഫ്‌ഡി",
    repSec2PartTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക — {total} ഉറപ്പായ എഫ്‌ഡികൾ (ഭാഗം {part}: പ്രധാന മാറ്റങ്ങൾ)",
    repSec2ContTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക (ഭാഗം {part}: ബാക്കി {count} മാറ്റങ്ങൾ)",
    repSec2SingleTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക — {total} ഉറപ്പായ എഫ്‌ഡികൾ",
    repSec3Title: "3. മാറ്റുന്നതിന് മുമ്പ് പരിശോധിക്കുക — {count} പ്രത്യേക നിക്ഷേപം (SCSS സാധ്യത)",
    repTotalPrincipal: "ആകെ തുക: {amt}",
    repPrincipalEstGain: "തുക: {amt} | ഏകദേശ ലാഭം: +{gain}",
    thRepFdNo: "എഫ്‌ഡി നം.",
    thRepBank: "നിലവിലെ ബാങ്ക്",
    thRepAmt: "തുക",
    thRepStart: "തുടങ്ങിയ തീയതി",
    thRepMat: "കാലാവധി",
    thRepActionMove: "പുതിയ ബാങ്ക് (DICGC സുരക്ഷിതം)",
    thRepActionRec: "നിർദ്ദേശിച്ച നടപടി",
    thRepBenefit: "പുതിയ പലിശ & നേട്ടം",
    thRepRateBenefit: "നിരക്ക് & നേട്ടം",
    lblRow: "വരി {row}",
    lblCurrent: "നിലവിൽ: {rate}%",
    lblPen: "പിഴ: {pen}%",
    lblTenure: "കാലയളവ്: {tenure}",
    lblGain: "നേട്ടം: {gain}",
    lblGross: "(+{gross} മൊത്തം)",
    lblJustification: "വിശദീകരണം:",
    lblSave45k: "₹45,000 ലാഭിക്കാം",
    lblKeepIfScss: "(SCSS ആണെങ്കിൽ തുടരുക)",
    jointSuffix: " (ജോയിന്റ്)",
    repNotesTitle: "പ്രധാന കുറിപ്പുകളും നിബന്ധനകളും",
    note1Label: "1. എഫ്‌ഡി നമ്പറുകൾ:",
    note1Desc: "ഓരോ എഫ്‌ഡി നമ്പറും എക്സൽ വരി നമ്പറും നിങ്ങളുടെ ഫയലുമായി നേരിട്ട് ബന്ധിപ്പിച്ചിരിക്കുന്നു.",
    note2Label: "2. കാലാവധി തീയതി (*):",
    note2Desc: "* അടയാളപ്പെടുത്തിയവയിലെ 1930/1931 വർഷ പിശകുകൾ 2030/2031 ആയി ശരിയാക്കിയിട്ടുണ്ട്.",
    note3Label: "3. നിലനിർത്തിയവ ({count}):",
    note3Desc: "കാലാവധി വരെ തുടരേണ്ടവ — പിഴ നഷ്ടം വരുന്നതോ ₹1,500-ൽ താഴെ ലാഭമുള്ളതോ ലോക്കർ/ബോണ്ട് നിക്ഷേപങ്ങളോ മാറ്റാതെ നിലനിർത്തി.",
    note4Label: "4. DICGC ₹5 ലക്ഷം പരിധി:",
    note4Desc: "മികച്ച 44 ആർബിഐ ബാങ്കുകളിലും ഓരോ അക്കൗണ്ട് ഉടമസ്ഥതയ്ക്കും പരമാവധി ₹5,00,000 പരിധി പാലിച്ചിട്ടുണ്ട്.",
    repFooterSource: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം — {category} ചെക്ക്‌ലിസ്റ്റ് | ഉറവിടം: ആർബിഐ ടോപ്പ്-44 ബാങ്ക് പട്ടിക",
    repPageOf: "പേജ് {current} / {total}",
    justMatured: "{matDate}-ന് കാലാവധി കഴിഞ്ഞു ({days} ദിവസം പിന്നിട്ടു), പിഴ 0% ആണ് (നിലവിൽ ~3.0% സേവിംഗ്സ് പലിശ മാത്രം). {amt} മികച്ച ആർബിഐ ബാങ്കുകളിലേക്ക് മാറ്റിയാൽ +{gain} അധിക ലാഭവും {safety} ലഭിക്കും.",
    justSafetyFull: "₹5 ലക്ഷം പരിധിക്കുള്ളിൽ 100% DICGC സുരക്ഷയും",
    justSafetySplit: "തിരഞ്ഞെടുത്ത ബാങ്ക് വിഭജന പ്രകാരമുള്ള ക്രമീകരണവും",
    justSwitch: "{elapsed} ദിവസം പിന്നിട്ടു; {remDays} ദിവസം ({remYrs} വർഷം) ബാക്കിയുണ്ട്. {pen}% പിഴയായ {penCost} കുറച്ചാലും +{spread}% അധിക പലിശയിലൂടെ +{gain} അറ്റ ലാഭം ലഭിക്കും.{splitNote}",
    justSplitAddon: " {count} ഭാഗങ്ങളായി വിഭജിച്ചു: {details}.",
    justScssAction: "മാറ്റുന്നതിന് മുമ്പ് SCSS ആണോ എന്ന് പരിശോധിക്കുക. SCSS ആണെങ്കിൽ പിൻവലിക്കരുത് (1.5% പിഴ = ₹45,000 നഷ്ടം).",
    justScssBody: "₹30,00,000 തുകയും 5 വർഷ കാലാവധിയും (2025-10-08 മുതൽ 2030-10-08 വരെ) 8.20% പലിശയും SCSS സ്കീമുമായി പൊരുത്തപ്പെടുന്നു.",
    emailAccountLine: "അക്കൗണ്ട് രീതി: {mode} | {split}",
    emailNetGain: "അധിക അറ്റ ലാഭം: +{gain}",
    emailTotalCap: "ആകെ മാറ്റുന്ന തുക: {amt}",
    emailRetained: "നിലനിർത്തിയ എഫ്‌ഡികൾ: {count}",
    emailGeneratedBy: "BB Innovators തയ്യാറാക്കിയത് — എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം"
  },
  ta: {
    appTitle: "FD மேம்படுத்தல் திட்டம்",
    appSubtitle: "சிறந்த 44 RBI வங்கிகளில் சிறந்த நிலையான வைப்புத்தொகை திட்டமிடல்",
    modalSubtitle: "எளிய மற்றும் பாதுகாப்பான FD திட்டமிடல்",
    lblSelectLang: "🌐 மொழி (Language)",
    btnDisclaimer: "⚖️ பொறுப்புத் துறப்பு",
    btnViewBankRates: "📊 சமீபத்திய வங்கி விகிதங்கள்",
    bankRatesTitle: "📊 சமீபத்திய வங்கி FD வட்டி விகிதங்கள் & புதுப்பிப்புகள்",
    lblSort: "வரிசை:",
    btnReset: "🔒 மீட்டமை",
    modalWhatAppDoesHeading: "இந்த செயலி உங்களுக்கு என்ன செய்கிறது",
    modalExactPoint1: "<strong>தற்போதைய FD-களில் அதிகம் சம்பாதியுங்கள்:</strong> அதிக வட்டி வழங்கும் வங்கிகளைக் கண்டறிய இந்த நிரல் நம்பகமான இணையதளங்களில் இருந்து நேரடி விகிதங்களைப் பெறுகிறது, மேலும் முன்கூட்டியே முடிப்பதற்கான அபராதத்திற்குப் பிறகும் மாறுவதால் கிடைக்கும் உங்களின் துல்லியமான கூடுதல் வருவாய் விவரங்களைக் காட்டுகிறது.",
    modalExactPoint2: "<strong>RBI ஒழுங்குபடுத்திய வங்கிகள் மட்டுமே:</strong> பரிந்துரைக்கப்படும் ஒவ்வொரு வங்கியும் இந்திய ரிசர்வ் வங்கியால் (RBI) நிர்வகிக்கப்படுகிறது.",
    modalExactPoint3: "<strong>உங்கள் பணத்தைக் காப்பீட்டில் பாதுகாக்கிறது:</strong> பெரிய FD-களை ஒரு வங்கிக்கு ₹5 லட்சத்திற்குக் கீழே வைத்திருக்க அறிவுறுத்துகிறது; அது முடியாவிட்டால், DICGC விதிமுறைகளின்படி ₹5 லட்சம் காப்பீடு செய்யப்பட்டதாக இருக்கும்.",
    popupMainHeading: "உங்கள் தற்போதைய இந்திய வங்கி நிலையான வைப்புத்தொகையில் அதிகம் சம்பாதியுங்கள்!",
    popupLeadQuestion: "<strong>உங்கள் தற்போதைய FD-கள் சிறந்த வட்டியைத் தருகின்றனவா? கண்டறியுங்கள்!</strong>",
    popupUploadIntro: "பதிவிறக்கம் செய்யக்கூடிய எக்செல் டெம்ப்ளேட்டைப் பயன்படுத்தி அல்லது நேரடியாக உங்கள் FD விவரங்களை (FD கணக்கு எண்கள் இல்லாமல்) உள்ளிடவும். <strong>உங்கள் பாதுகாப்பிற்காக, FD கணக்கு எண்கள் தேவையில்லை.</strong>",
    popupOptimizerLead: "எங்கள் ஸ்மார்ட் FD ஆப்டிமைசர் உங்களுக்கு உதவுகிறது:",
    popupBullet1: "<strong>சிறந்த வட்டி விகிதங்களைக் கண்டறியுங்கள்:</strong> அதிக வட்டி விகிதங்களை வழங்கும் RBI கட்டுப்பாட்டு இந்திய வங்கிகளை அடையாளம் காட்டுகிறது.",
    popupBullet2: "<strong>FD-யை முறிக்கும் முன் சரிபார்க்கவும்:</strong> முன்கூட்டியே மூடும் அபராதங்களுக்குப் பிறகும் உங்கள் FD-யை மற்றொரு வங்கிக்கு மாற்றுவது லாபகரமானதா என்பதைக் கணக்கிடுகிறது.",
    popupBullet3: "<strong>துல்லியமான லாபம் அல்லது நஷ்டத்தை அறியுங்கள்:</strong> அபராதங்களைக் கழித்த பிறகு எவ்வளவு கூடுதல் வட்டி கிடைக்கும் அல்லது குறையும் என்பதைக் காட்டுகிறது.",
    popupBullet4: "<strong>தொடரலாமா மாற்றலாமா வழிகாட்டுதல்:</strong> தற்போதைய FD-யைத் தொடர்வதா அல்லது வேறு வங்கிக்கு மாற்றுவதா என்பதை முடிவு செய்ய உதவுகிறது.",
    popupBullet5: "<strong>பாதுகாப்பைக் கருத்தில் கொள்ளுங்கள்:</strong> ₹5 லட்சம் DICGC வைப்பு காப்பீட்டு வரம்புகளையும் வங்கி பாதுகாப்பு காரணிகளையும் கணக்கில் எடுத்துக்கொள்கிறது.",
    popupPrivacyHeading: "உங்கள் தனியுரிமை. உங்கள் பணம். உங்கள் முடிவு.",
    popupPrivacy1: "FD கணக்கு எண்கள், வங்கி கடவுச்சொற்கள் அல்லது உள்நுழைவு விவரங்கள் தேவையில்லை.",
    popupPrivacy2: "உங்கள் விவரங்கள் பகுப்பாய்வு மற்றும் பரிந்துரைகளுக்கு மட்டுமே பயன்படுத்தப்படுகின்றன.",
    popupPrivacy3: "இந்த செயலி உங்கள் FD-களை உடைக்கவோ மாற்றவோ உங்கள் பணத்தை நகர்த்தவோ செய்யாது.",
    popupPrivacy4: "இது வழிகாட்டுதலை மட்டுமே வழங்குகிறது. <strong>இறுதி முடிவு முற்றிலும் உங்களுடையது.</strong>",
    popupVerifyHeading: "முக்கியம்: செயல்படும் முன் சரிபார்க்கவும்",
    popupVerifyP1: "உங்கள் தற்போதைய FD-யை உடைப்பதற்கு அல்லது வேறு வங்கிக்கு பணத்தை மாற்றுவதற்கு முன், <strong>சம்பந்தப்பட்ட வங்கிகளிடம் நேரடியாக வட்டி விகிதங்கள், முன்கூட்டியே மூடும் அபராதங்கள் மற்றும் பிற விதிமுறைகளை சுயாதீனமாக உறுதிப்படுத்த வேண்டும்.</strong>",
    popupVerifyP2: "விவரங்களைச் சரிபார்த்து முழுமையாக திருப்தியடைந்த பின்னரே FD மாற்றத்தைத் தொடருங்கள்.",
    popupDisclaimerHeading: "பொறுப்புத் துறப்பு",
    popupDisclaimerP1: "இந்த செயலி ஒப்பீட்டு நோக்கத்திற்காக மட்டுமே தகவல்களையும் வழிகாட்டுதலையும் வழங்குகிறது. இது வருமானத்திற்கு உத்தரவாதம் அளிக்காது மற்றும் இதன் பரிந்துரைகளின் அடிப்படையில் எடுக்கப்படும் முடிவுகளால் ஏற்படும் தொழில்நுட்ப கோளாறுகள், கணக்கீட்டு பிழைகள், நிதி இழப்புகள் அல்லது பிற சேதங்களுக்கு பொறுப்பேற்காது. அனைத்து முடிவுகளும் பரிவர்த்தனைகளும் முற்றிலும் உங்கள் பொறுப்பாகும்.",
    popupDisclaimerP2: "<strong>உங்கள் தற்போதைய FD-யை கண்மூடித்தனமாக உடைக்காதீர்கள். முதலில் கணக்கிடுங்கள், வங்கியில் சரிபாருங்கள், ஒப்பிட்டுப் பிறகு முடிவு செய்யுங்கள்!</strong>",
    popupTagline: "<em>மன அமைதியுடன், உங்கள் பணத்தை மேலும் கடினமாக உழைக்கச் செய்யுங்கள்.</em>",
    simpleHeading: "💡 இந்த செயலி என்ன செய்கிறது (எளிய வார்த்தைகளில்)",
    welcomeHeadline: "உங்கள் நிலையான வைப்புத்தொகையில் பாதுகாப்பாக அதிக வட்டி பெறுங்கள்.",
    simpleText: "எங்கள் எக்செல் டெம்ப்ளேட்டை பதிவேற்றவும் அல்லது உங்கள் FD விவரங்களை உள்ளிடவும் — இந்த செயலி அதிக வட்டி தரும் பாதுகாப்பான இந்திய வங்கிகளைத் தேர்ந்தெடுத்து ₹5 லட்சம் DICGC காப்பீட்டு வரம்பிற்குள் பணத்தைப் பிரிக்கிறது.",
    simplePoint1: "<strong>தற்போதைய FD-களில் அதிகம் சம்பாதியுங்கள்:</strong> அதிக வட்டி தரும் வங்கிகளைக் கண்டறிய நம்பகமான இணையதளங்களில் இருந்து நேரடி விகிதங்களைப் பெற்று, முன்கூட்டியே மூடும் அபராதத்திற்குப் பிறகும் கிடைக்கும் துல்லியமான கூடுதல் வருமானத்தைக் காட்டுகிறது.",
    simplePoint2: "<strong>RBI ஒழுங்குபடுத்தப்பட்ட வங்கிகள் மட்டுமே:</strong> பரிந்துரைக்கப்படும் ஒவ்வொரு வங்கியும் இந்திய ரிசர்வ் வங்கியால் (RBI) நிர்வகிக்கப்படுகிறது.",
    simplePoint3: "<strong>பணத்திற்குக் காப்பீட்டுப் பாதுகாப்பு:</strong> பெரிய FD-களை வங்கிக்கு ₹5 லட்சத்திற்குள் வைத்திருக்க அறிவுறுத்துகிறது; முடியாவிட்டால் ₹5 லட்சம் காப்பீடு செய்யப்படுகிறது.",
    legalEdu: "<strong>கல்வி வழிகாட்டுதல்:</strong> முடிவுகள் வழிகாட்டுதலுக்கு மட்டுமே. எந்த FD-யையும் மாற்றும் முன் வங்கியுடன் வட்டி விகிதங்களைச் சரிபார்க்கவும்.",
    legalPrivacy: "<strong>100% தனிப்பட்டது:</strong> உங்கள் உண்மையான வங்கி கணக்கு எண்களை உள்ளிட வேண்டாம்.",
    chkAcceptLabel: "மேலே உள்ள சரிபார்ப்பு தேவை மற்றும் பொறுப்புத் துறப்பைப் படித்து ஏற்றுக்கொள்கிறேன், எனது முடிவுகளுக்கு முழுப் பொறுப்பேற்கிறேன்.",
    footerLocalNote: "🔒 உங்கள் உலாவியில் 100% பாதுகாப்பானது",
    btnCheckToStart: "🔒 தொடங்க மேலே உள்ள பெட்டியைத் தேர்ந்தெடுக்கவும்",
    btnStartOptimizing: "✓ தொடங்கவும்",
    sec1Title: "1. முதலீட்டாளர் விவரங்கள் & கணக்கு முறை",
    sec1Subtitle: "FD வகை, சிங்கிள் அல்லது ஜாயிண்ட் கணக்கு மற்றும் வங்கிகளின் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்",
    lblCategory: "FD வகை",
    catSelectPlaceholder: "-- FD வகையைத் தேர்ந்தெடுக்கவும் --",
    gateCompleteSec1Title: "🔒 பிரிவு 2-க்குச் செல்வதற்கு முன் பிரிவு 1-ஐச் சரியாக முடிக்கவும்:",
    errSelectCategory: "பிரிவு 1-இல் ஒரு FD வகையைத் தேர்ந்தெடுக்கவும்.",
    errSelectAccountMode: "பிரிவு 1-இல் தனிநபர் அல்லது கூட்டு கணக்கு முறையைத் தேர்ந்தெடுக்கவும்.",
    catSenior: "மூத்த குடிமக்கள் FD (60+ வயது)",
    catResident: "பொது குடிமக்கள் FD (< 60 வயது)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE வரி விலக்கு)",
    lblDob: "பிறந்த தேதி",
    lblInvestorName: "முதலீட்டாளர் பெயர் (விருப்பம்)",
    lblAccountMode: "கணக்கு முறை",
    optSingleTitle: "👤 சிங்கிள் கணக்கு",
    optSingleDesc: "வங்கிக்கு ₹5 லட்சம் DICGC வரம்பு",
    optJointTitle: "👥 ஜாயிண்ட் கணக்கு",
    optJointDesc: "வங்கிக்கு ₹10 லட்சம் வரை காப்பீடு",
    lblRiskPreference: "பாதுகாப்பு மற்றும் வருமான விருப்பம்",
    optRiskSafeTitle: "🛡️ 100% DICGC பாதுகாப்பு",
    optRiskSafeDesc: "ஒரு வங்கியில் ஒவ்வொரு கணக்குதாரருக்கும் ₹5 லட்சம் கறாரான வரம்பு (₹0 காப்பீடற்ற ஆபத்து)",
    optRiskPartialTitle: "📈 பகுதி ஆபத்து (அதிக வருமானம்)",
    optRiskPartialDesc: "வலுவான SFB-களில் ₹7.5L, தனியார் வங்கிகளில் ₹9L, பொதுத்துறை வங்கிகளில் வரம்பற்றது (குறைந்த தர வங்கிகள் ₹5L வரம்பில்)",
    sec3Subtitle: "முழு DICGC காப்பீட்டுப் பாதுகாப்பு அல்லது அதிக வட்டி வருமானம் இரண்டில் ஒன்றைத் தேர்ந்தெடுக்கவும்",
    lblJointCount: "எத்தனை கூட்டுக் கணக்குதாரர்கள்?",
    thCurrentFdGroup: "தற்போதைய FD விவரங்கள்",
    thNewFdGroup: "புதிய FD பிரிப்பு & வட்டி முறை",
    thPayoutFreq: "வட்டி வழங்கும் இடைவெளி",
    bankSplitTitle: "🏦 FD பிரிப்பு – வங்கித் தேர்வு",
    bankSplitSub: "தகுதியான அனைத்து வங்கிகளையும் சேர்க்கவா அல்லது நீங்கள் தேர்வு செய்யும் வங்கிகளை மட்டும் பயன்படுத்தவா எனத் தேர்ந்தெடுக்கவும்.",
    bankSplitAllTitle: "🌐 அனைத்து வங்கிகள்",
    bankSplitSelectedTitle: "☑️ தேர்ந்தெடுத்த வங்கிகள்",
    lblReportView: "அறிக்கை பார்வை:",
    btnSimpleReport: "எளிய அறிக்கை",
    btnDetailedReport: "விரிவான அறிக்கை",
    riskSafeCompTitle: "🛡️ 100% DICGC பாதுகாப்பு — பாதுகாப்பே முதன்மை",
    riskSafeCompDesc: "உங்கள் முழு தகுதித் தொகையும் ஒவ்வொரு வங்கியிலும் <strong>₹5,00,000 DICGC காப்பீட்டு வரம்பிற்குள்</strong> பாதுகாப்பாக இருக்கும். காப்பீட்டு வரம்பு நிரம்பியதும் வங்கிகள் கட்டுப்படுத்தப்படுவதால் அதிகபட்ச வட்டி விகிதம் எப்போதும் கிடைக்காமல் போகலாம்.",
    riskPartialCompTitle: "📈 பகுதி ஆபத்து (அதிக வருமானம்) — வருமானமே முதன்மை",
    riskPartialCompDesc: "அதிக வருமானத்திற்காக வலுவான CRISIL AA-/+ மற்றும் பொதுத்துறை வங்கிகளில் பெரிய வைப்புகளை அனுமதிக்கிறது. <strong>₹5,00,000 DICGC வரம்பிற்கு</strong> மேல் பகுதி ஆபத்து உண்டு; பலவீன வங்கிகள் ₹5L-க்குள் இருக்கும்.",
    bankSplitAllDesc: "FD பிரிப்பிற்கு தகுதியான அனைத்து RBI வங்கிகளையும் பரிசீலிக்கும்.",
    bankSplitSelectedDesc: "கீழே நீங்கள் தேர்ந்தெடுக்கும் வங்கிகளுக்கு மட்டுமே FD பிரிப்பை கட்டுப்படுத்தும்.",
    lblSplitOption: "வங்கி பிரிப்பு விருப்பம்",
    split1: "ஒரு வங்கியில் பிரி",
    split2: "இரண்டு வங்கிகளில் பிரி",
    split3: "மூன்று வங்கிகளில் பிரி",
    split4: "நான்கு வங்கிகளில் பிரி",
    split5: "ஐந்து வங்கிகளில் பிரி",
    splitAuto: "எந்த எண்ணிக்கையிலான வங்கிகளிலும் அதிகபட்ச பலன் (பரிந்துரைக்கப்படுகிறது)",
    hintAutoJoint: "DICGC வரம்பிற்குள் சிறந்த RBI வங்கிகளைப் பயன்படுத்துகிறது (வங்கிக்கு ₹10L வரை).",
    hintAutoSingle: "100% DICGC பாதுகாப்பிற்காக சிறந்த RBI வங்கிகளைப் பயன்படுத்துகிறது (₹5L வரை).",
    hintFixedN: "சிறந்த {n} வங்கிகளில் பிரிக்கிறது (DICGC வரம்பு: ₹{cap} லட்சம்).",
    ageEligible: "🎂 வயது: {age} | மூத்த குடிமக்கள் தகுதி உண்டு",
    ageResident: "🎂 வயது: {age} | பொது முதலீட்டாளர் (< 60)",
    ageWarn: "⚠️ வயது: {age} (< 60). மூத்த குடிமக்கள் விகிதத்திற்கு ≥ 60 தேவை.",
    sec2Title: "2. உங்கள் நிலையான வைப்புத்தொகைகள்",
    sec2Subtitle: "எக்செல் கோப்பை பதிவேற்றவும், டெம்ப்ளேட் பதிவிறக்கவும் அல்லது நேரடியாக உள்ளிடவும்",
    optUploadTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    optUploadDesc: "உள்ள கோப்பை பதிவேற்றவும் அல்லது டெம்ப்ளேட் பதிவிறக்கவும்",
    optManualTitle: "✍️ நேரடியாக உள்ளிடவும்",
    optManualDesc: "திரையில் FD விவரங்களை வரிசையாக சேர்க்கவும்",
    badgeReady: "✅ தயார்",
    btnUploadFileShort: "📂 கோப்பை பதிவேற்று",
    btnRemoveFile: "🗑️ நீக்கு",
    dropzoneHint: "<strong>\"எக்செல் கோப்பை பதிவேற்றுக\" கிளிக் செய்யவும்</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    privacyLine: "🔒 100% தனிப்பட்டது — உண்மையான கணக்கு எண்களை உள்ளிட வேண்டாம்.",
    manualPrivacyHint: "🔒 கணக்கு எண்களைத் தவிர்த்து வங்கி, தொகை, வட்டி மற்றும் தேதிகளை உள்ளிடவும்.",
    btnAddRow: "➕ புதிய வரிசை",
    btnClearRows: "🗑️ அனைத்தையும் அழி",
    thBank: "வங்கி பெயர்<span class=\"th-subhint\">(தற்போது FD உள்ள வங்கி)</span>",
    thAmount: "தொகை (₹)<span class=\"th-subhint\">(நீங்கள் வைத்திருக்கும் FD தொகை)</span>",
    thInt: "வட்டி %<span class=\"th-subhint\">(எந்த வட்டி சதவீதத்தில் FD பதிவு செய்தீர்கள்)</span>",
    thStart: "FD தொடக்க தேதி",
    thMat: "FD முதிர்வு தேதி",
    thHolder: "FD கணக்குதாரர் பெயர்",
    statFds: "உள்ளிட்ட FDகள்",
    statPrincipal: "மொத்த அசல்",
    statMatured: "முதிர்ந்தவை",
    btnRunOpt: "🚀 கணக்கிட்டு FD பட்டியலை உருவாக்கு",
    resReadyTitle: "✅ முடிவுகள் தயார்",
    btnDownloadPdf: "📥 PDF பதிவிறக்கவும்",
    btnViewPdf: "👁️ PDF பார்க்கவும்",
    btnPrint: "🖨️ அச்சிடு",
    kpiGainTitle: "நிகர கூடுதல் லாபம்",
    kpiGainDesc: "அபராதம் கழித்த பின்",
    kpiCapTitle: "மாற்றப்படும் மூலதனம்",
    kpiCapDesc: "சிறந்த RBI வங்கிகளுக்கு",
    kpiActTitle: "செயல்பட வேண்டிய FDகள்",
    kpiDicgcTitle: "DICGC பாதுகாப்பு",
    kpiFdsSuffix: "{count} FDகள்",
    kpiMaturedSwitches: "{matured} முதிர்ந்தவை • {switches} மாற்றங்கள்",
    kpiDicgcSafe: "₹5L வங்கி வரம்பிற்குள்",
    kpiDicgcOver: "₹5L வரம்பிற்கு மேல் {amt}",
    kpiAlert: "எச்சரிக்கை",
    previewTitle: "📄 FD சரிபார்ப்பு பட்டியல் முன்னோட்டம்",
    previewSubtitle: "'FD checklist.pdf' ஆக சேமிக்க, மின்னஞ்சல் அனுப்ப அல்லது அச்சிட தயார்",
    bottomActionsTitle: "இந்த அறிக்கையை என்ன செய்ய விரும்புகிறீர்கள்?",
    bottomActionsSub: "PDF சேமிக்கவும், மின்னஞ்சல் அனுப்பவும் அல்லது அச்சிடவும்",
    btnSaveReport: "💾 சேமி (Save)",
    btnShareReport: "📤 பகிர் (Share)",
    btnPrintReport: "🖨️ அச்சிடு (Print)",
    btnRulesToggle: "⚙️ கணக்கீட்டு விதிகள் & RBI அளவுகோல்கள்",
    btnCopyRules: "📋 விதிகளை நகலெடு",
    btnDlRules: "💾 பதிவிறக்கு (.md)",
    choiceModalTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    choiceModalSub: "தற்போதுள்ள கோப்பை பதிவேற்றவா அல்லது டெம்ப்ளேட்டை பதிவிறக்கவா என்பதைத் தேர்ந்தெடுக்கவும்",
    choiceOpt1Title: "தற்போதுள்ள கோப்பை பதிவேற்றவும்",
    choiceOpt1Desc: "உங்கள் சாதனத்தில் உள்ள Excel அல்லது CSV கோப்பைத் தேர்ந்தெடுக்கவும்",
    choiceOpt2Title: "டெம்ப்ளேட்டை பதிவிறக்கி, நிரப்பி பதிவேற்றவும்",
    choiceOpt2Desc: "காலியான எக்செல் டெம்ப்ளேட்டை பதிவிறக்கி, விவரங்களை நிரப்பி பதிவேற்றவும்",
    tplDoneTitle: "✅ டெம்ப்ளேட் பதிவிறக்கப்பட்டது (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "பதிவிறக்கிய கோப்பை திறந்து FD விவரங்களை நிரப்பி சேமித்து கீழே பதிவேற்றவும்.",
    btnUploadFilled: "📂 நிரப்பப்பட்ட எக்செல் பதிவேற்றவும்",
    btnFillLater: "பின்னர் நிரப்பவும்",
    pdfModalTitle: "📑 FD சரிபார்ப்பு பட்டியல் — PDF முன்னோட்டம்",
    readyBanner: "தயார்! பட்டியலை உருவாக்க கீழே கிளிக் செய்யவும்.",
    completeBefore: "தொடர்வதற்கு முன் பூர்த்தி செய்யவும்:",
    repTitle: "FD மேம்படுத்தல் திட்டம் — {category} செயல் பட்டியல்",
    repSubtitle: "எந்த FD-களை எங்கு மாற்றுவது (RBI வங்கிகள் & DICGC பாதுகாப்பு)",
    repBannerSummary: "{date} நிலவரப்படி | {sec1Count} முதிர்ந்த FD ({sec1Amt}) + {sec2Count} மாற்ற வேண்டிய FD ({sec2Amt}, +{gain} மதிப்பீட்டு லாபம்) + {sec3Count} சரிபார்க்க வேண்டியது",
    repSec1Title: "1. உடனடியாக மறுமுதலீடு செய்க — {count} முதிர்ந்த FD",
    repSec2PartTitle: "2. இப்போது உடைத்து மாற்றவும் — {total} FDகள் (பகுதி {part}: முக்கிய மாற்றங்கள்)",
    repSec2ContTitle: "2. இப்போது உடைத்து மாற்றவும் (பகுதி {part}: மீதமுள்ள {count} மாற்றங்கள்)",
    repSec2SingleTitle: "2. இப்போது உடைத்து மாற்றவும் — {total} FDகள்",
    repSec3Title: "3. மாற்றும் முன் சரிபார்க்கவும் — {count} சிறப்பு வைப்பு (SCSS ஆக இருக்கலாம்)",
    repTotalPrincipal: "மொத்த அசல்: {amt}",
    repPrincipalEstGain: "அசல்: {amt} | மதிப்பீட்டு லாபம்: +{gain}",
    thRepFdNo: "FD எண்",
    thRepBank: "தற்போதைய வங்கி",
    thRepAmt: "FD தொகை",
    thRepStart: "தொடக்க தேதி",
    thRepMat: "முதிர்வு தேதி",
    thRepActionMove: "புதிய வங்கி (DICGC-பாதுகாப்பு)",
    thRepActionRec: "பரிந்துரைக்கப்பட்ட செயல்",
    thRepBenefit: "புதிய வட்டி % & பலன்",
    thRepRateBenefit: "விகிதம் & பலன்",
    lblRow: "வரிசை {row}",
    lblCurrent: "தற்போது: {rate}%",
    lblPen: "அபராதம்: {pen}%",
    lblTenure: "காலம்: {tenure}",
    lblGain: "லாபம்: {gain}",
    lblGross: "(+{gross} மொத்தம்)",
    lblJustification: "விளக்கம்:",
    lblSave45k: "₹45,000 சேமிப்பு",
    lblKeepIfScss: "(SCSS எனில் தொடரவும்)",
    jointSuffix: " (ஜாயிண்ட்)",
    repNotesTitle: "முக்கிய குறிப்புகள் & விதிகள்",
    note1Label: "1. வரிசை FD எண்கள்:",
    note1Desc: "உங்கள் எக்செல் வரிசை எண்கள் நேரடியாக இணைக்கப்பட்டுள்ளன.",
    note2Label: "2. முதிர்வு தேதிகள் (*):",
    note2Desc: "* குறியிடப்பட்ட தேதிகளில் உள்ள 1930/1931 பிழை 2030/2031 என திருத்தப்பட்டது.",
    note3Label: "3. தக்கவைக்கப்பட்டவை ({count}):",
    note3Desc: "முதிர்வு வரை மாற்றாதவை — அபராதம் அல்லது ₹1,500-க்கு குறைவான லாபம், லாக்கர்/பத்திரம் ஆகியவை பாதுகாக்கப்பட்டன.",
    note4Label: "4. DICGC ₹5 லட்சம் வரம்பு:",
    note4Desc: "சிறந்த 44 RBI வங்கிகளிலும் ஒரு கணக்கு உரிமைக்கு ₹5,00,000 வரை மட்டுமே பிரித்து வைக்கப்படுகிறது.",
    repFooterSource: "FD மேம்படுத்தல் திட்டம் — {category} பட்டியல் | ஆதாரம்: RBI டாப்-44 வங்கி பட்டியல்",
    repPageOf: "பக்கம் {current} / {total}",
    justMatured: "{matDate} அன்று முதிர்ந்தது ({days} நாட்கள் கடந்தன), 0% அபராதம். {amt} தொகையை சிறந்த RBI வங்கிகளில் முதலீடு செய்வதால் +{gain} கூடுதல் லாபமும் {safety} கிடைக்கும்.",
    justSafetyFull: "₹5 லட்சம் வரம்பிற்குள் 100% DICGC பாதுகாப்பும்",
    justSafetySplit: "தேர்ந்தெடுக்கப்பட்ட வங்கி பிரிப்புக்கு ஏற்ப ஒதுக்கீடும்",
    justSwitch: "{elapsed} நாட்கள் முடிந்தன; {remDays} நாட்கள் ({remYrs} ஆண்டுகள்) மீதமுள்ளன. {pen}% அபராதம் ({penCost}) கழித்தும் +{spread}% உயர்வால் +{gain} நிகர லாபம்.{splitNote}",
    justSplitAddon: " {count} பகுதிகளாகப் பிரிக்கப்பட்டது: {details}.",
    justScssAction: "மூடும் முன் SCSS-ஆ எனச் சரிபார்க்கவும் (1.5% அபராதம் = ₹45,000 இழப்பு).",
    justScssBody: "₹30,00,000 அசல், 5 ஆண்டு காலம் மற்றும் 8.20% வட்டி SCSS திட்டத்துடன் பொருந்துகிறது.",
    emailAccountLine: "கணக்கு முறை: {mode} | {split}",
    emailNetGain: "நிகர கூடுதல் லாபம்: +{gain}",
    emailTotalCap: "மொத்த மாற்றப்பட்ட அசல்: {amt}",
    emailRetained: "தக்கவைக்கப்பட்டவை: {count}",
    emailGeneratedBy: "BB Innovators — FD மேம்படுத்தல் திட்டம்"
  },
  te: {
    appTitle: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్",
    appSubtitle: "టాప్ 44 RBI బ్యాంకులలో స్మార్ట్ ఫిక్స్‌డ్ డిపాజిట్ ప్లానర్",
    modalSubtitle: "సరళమైన మరియు సురక్షితమైన FD ప్రణాళిక",
    lblSelectLang: "🌐 భాష (Language)",
    btnDisclaimer: "⚖️ నిరాకరణ",
    btnViewBankRates: "📊 తాజా బ్యాంక్ వడ్డీ రేట్లు",
    bankRatesTitle: "📊 తాజా బ్యాంక్ FD వడ్డీ రేట్లు & అప్‌డేట్లు",
    lblSort: "వరుస:",
    btnReset: "🔒 రీసెట్",
    modalWhatAppDoesHeading: "ఈ యాప్ మీ కోసం ఏమి చేస్తుంది",
    modalExactPoint1: "<strong>ప్రస్తుత FDలపై మరింత ఆదాయం పొందండి:</strong> అత్యధిక వడ్డీ ఇచ్చే బ్యాంకులను కనుగొనడానికి ఈ ప్రోగ్రామ్ విశ్వసనీయ వెబ్‌సైట్‌ల నుండి లైవ్ రేట్లను పొందుతుంది మరియు ముందస్తు ఉపసంహరణ జరిమానా తర్వాత కూడా మారడం వల్ల వచ్చే మీ ఖచ్చితమైన అదనపు ఆదాయ గణాంకాలను చూపుతుంది.",
    modalExactPoint2: "<strong>RBI నియంత్రిత బ్యాంకులు మాత్రమే:</strong> సిఫార్సు చేయబడిన ప్రతి బ్యాంకు భారతీయ రిజర్వ్ బ్యాంక్ (RBI) ద్వారా నియంత్రించబడుతుంది.",
    modalExactPoint3: "<strong>మీ డబ్బుకు బీమా రక్షణ ఉంచుతుంది:</strong> పెద్ద FDలను ఒక బ్యాంకుకు ₹5 లక్షల లోపు ఉంచమని సలహా ఇస్తుంది; అది సాధ్యం కాకపోతే, DICGC నిబంధనల ప్రకారం ₹5 లక్షలకు బీమా ఉంటుంది.",
    popupMainHeading: "మీ ప్రస్తుత భారతీయ బ్యాంక్ ఫిక్స్‌డ్ డిపాజిట్లపై మరింత ఆదాయం పొందండి!",
    popupLeadQuestion: "<strong>మీ ప్రస్తుత FDలు అత్యుత్తమ వడ్డీని ఇస్తున్నాయా? తెలుసుకోండి!</strong>",
    popupUploadIntro: "డౌన్‌లోడ్ చేయగల మా ఎక్సెల్ టెంప్లేట్ ద్వారా లేదా మాన్యువల్‌గా మీ ప్రస్తుత FD వివరాలను (FD ఖాతా నంబర్లు లేకుండా) నమోదు చేయండి. <strong>మీ భద్రత కోసం, FD ఖాతా నంబర్లు అవసరం లేదు.</strong>",
    popupOptimizerLead: "మా స్మార్ట్ FD ఆప్టిమైజర్ మీకు సహాయం చేస్తుంది:",
    popupBullet1: "<strong>మెరుగైన వడ్డీ రేట్లను కనుగొనండి:</strong> అధిక వడ్డీ రేట్లను అందించే RBI నియంత్రిత భారతీయ బ్యాంకులను గుర్తిస్తుంది.",
    popupBullet2: "<strong>FDని రద్దు చేసే ముందు తనిఖీ చేయండి:</strong> ముందస్తు ఉపసంహరణ జరిమానాల తర్వాత కూడా మీ FDని మరొక బ్యాంకుకు మార్చడం లాభదాయకమా కాదా అని లెక్కిస్తుంది.",
    popupBullet3: "<strong>మీ ఖచ్చితమైన లాభం లేదా నష్టాన్ని తెలుసుకోండి:</strong> జరిమానాలను లెక్కించిన తర్వాత మీకు ఎంత అదనపు వడ్డీ వస్తుందో లేదా తగ్గుతుందో చూపిస్తుంది.",
    popupBullet4: "<strong>కొనసాగించాలా మార్చాలా మార్గదర్శకత్వం:</strong> ప్రస్తుత FDని కొనసాగించాలా లేదా వేరే బ్యాంకుకు మార్చాలా అని నిర్ణయించడంలో సహాయపడుతుంది.",
    popupBullet5: "<strong>భద్రతను పరిగణించండి:</strong> వర్తించే ₹5 లక్షల DICGC డిపాజిట్ బీమా పరిమితులు మరియు బ్యాంక్ భద్రతా అంశాలను పరిగణనలోకి తీసుకుంటుంది.",
    popupPrivacyHeading: "మీ గోప్యత. మీ డబ్బు. మీ నిర్ణయం.",
    popupPrivacy1: "FD ఖాతా నంబర్లు, బ్యాంక్ పాస్‌వర్డ్‌లు లేదా లాగిన్ వివరాలు అవసరం లేదు.",
    popupPrivacy2: "మీ వివరాలు విశ్లేషణ మరియు సిఫార్సుల కోసం మాత్రమే ఉపయోగించబడతాయి.",
    popupPrivacy3: "ఈ యాప్ మీ FDలను రద్దు చేయదు, బదిలీ చేయదు లేదా మీ డబ్బును తరలించదు.",
    popupPrivacy4: "ఇది మార్గదర్శకత్వం మాత్రమే ఇస్తుంది. <strong>తుది నిర్ణయం పూర్తిగా మీదే.</strong>",
    popupVerifyHeading: "ముఖ్యం: చర్య తీసుకునే ముందు నిర్ధారించుకోండి",
    popupVerifyP1: "మీ ప్రస్తుత FDని రద్దు చేసే ముందు లేదా వేరే బ్యాంకుకు డబ్బు బదిలీ చేసే ముందు, <strong>వర్తించే వడ్డీ రేట్లు, ముందస్తు ఉపసంహరణ జరిమానాలు మరియు ఇతర నిబంధనలను సంబంధిత బ్యాంకులతో నేరుగా నిర్ధారించుకోవాలి.</strong>",
    popupVerifyP2: "వివరాలను నిర్ధారించుకుని పూర్తిగా సంతృప్తి చెందిన తర్వాత మాత్రమే FD మార్పుతో ముందుకు వెళ్లండి.",
    popupDisclaimerHeading: "నిరాకరణ (Disclaimer)",
    popupDisclaimerP1: "ఈ యాప్ పోలిక ప్రయోజనాల కోసం మాత్రమే సమాచారం మరియు మార్గదర్శకత్వాన్ని అందిస్తుంది. ఇది రాబడికి హామీ ఇవ్వదు మరియు దీని సిఫార్సుల ఆధారంగా తీసుకున్న నిర్ణయాల వల్ల కలిగే సాంకేతిక లోపాలు, గణన తప్పులు, ఆర్థిక నష్టాలు లేదా ఇతర నష్టాలకు బాధ్యత వహించదు. అన్ని నిర్ణయాలు మరియు లావాదేవీలు పూర్తిగా మీ బాధ్యత.",
    popupDisclaimerP2: "<strong>మీ ప్రస్తుత FDని గుడ్డిగా రద్దు చేయకండి. ముందు లెక్కించండి, బ్యాంక్‌తో నిర్ధారించుకోండి, పోల్చి ఆపై నిర్ణయించండి!</strong>",
    popupTagline: "<em>మనశ్శాంతితో, మీ డబ్బును మరింత కష్టపడి పనిచేయించండి.</em>",
    simpleHeading: "💡 ఈ యాప్ ఏమి చేస్తుంది (సరళమైన మాటల్లో)",
    welcomeHeadline: "మీ ఫిక్స్‌డ్ డిపాజిట్లపై సురక్షితంగా ఎక్కువ వడ్డీ సంపాదించండి.",
    simpleText: "మా ఎక్సెల్ టెంప్లేట్‌ను అప్‌లోడ్ చేయండి లేదా మీ FD వివరాలను నమోదు చేయండి — ఈ యాప్ సురక్షితమైన, అత్యధిక వడ్డీ ఇచ్చే బ్యాంకులను ఎంచుకొని ₹5 లక్షల ప్రభుత్వ బీమా పరిమితిలోపు మీ డబ్బును విభజిస్తుంది.",
    simplePoint1: "<strong>ప్రస్తుత FDలపై ఎక్కువ సంపాదించండి:</strong> అత్యధిక వడ్డీ ఇచ్చే బ్యాంకులను కనుగొనడానికి విశ్వసనీయ వెబ్‌సైట్ల నుండి లైవ్ రేట్లను పొంది, ముందస్తు ఉపసంహరణ జరిమానా తర్వాత కూడా వచ్చే ఖచ్చితమైన అదనపు లాభాన్ని చూపుతుంది.",
    simplePoint2: "<strong>RBI నియంత్రిత బ్యాంకులు మాత్రమే:</strong> సిఫార్సు చేయబడిన ప్రతి బ్యాంకు భారతీయ రిజర్వ్ బ్యాంక్ (RBI) పర్యవేక్షణలో ఉంటుంది.",
    simplePoint3: "<strong>మీ డబ్బుకు బీమా రక్షణ:</strong> పెద్ద FDలను బ్యాంకుకు ₹5 లక్షలలోపు ఉంచాలని సూచిస్తుంది; వీలుకాకపోతే ₹5 లక్షలు బీమాలో ఉంటాయి.",
    legalEdu: "<strong>విద్యాపరమైన మార్గదర్శకత్వం:</strong> ఫలితాలు మార్గదర్శకత్వం కోసం మాత్రమే. ఏదైనా FDని మార్చే ముందు బ్యాంక్ వడ్డీ రేట్లను నిర్ధారించుకోండి.",
    legalPrivacy: "<strong>100% ప్రైవేట్:</strong> నిజమైన బ్యాంక్ ఖాతా నంబర్లను ఎప్పుడూ నమోదు చేయవద్దు.",
    chkAcceptLabel: "పై నిర్ధారణ నిబంధన మరియు నిరాకరణను నేను చదివి అంగీకరిస్తున్నాను మరియు నా నిర్ణయాలకు పూర్తి బాధ్యత వహిస్తున్నాను.",
    footerLocalNote: "🔒 మీ బ్రౌజర్‌లో 100% సురక్షితం",
    btnCheckToStart: "🔒 ప్రారంభించడానికి పైన ఉన్న బాక్స్ టిక్ చేయండి",
    btnStartOptimizing: "✓ ప్రారంభించండి",
    sec1Title: "1. పెట్టుబడిదారుల వివరాలు & ఖాతా విధానం",
    sec1Subtitle: "FD వర్గం, సింగిల్ లేదా జాయింట్ ఖాతా మరియు బ్యాంకుల సంఖ్యను ఎంచుకోండి",
    lblCategory: "FD వర్గం",
    catSelectPlaceholder: "-- FD వర్గాన్ని ఎంచుకోండి --",
    gateCompleteSec1Title: "🔒 విభాగం 2కు వెళ్లే ముందు విభాగం 1ని సరిగ్గా పూర్తి చేయండి:",
    errSelectCategory: "విభాగం 1లో ఒక FD వర్గాన్ని ఎంచుకోండి.",
    errSelectAccountMode: "విభాగం 1లో సింగిల్ లేదా జాయింట్ ఖాతా మోడ్ ఎంచుకోండి.",
    catSenior: "సీనియర్ సిటిజన్ FD (60+ సం.)",
    catResident: "సాధారణ FD (< 60 సం.)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE పన్ను రహిత)",
    lblDob: "పుట్టిన తేదీ",
    lblInvestorName: "పెట్టుబడిదారు పేరు",
    lblAccountMode: "ఖాతా విధానం",
    optSingleTitle: "👤 సింగిల్ ఖాతా",
    optSingleDesc: "బ్యాంకుకు ₹5 లక్షల DICGC పరిమితి",
    optJointTitle: "👥 జాయింట్ ఖాతా",
    optJointDesc: "బ్యాంకుకు ₹10 లక్షల వరకు రక్షణ",
    lblRiskPreference: "భద్రత మరియు రాబడి ప్రాధాన్యత",
    optRiskSafeTitle: "🛡️ 100% DICGC సురక్షితం",
    optRiskSafeDesc: "ప్రతి బ్యాంకులో చురుకైన ఖాతాదారునికి ₹5 లక్షల ఖచ్చితమైన పరిమితి (₹0 బీమా లేని రిస్క్)",
    optRiskPartialTitle: "📈 పాక్షిక రిస్క్ (అధిక రాబడి)",
    optRiskPartialDesc: "బలమైన SFBలలో ₹7.5L, ప్రైవేట్ బ్యాంకులలో ₹9L, ప్రభుత్వ బ్యాంకులలో పరిమితి లేకుండా (తక్కువ రేటింగ్ బ్యాంకులు ₹5L పరిమితిలో)",
    sec3Subtitle: "పూర్తి DICGC బీమా రక్షణ లేదా అధిక వడ్డీ రాబడి మధ్య ఎంచుకోండి",
    lblJointCount: "ఎంతమంది జాయింట్ ఖాతాదారులు?",
    thCurrentFdGroup: "ప్రస్తుత FD వివరాలు",
    thNewFdGroup: "కొత్త FD విభజన & చెల్లింపు",
    thPayoutFreq: "వడ్డీ చెల్లింపు విధానం",
    bankSplitTitle: "🏦 FD విభజన – బ్యాంక్ ఎంపిక",
    bankSplitSub: "అర్హమైన అన్ని బ్యాంకులను పరిగణించాలా లేదా మీరు ఎంచుకున్న బ్యాంకులను మాత్రమే ఉపయోగించాలా ఎంచుకోండి.",
    bankSplitAllTitle: "🌐 అన్ని బ్యాంకులు",
    bankSplitSelectedTitle: "☑️ ఎంచుకున్న బ్యాంకులు",
    lblReportView: "నివేదిక వీక్షణ:",
    btnSimpleReport: "సరళమైన నివేదిక",
    btnDetailedReport: "వివరమైన నివేదిక",
    riskSafeCompTitle: "🛡️ 100% DICGC సురక్షితం — భద్రతే మొదటిది",
    riskSafeCompDesc: "మీ అర్హత గల మొత్తం డిపాజిట్ ప్రతి బ్యాంకులో <strong>₹5,00,000 DICGC బీమా పరిమితి</strong>లోపు సురక్షితంగా ఉంటుంది. బీమా పరిమితి నిండిన తర్వాత బ్యాంకులపై పరిమితి ఉండటం వల్ల ఎప్పుడూ గరిష్ట వడ్డీ రేటు రాకపోవచ్చు.",
    riskPartialCompTitle: "📈 పాక్షిక రిస్క్ (అధిక రాబడి) — రాబడే మొదటిది",
    riskPartialCompDesc: "అధిక రాబడి కోసం బలమైన CRISIL AA-/+ & ప్రభుత్వ రంగ బ్యాంకులలో పెద్ద డిపాజిట్లను అనుమతిస్తుంది. <strong>₹5,00,000 DICGC పరిమితి</strong> మించిన మొత్తంపై పాక్షిక రిస్క్ ఉంటుంది; బలహీన బ్యాంకులు ₹5L వరకే పరిమితం.",
    bankSplitAllDesc: "FD విభజన కోసం అర్హమైన అన్ని RBI బ్యాంకులను పరిగణిస్తుంది.",
    bankSplitSelectedDesc: "క్రింద మీరు ఎంచుకున్న బ్యాంకులకు మాత్రమే FD విభజనను పరిమితం చేస్తుంది.",
    lblSplitOption: "బ్యాంకు విభజన ఎంపిక",
    split1: "ఒక బ్యాంకుతో విభజించండి",
    split2: "రెండు బ్యాంకులతో విభజించండి",
    split3: "మూడు బ్యాంకులతో విభజించండి",
    split4: "నాలుగు బ్యాంకులతో విభజించండి",
    split5: "ఐదు బ్యాంకులతో విభజించండి",
    splitAuto: "ఎన్ని బ్యాంకులతోనైనా గరిష్ట ప్రయోజనాలు (సిఫార్సు చేయబడింది)",
    hintAutoJoint: "DICGC పరిమితిలోపు అత్యుత్తమ RBI బ్యాంకులను (₹10L వరకు) ఉపయోగిస్తుంది.",
    hintAutoSingle: "100% DICGC రక్షణ కోసం అత్యుత్తమ RBI బ్యాంకులను (₹5L వరకు) ఉపయోగిస్తుంది.",
    hintFixedN: "టాప్ {n} బ్యాంకులలో విభజిస్తుంది (DICGC పరిమితి: ₹{cap} లక్షలు).",
    ageEligible: "🎂 వయస్సు: {age} సం. | సీనియర్ సిటిజన్ అర్హత ఉంది",
    ageResident: "🎂 వయస్సు: {age} సం. | సాధారణ నివాసి (< 60)",
    ageWarn: "⚠️ వయస్సు: {age} (< 60). సీనియర్ రేట్ల కోసం ≥ 60 అవసరం.",
    sec2Title: "2. మీ ఫిక్స్‌డ్ డిపాజిట్లు",
    sec2Subtitle: "ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి లేదా నేరుగా ఇక్కడ నమోదు చేయండి",
    optUploadTitle: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి",
    optUploadDesc: "ఫైల్ అప్‌లోడ్ చేయండి లేదా టెంప్లేట్ డౌన్‌లోడ్ చేయండి",
    optManualTitle: "✍️ నేరుగా ఇక్కడ నమోదు చేయండి",
    optManualDesc: "స్క్రీన్‌పై వరుసగా FD వివరాలు జోడించండి",
    badgeReady: "✅ సిద్ధం",
    btnUploadFileShort: "📂 ఫైల్ అప్‌లోడ్",
    btnRemoveFile: "🗑️ తొలగించు",
    dropzoneHint: "<strong>\"ఎక్సెల్ ఫైల్ అప్‌లోడ్\" క్లిక్ చేయండి</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి",
    privacyLine: "🔒 100% ప్రైవేట్ — అసలు ఖాతా నంబర్లు నమోదు చేయవద్దు.",
    manualPrivacyHint: "🔒 బ్యాంక్, మొత్తం, వడ్డీ, తేదీలు మాత్రమే నమోదు చేయండి.",
    btnAddRow: "➕ కొత్త వరుస",
    btnClearRows: "🗑️ అన్నీ క్లియర్ చేయండి",
    thBank: "బ్యాంకు పేరు<span class=\"th-subhint\">(ప్రస్తుతం మీ FD ఉన్న బ్యాంక్)</span>",
    thAmount: "మొత్తం (₹)<span class=\"th-subhint\">(మీరు ఎంత FD కలిగి ఉన్నారు)</span>",
    thInt: "వడ్డీ %<span class=\"th-subhint\">(ఏ వడ్డీ శాతానికి FD బుక్ చేశారు)</span>",
    thStart: "FD ప్రారంభ తేదీ",
    thMat: "FD మెచ్యూరిటీ తేదీ",
    thHolder: "FD ఖాతాదారు పేరు",
    statFds: "నమోదు చేసిన FDలు",
    statPrincipal: "మొత్తం అసలు",
    statMatured: "మెచ్యూర్ అయినవి",
    btnRunOpt: "🚀 ఆప్టిమైజ్ చేసి చెక్‌లిస్ట్ పొందండి",
    resReadyTitle: "✅ ఫలితాలు సిద్ధంగా ఉన్నాయి",
    btnDownloadPdf: "📥 PDF డౌన్‌లోడ్ చేయండి",
    btnViewPdf: "👁️ PDF చూడండి",
    btnPrint: "🖨️ ప్రింట్",
    kpiGainTitle: "నికర అదనపు లాభం",
    kpiGainDesc: "జరిమానా తర్వాత",
    kpiCapTitle: "మార్చబడిన మూలధనం",
    kpiCapDesc: "టాప్ RBI బ్యాంకులకు",
    kpiActTitle: "చర్య తీసుకోవలసిన FDలు",
    kpiDicgcTitle: "DICGC భద్రత",
    kpiFdsSuffix: "{count} FDలు",
    kpiMaturedSwitches: "{matured} మెచ్యూర్ • {switches} మార్పులు",
    kpiDicgcSafe: "₹5L బ్యాంక్ పరిమితిలోపు",
    kpiDicgcOver: "₹5L పరిమితికి మించి {amt}",
    kpiAlert: "హెచ్చరిక",
    previewTitle: "📄 FD చెక్‌లిస్ట్ ప్రివ్యూ",
    previewSubtitle: "'FD checklist.pdf'గా సేవ్, ఇమెయిల్ లేదా ప్రింట్ చేయడానికి సిద్ధం",
    bottomActionsTitle: "మీరు ఈ నివేదికను ఏమి చేయాలనుకుంటున్నారు?",
    bottomActionsSub: "PDF సేవ్ చేయండి, ఇమెయిల్ పంపండి లేదా ప్రింట్ చేయండి",
    btnSaveReport: "💾 సేవ్ (Save)",
    btnShareReport: "📤 షేర్ (Share)",
    btnPrintReport: "🖨️ ప్రింట్ (Print)",
    btnRulesToggle: "⚙️ లెక్కింపు నియమాలు & RBI ప్రమాణాలు",
    btnCopyRules: "📋 కాపీ",
    btnDlRules: "💾 డౌన్‌లోడ్ (.md)",
    choiceModalTitle: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్",
    choiceModalSub: "ఉన్న ఫైల్ అప్‌లోడ్ చేయాలా లేదా టెంప్లేట్ డౌన్‌లోడ్ చేయాలా ఎంచుకోండి",
    choiceOpt1Title: "ఇప్పటికే ఉన్న ఫైల్‌ను అప్‌లోడ్ చేయండి",
    choiceOpt1Desc: "మీ పరికరంలోని Excel లేదా CSV ఫైల్‌ను ఎంచుకోండి",
    choiceOpt2Title: "టెంప్లేట్ డౌన్‌లోడ్ చేసి, పూరించి అప్‌లోడ్ చేయండి",
    choiceOpt2Desc: "ఖాళీ ఎక్సెల్ టెంప్లేట్ డౌన్‌లోడ్ చేసి వివరాలను పూరించండి",
    tplDoneTitle: "✅ టెంప్లేట్ డౌన్‌లోడ్ అయింది (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ఫైల్‌ను పూరించి సేవ్ చేసిన తర్వాత క్రింద అప్‌లోడ్ చేయండి.",
    btnUploadFilled: "📂 పూరించిన ఎక్సెల్ అప్‌లోడ్",
    btnFillLater: "తర్వాత",
    pdfModalTitle: "📑 FD చెక్‌లిస్ట్ — PDF ప్రివ్యూ",
    readyBanner: "సిద్ధంగా ఉంది! చెక్‌లిస్ట్ పొందడానికి క్రింద క్లిక్ చేయండి.",
    completeBefore: "ముందుగా వీటిని పూర్తి చేయండి:",
    repTitle: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్ — {category} కార్యాచరణ చెక్‌లిస్ట్",
    repSubtitle: "ఏ FDలను ఎక్కడికి మార్చాలి (RBI బ్యాంకులు & DICGC రక్షణ)",
    repBannerSummary: "{date} నాటికి | {sec1Count} మెచ్యూర్ FD ({sec1Amt}) + {sec2Count} మార్పు FDలు ({sec2Amt}, +{gain} లాభం) + {sec3Count} తనిఖీ అంశం",
    repSec1Title: "1. వెంటనే పునఃపెట్టుబడి పెట్టండి — {count} మెచ్యూర్ FD",
    repSec2PartTitle: "2. ఇప్పుడే మార్చండి — {total} FDలు (భాగం {part})",
    repSec2ContTitle: "2. ఇప్పుడే మార్చండి (భాగం {part}: మిగిలిన {count})",
    repSec2SingleTitle: "2. ఇప్పుడే మార్చండి — {total} FDలు",
    repSec3Title: "3. మార్చే ముందు నిర్ధారించండి — {count} ప్రత్యేక డిపాజిట్ (SCSS)",
    repTotalPrincipal: "మొత్తం అసలు: {amt}",
    repPrincipalEstGain: "అసలు: {amt} | అంచనా లాభం: +{gain}",
    thRepFdNo: "FD సంఖ్య",
    thRepBank: "ప్రస్తుత బ్యాంక్",
    thRepAmt: "FD మొత్తం",
    thRepStart: "ప్రారంభ తేదీ",
    thRepMat: "మెచ్యూరిటీ తేదీ",
    thRepActionMove: "కొత్త బ్యాంక్ (DICGC-సురక్షితం)",
    thRepActionRec: "సూచించిన చర్య",
    thRepBenefit: "కొత్త వడ్డీ % & లాభం",
    thRepRateBenefit: "రేటు & లాభం",
    lblRow: "వరుస {row}",
    lblCurrent: "ప్రస్తుతం: {rate}%",
    lblPen: "జరిమానా: {pen}%",
    lblTenure: "కాలం: {tenure}",
    lblGain: "లాభం: {gain}",
    lblGross: "(+{gross} మొత్తం)",
    lblJustification: "వివరణ:",
    lblSave45k: "₹45,000 ఆదా",
    lblKeepIfScss: "(SCSS అయితే ఉంచండి)",
    jointSuffix: " (జాయింట్)",
    repNotesTitle: "ముఖ్య గమనికలు & నియమాలు",
    note1Label: "1. వరుస FD IDలు:",
    note1Desc: "అప్‌లోడ్ చేసిన ఎక్సెల్ వరుస సంఖ్యలు నేరుగా లింక్ చేయబడ్డాయి.",
    note2Label: "2. మెచ్యూరిటీ తేదీలు (*):",
    note2Desc: "* గుర్తు గల తేదీలలోని 1930/1931 తప్పులు 2030/2031కి సరిచేయబడ్డాయి.",
    note3Label: "3. కొనసాగించినవి ({count}):",
    note3Desc: "నష్టం లేదా ₹1,500 కంటే తక్కువ లాభం ఉన్న FDలు మరియు లాకర్/బాండ్లు అలాగే ఉంచబడ్డాయి.",
    note4Label: "4. DICGC ₹5 లక్షల పరిమితి:",
    note4Desc: "టాప్ 44 RBI బ్యాంకులలో ఒక్కో ఖాతా రకానికి ₹5,00,000 లోపు మాత్రమే కేటాయించబడింది.",
    repFooterSource: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్ — {category} చెక్‌లిస్ట్ | మూలం: RBI టాప్-44 బ్యాంకుల జాబితా",
    repPageOf: "పేజీ {current} / {total}",
    justMatured: "{matDate}న మెచ్యూర్ అయింది ({days} రోజులు దాటాయి), 0% జరిమానా. {amt}ను టాప్ RBI బ్యాంకుల్లో పెడితే +{gain} అదనపు లాభం మరియు {safety}.",
    justSafetyFull: "₹5 లక్షల పరిమితిలోపు 100% DICGC భద్రత",
    justSafetySplit: "ఎంచుకున్న బ్యాంకు విభజన ప్రకారం కేటాయింపు",
    justSwitch: "{elapsed} రోజులు పూర్తయ్యాయి; {remDays} రోజులు ({remYrs} సం.) మిగిలి ఉన్నాయి. {pen}% జరిమానా ({penCost}) పోనూ +{spread}% పెరుగుదలతో +{gain} నికర లాభం.{splitNote}",
    justSplitAddon: " {count} భాగాలుగా విభజించబడింది: {details}.",
    justScssAction: "మూసివేసే ముందు SCSS కాదో తనిఖీ చేయండి (1.5% జరిమానా = ₹45,000 నష్టం).",
    justScssBody: "₹30,00,000 అసలు, 5 సం. కాలం మరియు 8.20% వడ్డీ SCSS పథకంతో సరిపోలుతున్నాయి.",
    emailAccountLine: "ఖాతా: {mode} | {split}",
    emailNetGain: "నికర అదనపు లాభం: +{gain}",
    emailTotalCap: "మార్చబడిన మొత్తం: {amt}",
    emailRetained: "ఉంచిన FDలు: {count}",
    emailGeneratedBy: "BB Innovators — FD ఆప్టిమైజేషన్ ప్రోగ్రామ్"
  },
  kn: {
    appTitle: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ",
    appSubtitle: "ಟಾಪ್ 44 RBI ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ಸ್ಮಾರ್ಟ್ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್ ಪ್ಲಾನರ್",
    modalSubtitle: "ಸರಳ ಮತ್ತು ಸುರಕ್ಷಿತ FD ಯೋಜನೆ",
    lblSelectLang: "🌐 ಭಾಷೆ (Language)",
    btnDisclaimer: "⚖️ ಹಕ್ಕುತ್ಯಾಗ",
    btnViewBankRates: "📊 ಇತ್ತೀಚಿನ ಬ್ಯಾಂಕ್ ದರಗಳು",
    bankRatesTitle: "📊 ಇತ್ತೀಚಿನ ಬ್ಯಾಂಕ್ FD ಬಡ್ಡಿದರಗಳು ಮತ್ತು ನವೀಕರಣಗಳು",
    lblSort: "ವಿಂಗಡಣೆ:",
    btnReset: "🔒 ಮರುಹೊಂದಿಸಿ",
    modalWhatAppDoesHeading: "ಈ ಆಪ್ ನಿಮಗಾಗಿ ಏನು ಮಾಡುತ್ತದೆ",
    modalExactPoint1: "<strong>ಪ್ರಸ್ತುತ FDಗಳ ಮೇಲೆ ಹೆಚ್ಚು ಗಳಿಸಿ:</strong> ಅತಿ ಹೆಚ್ಚು ಬಡ್ಡಿ ನೀಡುವ ಬ್ಯಾಂಕುಗಳನ್ನು ಹುಡುಕಲು ಈ ಪ್ರೋಗ್ರಾಂ ವಿಶ್ವಾಸಾರ್ಹ ವೆಬ್‌ಸೈಟ್‌ಗಳಿಂದ ಲೈವ್ ದರಗಳನ್ನು ಪಡೆಯುತ್ತದೆ ಮತ್ತು ಅವಧಿಪೂರ್ವ ಮುಚ್ಚುವ ದಂಡದ ನಂತರವೂ ಬದಲಾಯಿಸುವುದರಿಂದ ಬರುವ ನಿಮ್ಮ ನಿಖರವಾದ ಹೆಚ್ಚುವರಿ ಗಳಿಕೆಯ ಅಂಕಿಅಂಶಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.",
    modalExactPoint2: "<strong>RBI ನಿಯಂತ್ರಿತ ಬ್ಯಾಂಕುಗಳು ಮಾತ್ರ:</strong> ಶಿಫಾರಸು ಮಾಡಲಾದ ಪ್ರತಿಯೊಂದು ಬ್ಯಾಂಕೂ ಭಾರತೀಯ ರಿಸರ್ವ್ ಬ್ಯಾಂಕ್ (RBI) ನಿಯಂತ್ರಣದಲ್ಲಿದೆ.",
    modalExactPoint3: "<strong>ನಿಮ್ಮ ಹಣವನ್ನು ವಿಮೆ ಸುರಕ್ಷತೆಯಲ್ಲಿಡುತ್ತದೆ:</strong> ದೊಡ್ಡ FDಗಳನ್ನು ಪ್ರತಿ ಬ್ಯಾಂಕಿಗೆ ₹5 ಲಕ್ಷದೊಳಗೆ ಇರಿಸಲು ಸಲಹೆ ನೀಡುತ್ತದೆ; ಅದು ಸಾಧ್ಯವಾಗದಿದ್ದರೆ, DICGC ನಿಯಮಗಳ ಪ್ರಕಾರ ₹5 ಲಕ್ಷಕ್ಕೆ ವಿಮೆ ಇರುತ್ತದೆ.",
    popupMainHeading: "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಭಾರತೀಯ ಬ್ಯಾಂಕ್ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್‌ಗಳಿಂದ ಹೆಚ್ಚು ಗಳಿಸಿ!",
    popupLeadQuestion: "<strong>ನಿಮ್ಮ ಪ್ರಸ್ತುತ FDಗಳು ಅತ್ಯುತ್ತಮ ಬಡ್ಡಿಯನ್ನು ನೀಡುತ್ತಿವೆಯೇ? ತಿಳಿದುಕೊಳ್ಳಿ!</strong>",
    popupUploadIntro: "ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದಾದ ನಮ್ಮ ಎಕ್ಸೆಲ್ ಟೆಂಪ್ಲೇಟ್ ಬಳಸಿ ಅಥವಾ ನೇರವಾಗಿ ನಿಮ್ಮ FD ವಿವರಗಳನ್ನು (FD ಖಾತೆ ಸಂಖ್ಯೆಗಳಿಲ್ಲದೆ) ನಮೂದಿಸಿ. <strong>ನಿಮ್ಮ ಸುರಕ್ಷತೆಗಾಗಿ, FD ಖಾತೆ ಸಂಖ್ಯೆಗಳು ಅಗತ್ಯವಿಲ್ಲ.</strong>",
    popupOptimizerLead: "ನಮ್ಮ ಸ್ಮಾರ್ಟ್ FD ಆಪ್ಟಿಮೈಸರ್ ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ:",
    popupBullet1: "<strong>ಉತ್ತಮ ಬಡ್ಡಿ ದರಗಳನ್ನು ಹುಡುಕಿ:</strong> ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ದರಗಳನ್ನು ನೀಡುವ RBI ನಿಯಂತ್ರಿತ ಭಾರತೀಯ ಬ್ಯಾಂಕುಗಳನ್ನು ಗುರುತಿಸುತ್ತದೆ.",
    popupBullet2: "<strong>FD ಮುರಿಯುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ:</strong> ಅವಧಿಪೂರ್ವ ಮುಚ್ಚುವ ದಂಡದ ನಂತರವೂ ನಿಮ್ಮ FDಯನ್ನು ಬೇರೊಂದು ಬ್ಯಾಂಕ್‌ಗೆ ವರ್ಗಾಯಿಸುವುದು ಲಾಭದಾಯಕವೇ ಎಂದು ಲೆಕ್ಕಹಾಕುತ್ತದೆ.",
    popupBullet3: "<strong>ನಿಮ್ಮ ನಿಖರವಾದ ಲಾಭ ಅಥವಾ ನಷ್ಟವನ್ನು ತಿಳಿಯಿರಿ:</strong> ದಂಡಗಳನ್ನು ಕಳೆದ ನಂತರ ನಿಮಗೆ ಎಷ್ಟು ಹೆಚ್ಚುವರಿ ಬಡ್ಡಿ ಸಿಗುತ್ತದೆ ಅಥವಾ ಕಡಿಮೆಯಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ.",
    popupBullet4: "<strong>ಮುಂದುವರಿಸಬೇಕೇ ಅಥವಾ ಬದಲಾಯಿಸಬೇಕೇ ಮಾರ್ಗದರ್ಶನ:</strong> ಪ್ರಸ್ತುತ FDಯನ್ನು ಮುಂದುವರಿಸಬೇಕೇ ಅಥವಾ ಬೇರೊಂದು ಬ್ಯಾಂಕ್‌ಗೆ ಸ್ಥಳಾಂತರಿಸಬೇಕೇ ಎಂದು ನಿರ್ಧರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
    popupBullet5: "<strong>ಸುರಕ್ಷತೆಯನ್ನು ಪರಿಗಣಿಸಿ:</strong> ಅನ್ವಯವಾಗುವ ₹5 ಲಕ್ಷ DICGC ಠೇವಣಿ ವಿಮೆ ಮಿತಿಗಳು ಮತ್ತು ಬ್ಯಾಂಕ್ ಸುರಕ್ಷತಾ ಅಂಶಗಳನ್ನು ಗಣನೆಗೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ.",
    popupPrivacyHeading: "ನಿಮ್ಮ ಗೌಪ್ಯತೆ. ನಿಮ್ಮ ಹಣ. ನಿಮ್ಮ ನಿರ್ಧಾರ.",
    popupPrivacy1: "FD ಖಾತೆ ಸಂಖ್ಯೆಗಳು, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಅಥವಾ ಲಾಗಿನ್ ವಿವರಗಳು ಅಗತ್ಯವಿಲ್ಲ.",
    popupPrivacy2: "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಶಿಫಾರಸುಗಳಿಗೆ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.",
    popupPrivacy3: "ಈ ಆಪ್ ನಿಮ್ಮ FDಗಳನ್ನು ಮುರಿಯುವುದಿಲ್ಲ, ವರ್ಗಾಯಿಸುವುದಿಲ್ಲ ಅಥವಾ ನಿಮ್ಮ ಹಣವನ್ನು ಕಳುಹಿಸುವುದಿಲ್ಲ.",
    popupPrivacy4: "ಇದು ಮಾರ್ಗದರ್ಶನವನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ. <strong>ಅಂತಿಮ ನಿರ್ಧಾರ ಸಂಪೂರ್ಣವಾಗಿ ನಿಮ್ಮದೇ.</strong>",
    popupVerifyHeading: "ಮುಖ್ಯ: ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ",
    popupVerifyP1: "ನಿಮ್ಮ ಪ್ರಸ್ತುತ FDಯನ್ನು ಮುರಿಯುವ ಮೊದಲು ಅಥವಾ ಬೇರೊಂದು ಬ್ಯಾಂಕ್‌ಗೆ ಹಣ ವರ್ಗಾಯಿಸುವ ಮೊದಲು, <strong>ಅನ್ವಯವಾಗುವ ಬಡ್ಡಿ ದರಗಳು, ಅವಧಿಪೂರ್ವ ಮುಚ್ಚುವ ದಂಡಗಳು ಮತ್ತು ಇತರ ನಿಯಮಗಳನ್ನು ಸಂಬಂಧಪಟ್ಟ ಬ್ಯಾಂಕುಗಳೊಂದಿಗೆ ನೇರವಾಗಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಬೇಕು.</strong>",
    popupVerifyP2: "ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಸಂಪೂರ್ಣವಾಗಿ ತೃಪ್ತರಾದ ನಂತರವೇ FD ಬದಲಾಯಿಸುವ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಮುಂದುವರಿಸಿ.",
    popupDisclaimerHeading: "ಹಕ್ಕುತ್ಯಾಗ (Disclaimer)",
    popupDisclaimerP1: "ಈ ಆಪ್ ಹೋಲಿಕೆ ಉದ್ದೇಶಗಳಿಗಾಗಿ ಮಾತ್ರ ಮಾಹಿತಿ ಮತ್ತು ಮಾರ್ಗದರ್ಶನವನ್ನು ನೀಡುತ್ತದೆ. ಇದು ಆದಾಯಕ್ಕೆ ಖಾತರಿ ನೀಡುವುದಿಲ್ಲ ಮತ್ತು ಇದರ ಶಿಫಾರಸುಗಳ ಆಧಾರದ ಮೇಲೆ ತೆಗೆದುಕೊಂಡ ನಿರ್ಧಾರಗಳಿಂದ ಉಂಟಾಗುವ ತಾಂತ್ರಿಕ ದೋಷಗಳು, ಲೆಕ್ಕಾಚಾರದ ತಪ್ಪುಗಳು, ಆರ್ಥಿಕ ನಷ್ಟಗಳು ಅಥವಾ ಇತರ ಹಾನಿಗಳಿಗೆ ಜವಾಬ್ದಾರನಾಗಿರುವುದಿಲ್ಲ. ಎಲ್ಲಾ ನಿರ್ಧಾರಗಳು ಮತ್ತು ವಹಿವಾಟುಗಳು ಸಂಪೂರ್ಣವಾಗಿ ನಿಮ್ಮ ಜವಾಬ್ದಾರಿಯಾಗಿದೆ.",
    popupDisclaimerP2: "<strong>ನಿಮ್ಮ ಪ್ರಸ್ತುತ FDಯನ್ನು ಕುರುಡಾಗಿ ಮುರಿಯಬೇಡಿ. ಮೊದಲು ಲೆಕ್ಕಹಾಕಿ, ಬ್ಯಾಂಕ್‌ನೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ, ಹೋಲಿಸಿ ನಂತರ ನಿರ್ಧರಿಸಿ!</strong>",
    popupTagline: "<em>ಮನಃಶಾಂತಿಯೊಂದಿಗೆ, ನಿಮ್ಮ ಹಣವನ್ನು ಹೆಚ್ಚು ಶ್ರಮಿಸುವಂತೆ ಮಾಡಿ.</em>",
    simpleHeading: "💡 ಈ ಆಪ್ ಏನು ಮಾಡುತ್ತದೆ (ಸರಳ ಪದಗಳಲ್ಲಿ)",
    welcomeHeadline: "ನಿಮ್ಮ FD ಗಳ ಮೇಲೆ ಸುರಕ್ಷಿತವಾಗಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಪಡೆಯಿರಿ.",
    simpleText: "ನಮ್ಮ ಎಕ್ಸೆಲ್ ಟೆಂಪ್ಲೇಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ FD ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ — ಈ ಆಪ್ ಅತ್ಯುತ್ತಮ ಬಡ್ಡಿ ಮತ್ತು ಸುರಕ್ಷತೆಯುಳ್ಳ ಬ್ಯಾಂಕುಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ₹5 ಲಕ್ಷ DICGC ವಿಮೆ ಮಿತಿಯಲ್ಲಿ ಹಣವನ್ನು ಹಂಚುತ್ತದೆ.",
    simplePoint1: "<strong>ಪ್ರಸ್ತುತ FDಗಳಲ್ಲಿ ಹೆಚ್ಚು ಗಳಿಸಿ:</strong> ಅತಿ ಹೆಚ್ಚು ಬಡ್ಡಿ ನೀಡುವ ಬ್ಯಾಂಕುಗಳನ್ನು ಹುಡುಕಲು ವಿಶ್ವಾಸಾರ್ಹ ವೆಬ್‌ಸೈಟ್‌ಗಳಿಂದ ಲೈವ್ ದರಗಳನ್ನು ಪಡೆದು, ಅವಧಿಪೂರ್ವ ದಂಡದ ನಂತರವೂ ಬರುವ ನಿಖರ ಹೆಚ್ಚುವರಿ ಗಳಿಕೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.",
    simplePoint2: "<strong>RBI ನಿಯಂತ್ರಿತ ಬ್ಯಾಂಕುಗಳು ಮಾತ್ರ:</strong> ಶಿಫಾರಸು ಮಾಡಲಾದ ಪ್ರತಿಯೊಂದು ಬ್ಯಾಂಕ್ ಭಾರತೀಯ ರಿಸರ್ವ್ ಬ್ಯಾಂಕ್ (RBI) ಅಡಿಯಲ್ಲಿದೆ.",
    simplePoint3: "<strong>ಹಣಕ್ಕೆ ವಿಮಾ ರಕ್ಷಣೆ:</strong> ದೊಡ್ಡ FDಗಳನ್ನು ಬ್ಯಾಂಕ್‌ಗೆ ₹5 ಲಕ್ಷದೊಳಗೆ ಇರಿಸಲು ಸಲಹೆ ನೀಡುತ್ತದೆ; ಸಾಧ್ಯವಾಗದಿದ್ದರೆ ₹5 ಲಕ್ಷ ವಿಮೆ ಹೊಂದಿರುತ್ತದೆ.",
    legalEdu: "<strong>ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗದರ್ಶನ:</strong> ಫಲಿತಾಂಶಗಳು ಕೇವಲ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಮಾತ್ರ.",
    legalPrivacy: "<strong>100% ಖಾಸಗಿ:</strong> ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಬೇಡಿ.",
    chkAcceptLabel: "ಮೇಲಿನ ಪರಿಶೀಲನಾ ಅಗತ್ಯತೆ ಮತ್ತು ಹಕ್ಕುತ್ಯಾಗವನ್ನು ನಾನು ಓದಿ ಒಪ್ಪಿಕೊಂಡಿದ್ದೇನೆ ಹಾಗೂ ನನ್ನ ನಿರ್ಧಾರಗಳಿಗೆ ಸಂಪೂರ್ಣ ಜವಾಬ್ದಾರನಾಗಿರುತ್ತೇನೆ.",
    footerLocalNote: "🔒 ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ 100% ಸುರಕ್ಷಿತ",
    btnCheckToStart: "🔒 ಪ್ರಾರಂಭಿಸಲು ಮೇಲಿನ ಬಾಕ್ಸ್ ಕ್ಲಿಕ್ ಮಾಡಿ",
    btnStartOptimizing: "✓ ಪ್ರಾರಂಭಿಸಿ",
    sec1Title: "1. ಹೂಡಿಕೆದಾರರ ವಿವರಗಳು ಮತ್ತು ಖಾತೆ ವಿಧಾನ",
    sec1Subtitle: "FD ವರ್ಗ, ಸಿಂಗಲ್ ಅಥವಾ ಜಾಯಿಂಟ್ ಖಾತೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",
    lblCategory: "FD ವರ್ಗ",
    catSelectPlaceholder: "-- FD ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ --",
    gateCompleteSec1Title: "🔒 ವಿಭಾಗ 2ಕ್ಕೆ ಹೋಗುವ ಮೊದಲು ವಿಭಾಗ 1ನ್ನು ಸರಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿ:",
    errSelectCategory: "ವಿಭಾಗ 1ರಲ್ಲಿ FD ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    errSelectAccountMode: "ವಿಭಾಗ 1ರಲ್ಲಿ ಸಿಂಗಲ್ ಅಥವಾ ಜಂಟಿ ಖಾತೆ ಮೋಡ್ ಆಯ್ಕೆಮಾಡಿ.",
    catSenior: "ಹಿರಿಯ ನಾಗರಿಕರ FD (60+ ವರ್ಷ)",
    catResident: "ಸಾಮಾನ್ಯ FD (< 60 ವರ್ಷ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE ತೆರಿಗೆ ಮುಕ್ತ)",
    lblDob: "ಜನ್ಮ ದಿನಾಂಕ",
    lblInvestorName: "ಹೂಡಿಕೆದಾರರ ಹೆಸರು",
    lblAccountMode: "ಖಾತೆ ವಿಧಾನ",
    optSingleTitle: "👤 ಸಿಂಗಲ್ ಖಾತೆ",
    optSingleDesc: "ಬ್ಯಾಂಕ್‌ಗೆ ₹5 ಲಕ್ಷ DICGC ಮಿತಿ",
    optJointTitle: "👥 ಜಾಯಿಂಟ್ ಖಾತೆ",
    optJointDesc: "ಬ್ಯಾಂಕ್‌ಗೆ ₹10 ಲಕ್ಷದವರೆಗೆ ವಿಮೆ",
    lblRiskPreference: "ಸುರಕ್ಷತೆ ಮತ್ತು ಆದಾಯ ಆದ್ಯತೆ",
    optRiskSafeTitle: "🛡️ 100% DICGC ಸುರಕ್ಷಿತ",
    optRiskSafeDesc: "ಪ್ರತಿ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಪ್ರತಿ ಖಾತೆದಾರರಿಗೆ ಕಟ್ಟುನಿಟ್ಟಾದ ₹5 ಲಕ್ಷ ಮಿತಿ (₹0 ವಿಮೆ ರಹಿತ ಅಪಾಯ)",
    optRiskPartialTitle: "📈 ಆಂಶಿಕ ಅಪಾಯ (ಹೆಚ್ಚಿನ ಆದಾಯ)",
    optRiskPartialDesc: "ಬಲವಾದ SFBಗಳಲ್ಲಿ ₹7.5L, ಖಾಸಗಿ ಬ್ಯಾಂಕುಗಳಲ್ಲಿ ₹9L, ಸರ್ಕಾರಿ ಬ್ಯಾಂಕುಗಳಲ್ಲಿ ಮಿತಿಯಿಲ್ಲ (ಕಡಿಮೆ ರೇಟಿಂಗ್ ಬ್ಯಾಂಕುಗಳು ₹5L ಮಿತಿಯಲ್ಲಿ)",
    sec3Subtitle: "ಸಂಪೂರ್ಣ DICGC ವಿಮೆ ಸುರಕ್ಷತೆ ಅಥವಾ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಆದಾಯದ ನಡುವೆ ಆಯ್ಕೆಮಾಡಿ",
    lblJointCount: "ಎಷ್ಟು ಜಂಟಿ ಖಾತೆದಾರರು?",
    thCurrentFdGroup: "ಪ್ರಸ್ತುತ FD ವಿವರಗಳು",
    thNewFdGroup: "ಹೊಸ FD ವಿಭಜನೆ ಮತ್ತು ಪಾವತಿ",
    thPayoutFreq: "ಬಡ್ಡಿ ಪಾವತಿ ವಿಧಾನ",
    bankSplitTitle: "🏦 FD ವಿಭಜನೆ – ಬ್ಯಾಂಕ್ ಆಯ್ಕೆ",
    bankSplitSub: "ಎಲ್ಲಾ ಅರ್ಹ ಬ್ಯಾಂಕುಗಳನ್ನು ಪರಿಗಣಿಸಬೇಕೇ ಅಥವಾ ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಬ್ಯಾಂಕುಗಳನ್ನು ಮಾತ್ರ ಬಳಸಬೇಕೇ ಎಂದು ಆರಿಸಿ.",
    bankSplitAllTitle: "🌐 ಎಲ್ಲಾ ಬ್ಯಾಂಕುಗಳು",
    bankSplitSelectedTitle: "☑️ ಆಯ್ಕೆಮಾಡಿದ ಬ್ಯಾಂಕುಗಳು",
    lblReportView: "ವರದಿ ನೋಟ:",
    btnSimpleReport: "ಸರಳ ವರದಿ",
    btnDetailedReport: "ವಿವರವಾದ ವರದಿ",
    riskSafeCompTitle: "🛡️ 100% DICGC ಸುರಕ್ಷಿತ — ರಕ್ಷಣೆಯೇ ಮೊದಲು",
    riskSafeCompDesc: "ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಅರ್ಹ ಠೇವಣಿ ಪ್ರತಿ ಬ್ಯಾಂಕಿನಲ್ಲಿ <strong>₹5,00,000 DICGC ವಿಮೆ ಮಿತಿ</strong>ಯೊಳಗೆ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ. ವಿಮೆ ಮಿತಿ ತುಂಬಿದಾಗ ಬ್ಯಾಂಕ್ ಮಿತಿಯಾಗುವುದರಿಂದ ಯಾವಾಗಲೂ ಗರಿಷ್ಠ ದರ ಸಿಗದಿರಬಹುದು.",
    riskPartialCompTitle: "📈 ಆಂಶಿಕ ಅಪಾಯ (ಹೆಚ್ಚಿನ ಆದಾಯ) — ಆದಾಯವೇ ಮೊದಲು",
    riskPartialCompDesc: "ಹೆಚ್ಚಿನ ಆದಾಯಕ್ಕಾಗಿ ಬಲವಾದ CRISIL AA-/+ ಮತ್ತು ಸರ್ಕಾರಿ ಬ್ಯಾಂಕುಗಳಲ್ಲಿ ಹೆಚ್ಚಿನ ಠೇವಣಿಗೆ ಅವಕಾಶ ನೀಡುತ್ತದೆ. <strong>₹5,00,000 DICGC ಮಿತಿ</strong>ಗಿಂತ ಹೆಚ್ಚಿನ ಮೊತ್ತಕ್ಕೆ ಆಂಶಿಕ ಅಪಾಯವಿದೆ; ದುರ್ಬಲ ಬ್ಯಾಂಕುಗಳು ₹5L ಮಿತಿಯಲ್ಲಿರುತ್ತವೆ.",
    bankSplitAllDesc: "FD ವಿಭಜನೆಗೆ ಎಲ್ಲಾ ಅರ್ಹ RBI ಬ್ಯಾಂಕುಗಳನ್ನು ಪರಿಗಣಿಸುತ್ತದೆ.",
    bankSplitSelectedDesc: "ಕೆಳಗೆ ನೀವು ಆಯ್ಕೆಮಾಡಿದ ಬ್ಯಾಂಕುಗಳಿಗೆ ಮಾತ್ರ FD ವಿಭಜನೆಯನ್ನು ಸೀಮಿತಗೊಳಿಸುತ್ತದೆ.",
    lblSplitOption: "ಬ್ಯಾಂಕ್ ವಿಭಜನೆ ಆಯ್ಕೆ",
    split1: "ಒಂದು ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ವಿಭಜಿಸಿ",
    split2: "ಎರಡು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split3: "ಮೂರು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split4: "ನಾಲ್ಕು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split5: "ಐದು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    splitAuto: "ಎಷ್ಟು ಬ್ಯಾಂಕ್‌ಗಳೊಂದಿಗಾದರೂ ಗರಿಷ್ಠ ಲಾಭ (ಶಿಫಾರಸು)",
    hintAutoJoint: "DICGC ಮಿತಿಯೊಳಗೆ ಪ್ರಮುಖ RBI ಬ್ಯಾಂಕುಗಳನ್ನು (₹10L ವರೆಗೆ) ಬಳಸುತ್ತದೆ.",
    hintAutoSingle: "100% DICGC ಸುರಕ್ಷತೆಗಾಗಿ ಪ್ರಮುಖ RBI ಬ್ಯಾಂಕುಗಳನ್ನು (₹5L ವರೆಗೆ) ಬಳಸುತ್ತದೆ.",
    hintFixedN: "ಟಾಪ್ {n} ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ಹಂಚುತ್ತದೆ (DICGC ಮಿತಿ: ₹{cap} ಲಕ್ಷ).",
    ageEligible: "🎂 ವಯಸ್ಸು: {age} ವರ್ಷ | ಹಿರಿಯ ನಾಗರಿಕ ಅರ್ಹತೆ",
    ageResident: "🎂 ವಯಸ್ಸು: {age} ವರ್ಷ | ಸಾಮಾನ್ಯ (< 60)",
    ageWarn: "⚠️ ವಯಸ್ಸು: {age} (< 60). ಹಿರಿಯ ದರಕ್ಕೆ ≥ 60 ಅಗತ್ಯ.",
    sec2Title: "2. ನಿಮ್ಮ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್‌ಗಳು",
    sec2Subtitle: "ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ನೇರವಾಗಿ ನಮೂದಿಸಿ",
    optUploadTitle: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    optUploadDesc: "ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಟೆಂಪ್ಲೇಟ್ ಪಡೆಯಿರಿ",
    optManualTitle: "✍️ ನೇರವಾಗಿ ಇಲ್ಲಿ ನಮೂದಿಸಿ",
    optManualDesc: "ಪರದೆಯ ಮೇಲೆ FD ವಿವರಗಳನ್ನು ಸೇರಿಸಿ",
    badgeReady: "✅ ಸಿದ್ಧವಾಗಿದೆ",
    btnUploadFileShort: "📂 ಫೈಲ್ ಅಪ್‌ಲೋಡ್",
    btnRemoveFile: "🗑️ ತೆಗೆದುಹಾಕಿ",
    dropzoneHint: "<strong>\"ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್\" ಕ್ಲಿಕ್ ಮಾಡಿ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    privacyLine: "🔒 100% ಖಾಸಗಿ — ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆ ನಮೂದಿಸಬೇಡಿ.",
    manualPrivacyHint: "🔒 ಬ್ಯಾಂಕ್, ಮೊತ್ತ, ಬಡ್ಡಿ, ದಿನಾಂಕ ಮಾತ್ರ ನಮೂದಿಸಿ.",
    btnAddRow: "➕ ಹೊಸ ಸಾಲು",
    btnClearRows: "🗑️ ಎಲ್ಲಾ ಅಳಿಸಿ",
    thBank: "ಬ್ಯಾಂಕ್ ಹೆಸರು<span class=\"th-subhint\">(ಪ್ರಸ್ತುತ ನಿಮ್ಮ FD ಇರುವ ಬ್ಯಾಂಕ್)</span>",
    thAmount: "ಮೊತ್ತ (₹)<span class=\"th-subhint\">(ನೀವು ಎಷ್ಟು FD ಹೊಂದಿದ್ದೀರಿ)</span>",
    thInt: "ಬಡ್ಡಿ %<span class=\"th-subhint\">(ಯಾವ ಬಡ್ಡಿ ಶೇಕಡಾವಾರಿನಲ್ಲಿ FD ಬುಕ್ ಮಾಡಿದ್ದೀರಿ)</span>",
    thStart: "FD ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    thMat: "FD ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    thHolder: "FD ಖಾತೆದಾರರ ಹೆಸರು",
    statFds: "ನಮೂದಿಸಿದ FDಗಳು",
    statPrincipal: "ಒಟ್ಟು ಅಸಲು",
    statMatured: "ಮುಕ್ತಾಯವಾದವು",
    btnRunOpt: "🚀 ಆಪ್ಟಿಮೈಸ್ ಮಾಡಿ ಮತ್ತು ಚೆಕ್‌ಲಿಸ್ಟ್ ಪಡೆಯಿರಿ",
    resReadyTitle: "✅ ಫಲಿತಾಂಶಗಳು ಸಿದ್ಧವಾಗಿವೆ",
    btnDownloadPdf: "📥 PDF ಡೌನ್‌ಲೋಡ್",
    btnViewPdf: "👁️ PDF ವೀಕ್ಷಿಸಿ",
    btnPrint: "🖨️ ಮುದ್ರಿಸಿ",
    kpiGainTitle: "ನಿವ್ವಳ ಹೆಚ್ಚುವರಿ ಲಾಭ",
    kpiGainDesc: "ದಂಡ ಕಳೆದ ನಂತರ",
    kpiCapTitle: "ಮರುಹೂಡಿಕೆ ಬಂಡವಾಳ",
    kpiCapDesc: "ಉತ್ತಮ RBI ಬ್ಯಾಂಕುಗಳಿಗೆ",
    kpiActTitle: "ಕ್ರಿಯಾತ್ಮಕ FDಗಳು",
    kpiDicgcTitle: "DICGC ಸುರಕ್ಷತೆ",
    kpiFdsSuffix: "{count} FDಗಳು",
    kpiMaturedSwitches: "{matured} ಮುಕ್ತಾಯ • {switches} ಬದಲಾವಣೆ",
    kpiDicgcSafe: "₹5L ಬ್ಯಾಂಕ್ ಮಿತಿಯೊಳಗೆ",
    kpiDicgcOver: "₹5L ಮಿತಿಗಿಂತ {amt} ಹೆಚ್ಚು",
    kpiAlert: "ಎಚ್ಚರಿಕೆ",
    previewTitle: "📄 FD ಚೆಕ್‌ಲಿಸ್ಟ್ ಮುನ್ನೋಟ",
    previewSubtitle: "'FD checklist.pdf' ಉಳಿಸಲು, ಇಮೇಲ್ ಅಥವಾ ಮುದ್ರಿಸಲು ಸಿದ್ಧವಾಗಿದೆ",
    bottomActionsTitle: "ಈ ವರದಿಯನ್ನು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?",
    bottomActionsSub: "PDF ಉಳಿಸಿ, ಇಮೇಲ್ ಕಳುಹಿಸಿ ಅಥವಾ ಮುದ್ರಿಸಿ",
    btnSaveReport: "💾 ಉಳಿಸಿ (Save)",
    btnShareReport: "📤 ಹಂಚಿರಿ (Share)",
    btnPrintReport: "🖨️ ಮುದ್ರಿಸಿ (Print)",
    btnRulesToggle: "⚙️ ಲೆಕ್ಕಾಚಾರದ ನಿಯಮಗಳು & RBI ಮಾನದಂಡಗಳು",
    btnCopyRules: "📋 ನಕಲಿಸಿ",
    btnDlRules: "💾 ಡೌನ್‌ಲೋಡ್ (.md)",
    choiceModalTitle: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್",
    choiceModalSub: "ಇರುವ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕೇ ಅಥವಾ ಟೆಂಪ್ಲೇಟ್ ಪಡೆಯಬೇಕೇ ಆಯ್ಕೆ ಮಾಡಿ",
    choiceOpt1Title: "ಇರುವ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    choiceOpt1Desc: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿರುವ Excel ಅಥವಾ CSV ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ",
    choiceOpt2Title: "ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಭರ್ತಿ ಮಾಡಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    choiceOpt2Desc: "ಖಾಲಿ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    tplDoneTitle: "✅ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ಫೈಲ್ ಭರ್ತಿ ಮಾಡಿ ಉಳಿಸಿದ ನಂತರ ಕೆಳಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    btnUploadFilled: "📂 ಭರ್ತಿ ಮಾಡಿದ ಎಕ್ಸೆಲ್ ಅಪ್‌ಲೋಡ್",
    btnFillLater: "ನಂತರ",
    pdfModalTitle: "📑 FD ಚೆಕ್‌ಲಿಸ್ಟ್ — PDF ಮುನ್ನೋಟ",
    readyBanner: "ಸಿದ್ಧವಾಗಿದೆ! ಚೆಕ್‌ಲಿಸ್ಟ್ ಪಡೆಯಲು ಕೆಳಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ.",
    completeBefore: "ಮುಂದುವರಿಯುವ ಮೊದಲು ಪೂರ್ಣಗೊಳಿಸಿ:",
    repTitle: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ — {category} ಕ್ರಿಯಾ ಪಟ್ಟಿ",
    repSubtitle: "ಯಾವ FD ಗಳನ್ನು ಎಲ್ಲಿಗೆ ಬದಲಾಯಿಸಬೇಕು (RBI ಬ್ಯಾಂಕುಗಳು & DICGC ರಕ್ಷಣೆ)",
    repBannerSummary: "{date} ರಂತೆ | {sec1Count} ಮುಕ್ತಾಯ FD ({sec1Amt}) + {sec2Count} ಬದಲಾವಣೆ FD ({sec2Amt}, +{gain} ಲಾಭ) + {sec3Count} ಪರಿಶೀಲನೆ",
    repSec1Title: "1. ತಕ್ಷಣ ಮರುಹೂಡಿಕೆ ಮಾಡಿ — {count} ಮುಕ್ತಾಯ FD",
    repSec2PartTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ — {total} FDಗಳು (ಭಾಗ {part})",
    repSec2ContTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ (ಭಾಗ {part}: ಉಳಿದ {count})",
    repSec2SingleTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ — {total} FDಗಳು",
    repSec3Title: "3. ಬದಲಾಯಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ — {count} ವಿಶೇಷ ಠೇವಣಿ (SCSS)",
    repTotalPrincipal: "ಒಟ್ಟು ಅಸಲು: {amt}",
    repPrincipalEstGain: "ಅಸಲು: {amt} | ಅಂದಾಜು ಲಾಭ: +{gain}",
    thRepFdNo: "FD ಸಂ.",
    thRepBank: "ಪ್ರಸ್ತುತ ಬ್ಯಾಂಕ್",
    thRepAmt: "FD ಮೊತ್ತ",
    thRepStart: "ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    thRepMat: "ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    thRepActionMove: "ಹೊಸ ಬ್ಯಾಂಕ್ (DICGC-ಸುರಕ್ಷಿತ)",
    thRepActionRec: "ಶಿಫಾರಸು ಕ್ರಮ",
    thRepBenefit: "ಹೊಸ ಬಡ್ಡಿ % & ಲಾಭ",
    thRepRateBenefit: "ದರ & ಲಾಭ",
    lblRow: "ಸಾಲು {row}",
    lblCurrent: "ಪ್ರಸ್ತುತ: {rate}%",
    lblPen: "ದಂಡ: {pen}%",
    lblTenure: "ಅವಧಿ: {tenure}",
    lblGain: "ಲಾಭ: {gain}",
    lblGross: "(+{gross} ಒಟ್ಟು)",
    lblJustification: "ವಿವರಣೆ:",
    lblSave45k: "₹45,000 ಉಳಿತಾಯ",
    lblKeepIfScss: "(SCSS ಆದರೆ ಇರಿಸಿ)",
    jointSuffix: " (ಜಾಯಿಂಟ್)",
    repNotesTitle: "ಪ್ರಮುಖ ಟಿಪ್ಪಣಿಗಳು & ನಿಯಮಗಳು",
    note1Label: "1. ಕ್ರಮಬದ್ಧ FD IDಗಳು:",
    note1Desc: "ನಿಮ್ಮ ಎಕ್ಸೆಲ್ ಸಾಲು ಸಂಖ್ಯೆಗಳು ನೇರವಾಗಿ ಲಿಂಕ್ ಆಗಿವೆ.",
    note2Label: "2. ಮುಕ್ತಾಯ ದಿನಾಂಕಗಳು (*):",
    note2Desc: "* ಗುರುತಿನ 1930/1931 ತಪ್ಪುಗಳನ್ನು 2030/2031 ಕ್ಕೆ ಸರಿಪಡಿಸಲಾಗಿದೆ.",
    note3Label: "3. ಉಳಿಸಿಕೊಂಡವು ({count}):",
    note3Desc: "ನಷ್ಟ ಅಥವಾ ₹1,500 ಕ್ಕಿಂತ ಕಡಿಮೆ ಲಾಭದ FDಗಳು ಮತ್ತು ಲಾಕರ್/ಬಾಂಡ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
    note4Label: "4. DICGC ₹5 ಲಕ್ಷ ಮಿತಿ:",
    note4Desc: "ಟಾಪ್ 44 RBI ಬ್ಯಾಂಕುಗಳಲ್ಲಿ ಪ್ರತಿ ಖಾತೆಗೆ ₹5,00,000 ಮಿತಿ ಪಾಲಿಸಲಾಗಿದೆ.",
    repFooterSource: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ — {category} ಚೆಕ್‌ಲಿಸ್ಟ್ | ಮೂಲ: RBI ಟಾಪ್-44 ಬ್ಯಾಂಕ್ ಪಟ್ಟಿ",
    repPageOf: "ಪುಟ {current} / {total}",
    justMatured: "{matDate} ರಂದು ಮುಕ್ತಾಯವಾಗಿದೆ ({days} ದಿನ ಮೀರಿದೆ), 0% ದಂಡ. {amt} ಮರುಹೂಡಿಕೆಯಿಂದ +{gain} ಹೆಚ್ಚುವರಿ ಲಾಭ ಹಾಗೂ {safety}.",
    justSafetyFull: "₹5 ಲಕ್ಷ ಮಿತಿಯೊಳಗೆ 100% DICGC ಸುರಕ್ಷತೆ",
    justSafetySplit: "ಆಯ್ಕೆ ಮಾಡಿದ ಬ್ಯಾಂಕ್ ವಿಭಜನೆಗೆ ಅನುಗುಣ ಹಂಚಿಕೆ",
    justSwitch: "{elapsed} ದಿನ ಕಳೆದಿವೆ; {remDays} ದಿನ ({remYrs} ವರ್ಷ) ಬಾಕಿ. {pen}% ದಂಡ ({penCost}) ಕಳೆದರೂ +{spread}% ಹೆಚ್ಚಳದಿಂದ +{gain} ನಿವ್ವಳ ಲಾಭ.{splitNote}",
    justSplitAddon: " {count} ಭಾಗಗಳಾಗಿ ವಿಭಜನೆ: {details}.",
    justScssAction: "ಮುಚ್ಚುವ ಮೊದಲು SCSS ಎಂದು ಪರಿಶೀಲಿಸಿ (1.5% ದಂಡ = ₹45,000 ನಷ್ಟ).",
    justScssBody: "₹30,00,000 ಅಸಲು, 5 ವರ್ಷ ಅವಧಿ ಮತ್ತು 8.20% ಬಡ್ಡಿ SCSS ಯೋಜನೆಗೆ ಹೊಂದುತ್ತದೆ.",
    emailAccountLine: "ಖಾತೆ: {mode} | {split}",
    emailNetGain: "ನಿವ್ವಳ ಹೆಚ್ಚುವರಿ ಲಾಭ: +{gain}",
    emailTotalCap: "ಒಟ್ಟು ಮರುಹೂಡಿಕೆ: {amt}",
    emailRetained: "ಉಳಿಸಿದ FDಗಳು: {count}",
    emailGeneratedBy: "BB Innovators — FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ"
  },
  mr: {
    appTitle: "एफडी ऑप्टिमायझेशन प्रोग्राम",
    appSubtitle: "शीर्ष 44 आरबीआय बँकांमध्ये स्मार्ट फिक्स्ड डिपॉझिट प्लॅनर",
    modalSubtitle: "सोपे आणि सुरक्षित एफडी नियोजन",
    lblSelectLang: "🌐 भाषा निवडा",
    btnDisclaimer: "⚖️ अस्वीकरण",
    btnViewBankRates: "📊 ताज्या बँक व्याजदर",
    bankRatesTitle: "📊 ताज्या बँक FD व्याजदर आणि अपडेट्स",
    lblSort: "क्रमवारी:",
    btnReset: "🔒 रीसेट",
    modalWhatAppDoesHeading: "हे अ‍ॅप तुमच्यासाठी काय करते",
    modalExactPoint1: "<strong>सध्याच्या एफडीवर अधिक कमाई करा:</strong> सर्वाधिक व्याज देणाऱ्या बँका शोधण्यासाठी हा प्रोग्राम विश्वासार्ह वेबसाइट्सवरून लाइव्ह दर मिळवतो आणि मुदतपूर्व तोडण्याच्या दंडानंतरही बँक बदलल्याने होणाऱ्या तुमच्या अचूक अतिरिक्त कमाईचे आकडे दाखवतो.",
    modalExactPoint2: "<strong>केवळ आरबीआय-नियंत्रित बँका:</strong> शिफारस केलेली प्रत्येक बँक भारतीय रिझर्व्ह बँकेच्या (RBI) अधीन आहे.",
    modalExactPoint3: "<strong>तुमचा पैसा विमा संरक्षित ठेवते:</strong> मोठ्या एफडी प्रति बँक ₹5 लाखांपेक्षा कमी ठेवण्याचा सल्ला देते; हे शक्य नसल्यास, DICGC नियमांनुसार ₹5 लाख विमा संरक्षित राहतात.",
    popupMainHeading: "तुमच्या विद्यमान भारतीय बँक मुदत ठेवींवर (FD) अधिक व्याज मिळवा!",
    popupLeadQuestion: "<strong>तुमच्या सध्याच्या एफडी तुम्हाला सर्वोत्तम व्याज देत आहेत का? जाणून घ्या!</strong>",
    popupUploadIntro: "आमच्या डाउनलोड करण्यायोग्य एक्सेल टेम्पलेटद्वारे किंवा स्वतः मॅन्युअली तुमचा विद्यमान FD तपशील (FD खाते क्रमांकाशिवाय) अपलोड करा. <strong>तुमच्या सुरक्षिततेसाठी, FD खाते क्रमांक आवश्यक नाहीत.</strong>",
    popupOptimizerLead: "आमचा स्मार्ट FD ऑप्टिमायझर तुम्हाला मदत करतो:",
    popupBullet1: "<strong>चांगले व्याजदर शोधा:</strong> आरबीआय अंतर्गत कार्यरत अधिक व्याजदर देणाऱ्या भारतीय बँका शोधतो.",
    popupBullet2: "<strong>FD मोडण्यापूर्वी तपासा:</strong> मुदतपूर्व बंद करण्याच्या दंडानंतरही तुमची FD दुसऱ्या बँकेत हलवणे फायदेशीर आहे का ते मोजतो.",
    popupBullet3: "<strong>नेमका नफा किंवा तोटा जाणून घ्या:</strong> दंड वजा केल्यानंतर तुम्हाला नेमके किती अतिरिक्त व्याज मिळेल किंवा नुकसान होईल हे दाखवतो.",
    popupBullet4: "<strong>ठेवावी की बदलावी मार्गदर्शन:</strong> सध्याची FD सुरू ठेवायची की दुसऱ्या बँकेत हलवायची हे ठरवण्यास मदत करतो.",
    popupBullet5: "<strong>सुरक्षिततेचा विचार करा:</strong> लागू असलेली ₹5 लाख DICGC ठेव विमा मर्यादा आणि बँक सुरक्षा घटक विचारात घेतो.",
    popupPrivacyHeading: "तुमची गोपनीयता. तुमचे पैसे. तुमचा निर्णय.",
    popupPrivacy1: "FD खाते क्रमांक, बँक पासवर्ड किंवा लॉगिन तपशील आवश्यक नाहीत.",
    popupPrivacy2: "तुमची माहिती केवळ विश्लेषण आणि शिफारशींसाठी वापरली जाते.",
    popupPrivacy3: "हे अ‍ॅप तुमच्या एफडी मोडत नाही, हस्तांतरित करत नाही किंवा तुमचे पैसे हलवत नाही.",
    popupPrivacy4: "हे फक्त मार्गदर्शन देते. <strong>अंतिम निर्णय पूर्णपणे तुमचा आहे.</strong>",
    popupVerifyHeading: "महत्त्वाचे: कृती करण्यापूर्वी पडताळणी करा",
    popupVerifyP1: "तुमची विद्यमान FD मोडण्यापूर्वी किंवा दुसऱ्या बँकेत पैसे हस्तांतरित करण्यापूर्वी, <strong>तुम्ही संबंधित बँकांकडून लागू व्याजदर, मुदतपूर्व बंद करण्याचे दंड आणि इतर अटींची स्वतंत्रपणे खात्री करून घेणे आवश्यक आहे.</strong>",
    popupVerifyP2: "तपशील तपासल्यानंतर आणि पूर्णपणे समाधानी झाल्यानंतरच FD बदलण्याची प्रक्रिया पुढे न्या.",
    popupDisclaimerHeading: "अस्वीकरण (Disclaimer)",
    popupDisclaimerP1: "हे अ‍ॅप केवळ तुलना करण्यासाठी माहिती आणि मार्गदर्शन देते. हे परताव्याची हमी देत नाही किंवा त्याच्या शिफारशींवर आधारित निर्णयांमुळे उद्भवणाऱ्या कोणत्याही तांत्रिक अडचणी, गणना त्रुटी, आर्थिक नुकसान किंवा इतर नुकसानीची जबाबदारी घेत नाही. सर्व निर्णय आणि व्यवहार पूर्णपणे तुमची जबाबदारी आहेत.",
    popupDisclaimerP2: "<strong>तुमची विद्यमान FD आंधळेपणाने मोडू नका. आधी गणना करा, बँकेशी खात्री करा, तुलना करा आणि मग निर्णय घ्या!</strong>",
    popupTagline: "<em>मनःशांतीसह, तुमच्या पैशांना अधिक कष्ट करू द्या.</em>",
    simpleHeading: "💡 हे अ‍ॅप काय करते (सोप्या शब्दांत)",
    welcomeHeadline: "तुमच्या एफडीवर सुरक्षितपणे जास्त व्याज मिळवा.",
    simpleText: "आमचा एक्सेल टेम्प्लेट अपलोड करा किंवा खाली तुमची एफडी माहिती भरा — हे अ‍ॅप सर्वाधिक व्याज व सुरक्षा देणाऱ्या बँका निवडते आणि ₹5 लाख सरकारी विमा मर्यादेत रक्कम विभागते.",
    simplePoint1: "<strong>सध्याच्या एफडीवर अधिक कमवा:</strong> सर्वाधिक व्याज देणाऱ्या बँका शोधण्यासाठी हा प्रोग्राम विश्वासार्ह वेबसाइट्सवरून थेट दर घेतो आणि मुदतपूर्व बंद करण्याच्या दंडानंतरही मिळणारा अचूक अतिरिक्त नफा दाखवतो.",
    simplePoint2: "<strong>फक्त आरबीआय-नियंत्रित बँका:</strong> शिफारस केलेली प्रत्येक बँक भारतीय रिझर्व्ह बँकेच्या (RBI) अधिपत्याखाली आहे.",
    simplePoint3: "<strong>तुमचा पैसा विमा सुरक्षित:</strong> मोठ्या एफडी प्रति बँक ₹5 लाखांच्या आत ठेवण्याचा सल्ला देते; शक्य नसल्यास ₹5 लाख विम्याखाली सुरक्षित राहतात.",
    legalEdu: "<strong>शैक्षणिक मार्गदर्शन:</strong> परिणाम केवळ मार्गदर्शनासाठी आहेत. एफडी बदलण्यापूर्वी बँकेचे थेट दर तपासा.",
    legalPrivacy: "<strong>100% खाजगी:</strong> खरे बँक खाते क्रमांक कधीही प्रविष्ट करू नका.",
    chkAcceptLabel: "मी वरील पडताळणीची अट आणि अस्वीकरण वाचले व स्वीकारले आहे, आणि माझ्या निर्णयांची पूर्ण जबाबदारी घेतो/घेते.",
    footerLocalNote: "🔒 तुमच्या ब्राउझरमध्ये 100% सुरक्षित",
    btnCheckToStart: "🔒 सुरू करण्यासाठी वरील बॉक्स निवडा",
    btnStartOptimizing: "✓ सुरू करा",
    sec1Title: "1. गुंतवणूकदार तपशील आणि खाते प्रकार",
    sec1Subtitle: "एफडी प्रकार, सिंगल किंवा जॉइंट खाते आणि बँकांची संख्या निवडा",
    lblCategory: "एफडी प्रकार",
    catSelectPlaceholder: "-- एफडी प्रकार निवडा --",
    gateCompleteSec1Title: "🔒 विभाग 2 वर जाण्यापूर्वी विभाग 1 अचूक पूर्ण करा:",
    errSelectCategory: "विभाग 1 मध्ये एफडी प्रकार निवडा.",
    errSelectAccountMode: "विभाग 1 मध्ये सिंगल किंवा जॉइंट खाते प्रकार निवडा.",
    catSenior: "ज्येष्ठ नागरिक एफडी (60+ वर्षे)",
    catResident: "सामान्य एफडी (< 60 वर्षे)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE करमुक्त)",
    lblDob: "जन्मतारीख",
    lblInvestorName: "गुंतवणूकदाराचे नाव",
    lblAccountMode: "खाते प्रकार",
    optSingleTitle: "👤 सिंगल खाते",
    optSingleDesc: "प्रति बँक ₹5 लाख DICGC मर्यादा",
    optJointTitle: "👥 जॉइंट खाते",
    optJointDesc: "प्रति बँक ₹10 लाखांपर्यंत संरक्षण",
    lblRiskPreference: "सुरक्षितता आणि परतावा प्राधान्य",
    optRiskSafeTitle: "🛡️ 100% DICGC सुरक्षित",
    optRiskSafeDesc: "प्रति बँक सक्रिय खातेदारामागे कठोर ₹5 लाख मर्यादा (₹0 विमाविरहित धोका)",
    optRiskPartialTitle: "📈 अंशतः धोका (जास्त परतावा)",
    optRiskPartialDesc: "मजबूत SFB मध्ये ₹7.5L, खाजगी बँकांत ₹9L आणि सरकारी बँकांत अमर्याद (कमी रेटिंगच्या बँका ₹5L मर्यादेत)",
    sec3Subtitle: "संपूर्ण DICGC विमा सुरक्षा किंवा जास्त व्याज परतावा यापैकी निवडा",
    lblJointCount: "किती संयुक्त खातेधारक?",
    thCurrentFdGroup: "सध्याचे एफडी तपशील",
    thNewFdGroup: "नवीन एफडी विभाजन आणि पेआउट",
    thPayoutFreq: "व्याज पेआउट वारंवारता",
    bankSplitTitle: "🏦 एफडी विभाजन – बँक निवड",
    bankSplitSub: "सर्व पात्र बँका विचारात घ्यायच्या की फक्त तुम्ही निवडलेल्या बँका वापरायच्या ते ठरवा.",
    bankSplitAllTitle: "🌐 सर्व बँका",
    bankSplitSelectedTitle: "☑️ निवडलेल्या बँका",
    lblReportView: "अहवाल दृश्य:",
    btnSimpleReport: "सोपा अहवाल",
    btnDetailedReport: "सविस्तर अहवाल",
    riskSafeCompTitle: "🛡️ 100% DICGC सुरक्षित — सुरक्षिततेला प्राधान्य",
    riskSafeCompDesc: "तुमची संपूर्ण पात्र रक्कम प्रति बँक प्रति मालकी <strong>₹5,00,000 DICGC विमा मर्यादेत</strong> सुरक्षित राहते. विमा मर्यादा भरल्यावर बँकांवर मर्यादा येत असल्याने नेहमीच सर्वाधिक व्याजदर मिळू शकेल असे नाही.",
    riskPartialCompTitle: "📈 अंशतः धोका (जास्त परतावा) — परताव्याला प्राधान्य",
    riskPartialCompDesc: "जास्त परताव्यासाठी मजबूत CRISIL AA-/+ आणि सरकारी बँकांमध्ये मोठ्या ठेवी ठेवण्यास अनुमती देते. <strong>₹5,00,000 DICGC मर्यादे</strong>वरील रकमेवर अंशतः धोका असतो; कमकुवत बँका ₹5L मर्यादेत राहतात.",
    bankSplitAllDesc: "एफडी विभाजनासाठी सर्व पात्र आरबीआय बँका विचारात घेते.",
    bankSplitSelectedDesc: "एफडी विभाजन फक्त खाली तुम्ही निवडलेल्या बँकांपुरते मर्यादित ठेवते.",
    lblSplitOption: "बँक विभागणी पर्याय",
    split1: "1 बँकेत विभागा",
    split2: "2 बँकांमध्ये विभागा",
    split3: "3 बँकांमध्ये विभागा",
    split4: "4 बँकांमध्ये विभागा",
    split5: "5 बँकांमध्ये विभागा",
    splitAuto: "कितीही बँकांसह जास्तीत जास्त फायदा (शिफारस केलेले)",
    hintAutoJoint: "DICGC मर्यादेत शीर्ष आरबीआय बँका (प्रति बँक ₹10 लाखांपर्यंत) वापरते.",
    hintAutoSingle: "100% DICGC सुरक्षेसाठी शीर्ष आरबीआय बँका (₹5 लाख प्रति बँक) वापरते.",
    hintFixedN: "शीर्ष {n} बँकांमध्ये विभागणी (DICGC मर्यादा: ₹{cap} लाख).",
    ageEligible: "🎂 वय: {age} वर्षे | ज्येष्ठ नागरिक पात्र",
    ageResident: "🎂 वय: {age} वर्षे | सामान्य रहिवासी (< 60)",
    ageWarn: "⚠️ वय: {age} (< 60). ज्येष्ठ दरांसाठी वय ≥ 60 आवश्यक.",
    sec2Title: "2. तुमच्या मुदत ठेवी (FD)",
    sec2Subtitle: "एक्सेल फाइल अपलोड करा किंवा खाली थेट माहिती भरा",
    optUploadTitle: "📂 एक्सेल फाइल अपलोड करा",
    optUploadDesc: "असलेली फाइल अपलोड करा किंवा टेम्प्लेट डाउनलोड करा",
    optManualTitle: "✍️ अ‍ॅपमध्ये थेट माहिती भरा",
    optManualDesc: "स्क्रीनवर एक-एक FD तपशील जोडा",
    badgeReady: "✅ तयार",
    btnUploadFileShort: "📂 फाइल अपलोड",
    btnRemoveFile: "🗑️ काढून टाका",
    dropzoneHint: "<strong>\"एक्सेल फाइल अपलोड करा\" क्लिक करा</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 एक्सेल फाइल अपलोड करा",
    privacyLine: "🔒 100% खाजगी — खरे खाते क्रमांक देऊ नका.",
    manualPrivacyHint: "🔒 फक्त बँक, रक्कम, व्याज दर आणि तारखा भरा.",
    btnAddRow: "➕ नवीन ओळ जोडा",
    btnClearRows: "🗑️ सर्व साफ करा",
    thBank: "बँकेचे नाव<span class=\"th-subhint\">(जिथे तुमची सध्याची FD आहे)</span>",
    thAmount: "रक्कम (₹)<span class=\"th-subhint\">(तुमच्याकडे किती FD आहे)</span>",
    thInt: "व्याज %<span class=\"th-subhint\">(तुम्ही कोणत्या व्याज दराने FD बुक केली)</span>",
    thStart: "FD सुरू तारीख",
    thMat: "FD मुदत तारीख",
    thHolder: "FD खातेधारकाचे नाव",
    statFds: "नोंदवलेल्या FD",
    statPrincipal: "एकूण मुद्दल",
    statMatured: "मुदत संपलेल्या",
    btnRunOpt: "🚀 ऑप्टिमाइझ करा आणि चेकलिस्ट तयार करा",
    resReadyTitle: "✅ परिणाम तयार आहेत",
    btnDownloadPdf: "📥 PDF डाउनलोड करा",
    btnViewPdf: "👁️ PDF पहा",
    btnPrint: "🖨️ प्रिंट करा",
    kpiGainTitle: "निव्वळ अतिरिक्त नफा",
    kpiGainDesc: "दंड वजा केल्यानंतर",
    kpiCapTitle: "पुनर्गुंतवलेले भांडवल",
    kpiCapDesc: "शीर्ष आरबीआय बँकांमध्ये",
    kpiActTitle: "कारवाईयोग्य FD",
    kpiDicgcTitle: "DICGC सुरक्षा",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} मुदत पूर्ण • {switches} बदल",
    kpiDicgcSafe: "₹5 लाख बँक मर्यादेत",
    kpiDicgcOver: "₹5 लाख मर्यादेपेक्षा {amt} जास्त",
    kpiAlert: "इशारा",
    previewTitle: "📄 FD चेकलिस्ट पूर्वावलोकन",
    previewSubtitle: "'FD checklist.pdf' जतन, शेअर किंवा प्रिंट करण्यासाठी तयार",
    bottomActionsTitle: "तुम्हाला या अहवालाचे काय करायचे आहे?",
    bottomActionsSub: "PDF जतन करा, शेअर करा किंवा थेट प्रिंट करा",
    btnSaveReport: "💾 सेव्ह (Save)",
    btnShareReport: "📤 शेअर करा (Share)",
    btnPrintReport: "🖨️ प्रिंट (Print)",
    btnRulesToggle: "⚙️ गणना नियम आणि RBI निकष पहा",
    btnCopyRules: "📋 नियम कॉपी करा",
    btnDlRules: "💾 डाउनलोड (.md)",
    choiceModalTitle: "📂 एक्सेल फाइल अपलोड करा",
    choiceModalSub: "तयार फाइल अपलोड करायची की आधी टेम्प्लेट डाउनलोड करायचे निवडा",
    choiceOpt1Title: "तयार असलेली फाइल अपलोड करा",
    choiceOpt1Desc: "तुमच्या डिव्हाइसवरील Excel किंवा CSV फाइल निवडा",
    choiceOpt2Title: "टेम्प्लेट डाउनलोड करा, भरा आणि अपलोड करा",
    choiceOpt2Desc: "रिकामा टेम्प्लेट डाउनलोड करा, माहिती भरा आणि पुन्हा अपलोड करा",
    tplDoneTitle: "✅ टेम्प्लेट डाउनलोड झाले (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "फाइल उघडून FD तपशील भरा, जतन करा आणि खाली अपलोड करा.",
    btnUploadFilled: "📂 भरलेली एक्सेल अपलोड करा",
    btnFillLater: "नंतर भरा",
    pdfModalTitle: "📑 FD चेकलिस्ट — PDF पूर्वावलोकन",
    readyBanner: "तयार! तुमची FD चेकलिस्ट तयार करण्यासाठी खाली क्लिक करा.",
    completeBefore: "पुढे जाण्यापूर्वी पूर्ण करा:",
    repTitle: "एफडी ऑप्टिमायझेशन प्रोग्राम — {category} कृती यादी",
    repSubtitle: "कोणत्या FD कोठे हलवाव्यात (RBI बँका व DICGC सुरक्षा)",
    repBannerSummary: "{date} रोजी | {sec1Count} मुदत पूर्ण FD ({sec1Amt}) + {sec2Count} बदललेल्या FD ({sec2Amt}, +{gain} नफा) + {sec3Count} तपासणी ठेव",
    repSec1Title: "1. त्वरित पुनर्गुंतवणूक करा — {count} मुदत पूर्ण FD",
    repSec2PartTitle: "2. आत्ताच मोडून हलवा — {total} खात्रीशीर FD (भाग {part})",
    repSec2ContTitle: "2. आत्ताच मोडून हलवा (भाग {part}: उर्वरित {count})",
    repSec2SingleTitle: "2. आत्ताच मोडून हलवा — {total} खात्रीशीर FD",
    repSec3Title: "3. हलवण्यापूर्वी तपासा — {count} विशेष ठेव (SCSS शक्य)",
    repTotalPrincipal: "एकूण मुद्दल: {amt}",
    repPrincipalEstGain: "मुद्दल: {amt} | अंदाजे नफा: +{gain}",
    thRepFdNo: "FD क्र.",
    thRepBank: "सध्याची बँक",
    thRepAmt: "FD रक्कम",
    thRepStart: "सुरू तारीख",
    thRepMat: "मुदत तारीख",
    thRepActionMove: "नवीन बँक (DICGC-सुरक्षित)",
    thRepActionRec: "सुचवलेली कृती",
    thRepBenefit: "नवीन व्याज % व लाभ",
    thRepRateBenefit: "दर व लाभ",
    lblRow: "ओळ {row}",
    lblCurrent: "सध्या: {rate}%",
    lblPen: "दंड: {pen}%",
    lblTenure: "कालावधी: {tenure}",
    lblGain: "नफा: {gain}",
    lblGross: "(+{gross} एकूण)",
    lblJustification: "स्पष्टीकरण:",
    lblSave45k: "₹45,000 वाचवा",
    lblKeepIfScss: "(SCSS असल्यास ठेवा)",
    jointSuffix: " (जॉइंट)",
    repNotesTitle: "महत्त्वाच्या टिपा व नियम",
    note1Label: "1. अनुक्रमांक FD ID:",
    note1Desc: "तुमच्या अपलोड केलेल्या फाइलमधील ओळ क्रमांक थेट जोडलेले आहेत.",
    note2Label: "2. मुदत तारखा (*):",
    note2Desc: "* चिन्हांकित 1930/1931 टायपो तारखा 2030/2031 मध्ये दुरुस्त केल्या आहेत.",
    note3Label: "3. कायम ठेवलेल्या ({count}):",
    note3Desc: "मुदतपूर्व तोडल्यास तोटा किंवा ₹1,500 पेक्षा कमी नफा असलेल्या FD आणि लॉकर/बाँड कायम ठेवले आहेत.",
    note4Label: "4. DICGC ₹5 लाख मर्यादा:",
    note4Desc: "शीर्ष 44 RBI बँकांमध्ये प्रति खाते प्रकारासाठी ₹5,00,000 मर्यादा पाळली आहे.",
    repFooterSource: "एफडी ऑप्टिमायझेशन प्रोग्राम — {category} यादी | स्रोत: RBI टॉप-44 बँक निर्देशिका",
    repPageOf: "पृष्ठ {current} / {total}",
    justMatured: "{matDate} रोजी मुदत पूर्ण ({days} दिवस झाले), 0% दंड. {amt} शीर्ष RBI बँकांत ठेवल्यास +{gain} अतिरिक्त नफा व {safety}.",
    justSafetyFull: "₹5 लाख मर्यादेत 100% DICGC सुरक्षा",
    justSafetySplit: "निवडलेल्या बँक विभाजनानुसार वाटप",
    justSwitch: "{elapsed} दिवस पूर्ण; {remDays} दिवस ({remYrs} वर्षे) शिल्लक. {pen}% दंड ({penCost}) वजा जाता +{spread}% दरवाढीने +{gain} निव्वळ नफा.{splitNote}",
    justSplitAddon: " {count} भागांत विभागले: {details}.",
    justScssAction: "बंद करण्यापूर्वी SCSS आहे का ते तपासा (1.5% दंड = ₹45,000 तोटा).",
    justScssBody: "₹30,00,000 मुद्दल, 5 वर्षे कालावधी आणि 8.20% दर SCSS योजनेशी जुळतात.",
    emailAccountLine: "खाते: {mode} | {split}",
    emailNetGain: "निव्वळ अतिरिक्त नफा: +{gain}",
    emailTotalCap: "एकूण हलवलेले भांडवल: {amt}",
    emailRetained: "कायम ठेवलेल्या FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ऑप्टिमायझेशन प्रोग्राम"
  },
  gu: {
    appTitle: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ",
    appSubtitle: "ટોચની 44 RBI બેંકોમાં સ્માર્ટ ફિક્સ્ડ ડિપોઝિટ પ્લાનર",
    modalSubtitle: "સરળ અને સુરક્ષિત FD આયોજન",
    lblSelectLang: "🌐 ભાષા પસંદ કરો",
    btnDisclaimer: "⚖️ અસ્વીકરણ",
    btnViewBankRates: "📊 તાજેતરના બેંક વ્યાજ દરો",
    bankRatesTitle: "📊 તાજેતરના બેંક FD વ્યાજ દરો અને અપડેટ્સ",
    lblSort: "ક્રમ:",
    btnReset: "🔒 રીસેટ",
    modalWhatAppDoesHeading: "આ એપ તમારા માટે શું કરે છે",
    modalExactPoint1: "<strong>હાલની FD પર વધુ કમાણી કરો:</strong> સૌથી વધુ વ્યાજ આપતી બેંકો શોધવા માટે આ પ્રોગ્રામ વિશ્વસનીય વેબસાઇટ્સ પરથી લાઇવ દરો મેળવે છે અને મુદત પહેલાં તોડવાના દંડ પછી પણ બદલવાથી થતી તમારી ચોક્કસ વધારાની કમાણીના આંકડા બતાવે છે.",
    modalExactPoint2: "<strong>માત્ર RBI-નિયંત્રિત બેંકો:</strong> ભલામણ કરાયેલી દરેક બેંક ભારતીય રિઝર્વ બેંક (RBI) દ્વારા સંચાલિત છે.",
    modalExactPoint3: "<strong>તમારા પૈસાને વીમા સુરક્ષિત રાખે છે:</strong> મોટી FD ને બેંક દીઠ ₹5 લાખની અંદર રાખવાની સલાહ આપે છે; જો તે શક્ય ન હોય તો, DICGC નિયમો મુજબ ₹5 લાખ વીમા સુરક્ષિત રહે છે.",
    popupMainHeading: "તમારી હાલની ભારતીય બેંક ફિક્સ્ડ ડિપોઝિટ પર વધુ કમાઓ!",
    popupLeadQuestion: "<strong>શું તમારી હાલની FD તમને શ્રેષ્ઠ વ્યાજ આપી રહી છે? જાણી લો!</strong>",
    popupUploadIntro: "અમારા ડાઉનલોડ કરી શકાય તેવા એક્સેલ ટેમ્પલેટ દ્વારા અથવા જાતે જ તમારી હાલની FD વિગતો (FD એકાઉન્ટ નંબર વિના) અપલોડ કરો. <strong>તમારી સુરક્ષા માટે, FD એકાઉન્ટ નંબર જરૂરી નથી.</strong>",
    popupOptimizerLead: "અમારું સ્માર્ટ FD ઓપ્ટિમાઇઝર તમને મદદ કરે છે:",
    popupBullet1: "<strong>વધુ સારા વ્યાજ દરો શોધો:</strong> RBI દ્વારા નિયંત્રિત વધુ વ્યાજ આપતી ભારતીય બેંકો શોધી આપે છે.",
    popupBullet2: "<strong>FD તોડતા પહેલા તપાસો:</strong> સમય પહેલા બંધ કરવાના દંડ પછી પણ તમારી FD બીજી બેંકમાં ખસેડવી ફાયદાકારક છે કે નહીં તેની ગણતરી કરે છે.",
    popupBullet3: "<strong>તમારો ચોક્કસ નફો કે નુકસાન જાણો:</strong> દંડ બાદ કર્યા પછી તમને કેટલું વધારાનું વ્યાજ મળશે કે ઘટશે તે બરાબર બતાવે છે.",
    popupBullet4: "<strong>ચાલુ રાખવું કે બદલવું તે માર્ગદર્શન:</strong> હાલની FD ચાલુ રાખવી કે બીજી બેંકમાં ખસેડવી તે નક્કી કરવામાં મદદ કરે છે.",
    popupBullet5: "<strong>સુરક્ષા ધ્યાનમાં રાખો:</strong> લાગુ પડતી ₹5 લાખની DICGC ડિપોઝિટ વીમા મર્યાદા અને બેંક સુરક્ષા પરિબળોને ધ્યાનમાં લે છે.",
    popupPrivacyHeading: "તમારી ગોપનીયતા. તમારા પૈસા. તમારો નિર્ણય.",
    popupPrivacy1: "કોઈ FD એકાઉન્ટ નંબર, બેંક પાસવર્ડ કે લોગિન વિગતો જરૂરી નથી.",
    popupPrivacy2: "તમારી વિગતો ફક્ત વિશ્લેષણ અને ભલામણો માટે જ વપરાય છે.",
    popupPrivacy3: "આ એપ્લિકેશન તમારી FD તોડતી નથી, ટ્રાન્સફર કરતી નથી કે તમારા પૈસા ખસેડતી નથી.",
    popupPrivacy4: "તે ફક્ત માર્ગદર્શન આપે છે. <strong>અંતિમ નિર્ણય સંપૂર્ણપણે તમારો જ છે.</strong>",
    popupVerifyHeading: "મહત્વપૂર્ણ: પગલું ભરતા પહેલા ચકાસો",
    popupVerifyP1: "તમારી હાલની FD તોડતા પહેલા કે બીજી બેંકમાં પૈસા ટ્રાન્સફર કરતા પહેલા, <strong>તમારે સંબંધિત બેંકો પાસેથી સીધા જ લાગુ વ્યાજ દરો, પ્રિમેચ્યોર ક્લોઝર પેનલ્ટી અને અન્ય શરતોની સ્વતંત્ર રીતે ખાતરી કરવી આવશ્યક છે.</strong>",
    popupVerifyP2: "વિગતો ચકાસીને પૂર્ણ સંતોષ થયા પછી જ FD બદલવાની પ્રક્રિયા આગળ વધારો.",
    popupDisclaimerHeading: "અસ્વીકરણ (Disclaimer)",
    popupDisclaimerP1: "આ એપ્લિકેશન માત્ર સરખામણીના હેતુ માટે માહિતી અને માર્ગદર્શન પૂરું પાડે છે. તે વળતરની ખાતરી આપતી નથી અને તેની ભલામણોના આધારે લેવાયેલા નિર્ણયોથી થતી કોઈપણ ટેકનિકલ ખામી, ગણતરીની ભૂલો, નાણાકીય નુકસાન કે અન્ય નુકસાનની જવાબદારી લેતી નથી. બધા નિર્ણયો અને વ્યવહારો સંપૂર્ણપણે તમારી જવાબદારી છે.",
    popupDisclaimerP2: "<strong>તમારી હાલની FD આંધળુકિયા કરીને તોડશો નહીં. પહેલા ગણતરી કરો, બેંક સાથે ચકાસો, સરખાવો અને પછી નિર્ણય લો!</strong>",
    popupTagline: "<em>મનની શાંતિ સાથે, તમારા પૈસાને વધુ મહેનત કરાવો.</em>",
    simpleHeading: "💡 આ એપ શું કરે છે (સરળ શબ્દોમાં)",
    welcomeHeadline: "તમારી FD પર સુરક્ષિત રીતે વધુ વ્યાજ મેળવો.",
    simpleText: "અમારું એક્સેલ ટેમ્પલેટ અપલોડ કરો અથવા નીચે FD વિગતો ભરો — આ એપ સૌથી વધુ વ્યાજ અને મજબૂતી ધરાવતી બેંકો પસંદ કરીને ₹5 લાખની સરકારી વીમા મર્યાદામાં રકમ વહેંચે છે.",
    simplePoint1: "<strong>હાલની FD પર વધુ કમાણી કરો:</strong> સૌથી વધુ વ્યાજ આપતી બેંકો શોધવા માટે આ પ્રોગ્રામ વિશ્વસનીય વેબસાઇટ્સ પરથી લાઇવ દરો મેળવે છે અને મુદત પહેલાં તોડવાના દંડ પછી પણ થતી ચોક્કસ વધારાની કમાણી બતાવે છે.",
    simplePoint2: "<strong>માત્ર RBI-નિયંત્રિત બેંકો:</strong> ભલામણ કરાયેલી દરેક બેંક ભારતીય રિઝર્વ બેંક (RBI) દ્વારા નિયંત્રિત છે.",
    simplePoint3: "<strong>તમારા પૈસાને વીમા સુરક્ષિત રાખે છે:</strong> મોટી FD બેંક દીઠ ₹5 લાખની અંદર રાખવાની સલાહ આપે છે; શક્ય ન હોય તો ₹5 લાખ વીમા સુરક્ષિત રહે છે.",
    legalEdu: "<strong>શૈક્ષણિક માર્ગદર્શન:</strong> પરિણામો માત્ર માર્ગદર્શન માટે છે.",
    legalPrivacy: "<strong>100% ખાનગી:</strong> સાચા બેંક ખાતા નંબર ક્યારેય દાખલ કરશો નહીં.",
    chkAcceptLabel: "મેં ઉપરની ચકાસણીની જરૂરિયાત અને અસ્વીકરણ વાંચ્યું અને સ્વીકાર્યું છે, અને મારા નિર્ણયોની સંપૂર્ણ જવાબદારી લઉં છું.",
    footerLocalNote: "🔒 તમારા બ્રાઉઝરમાં 100% સુરક્ષિત",
    btnCheckToStart: "🔒 શરૂ કરવા માટે ઉપરનું બોક્સ ટીક કરો",
    btnStartOptimizing: "✓ શરૂ કરો",
    sec1Title: "1. રોકાણકારની વિગતો અને ખાતાનો પ્રકાર",
    sec1Subtitle: "FD શ્રેણી, સિંગલ કે જોઈન્ટ ખાતું અને બેંકોની સંખ્યા પસંદ કરો",
    lblCategory: "FD શ્રેણી",
    catSelectPlaceholder: "-- FD શ્રેણી પસંદ કરો --",
    gateCompleteSec1Title: "🔒 વિભાગ 2 પર જતા પહેલા વિભાગ 1 યોગ્ય રીતે પૂર્ણ કરો:",
    errSelectCategory: "વિભાગ 1 માં FD શ્રેણી પસંદ કરો.",
    errSelectAccountMode: "વિભાગ 1 માં સિંગલ અથવા જોઈન્ટ ખાતાનો પ્રકાર પસંદ કરો.",
    catSenior: "સીનિયર સિટિઝન FD (60+ વર્ષ)",
    catResident: "સામાન્ય FD (< 60 વર્ષ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE કરમુક્ત)",
    lblDob: "જન્મ તારીખ",
    lblInvestorName: "રોકાણકારનું નામ",
    lblAccountMode: "ખાતાનો પ્રકાર",
    optSingleTitle: "👤 સિંગલ ખાતું",
    optSingleDesc: "બેંક દીઠ ₹5 લાખ DICGC મર્યાદા",
    optJointTitle: "👥 જોઈન્ટ ખાતું",
    optJointDesc: "બેંક દીઠ ₹10 લાખ સુધી સુરક્ષા",
    lblRiskPreference: "સુરક્ષા અને વળતર પસંદગી",
    optRiskSafeTitle: "🛡️ 100% DICGC સુરક્ષિત",
    optRiskSafeDesc: "દરેક બેંકમાં સક્રિય ખાતાધારક દીઠ કડક ₹5 લાખ મર્યાદા (₹0 વીમા રહિત જોખમ)",
    optRiskPartialTitle: "📈 આંશિક જોખમ (વધુ વળતર)",
    optRiskPartialDesc: "મજબૂત SFBમાં ₹7.5L, ખાનગી બેંકોમાં ₹9L અને સરકારી બેંકોમાં અમર્યાદિત (ઓછા રેટિંગવાળી બેંકો ₹5L મર્યાદામાં)",
    sec3Subtitle: "સંપૂર્ણ DICGC વીમા સુરક્ષા અથવા વધુ વ્યાજ વળતરમાંથી પસંદ કરો",
    lblJointCount: "કેટલા સંયુક્ત ખાતેદારો?",
    thCurrentFdGroup: "વર્તમાન FD વિગતો",
    thNewFdGroup: "નવી FD વહેંચણી અને પેઆઉટ",
    thPayoutFreq: "વ્યાજ ચુકવણી આવર્તન",
    bankSplitTitle: "🏦 FD વહેંચણી – બેંક પસંદગી",
    bankSplitSub: "બધી યોગ્ય બેંકો ધ્યાનમાં લેવી કે માત્ર તમે પસંદ કરેલી બેંકો રાખવી તે પસંદ કરો.",
    bankSplitAllTitle: "🌐 બધી બેંકો",
    bankSplitSelectedTitle: "☑️ પસંદ કરેલી બેંકો",
    lblReportView: "રિપોર્ટ દૃશ્ય:",
    btnSimpleReport: "સરળ રિપોર્ટ",
    btnDetailedReport: "વિગતવાર રિપોર્ટ",
    riskSafeCompTitle: "🛡️ 100% DICGC સુરક્ષિત — પ્રથમ સુરક્ષા",
    riskSafeCompDesc: "તમારી સંપૂર્ણ પાત્ર રકમ બેંક દીઠ <strong>₹5,00,000 DICGC વીમા મર્યાદા</strong>માં સુરિત રહે છે. વીમા મર્યાદા ભરાઈ જતાં બેંકો પર મર્યાદા લાગુ પડે છે, તેથી હંમેશા બજારનો સૌથી ઊંચો દર ન પણ મળે.",
    riskPartialCompTitle: "📈 આંશિક જોખમ (વધુ વળતર) — પ્રથમ વળતર",
    riskPartialCompDesc: "વધુ વળતર માટે મજબૂત CRISIL AA-/+ અને સરકારી બેંકોમાં મોટી ડિપોઝિટની મંજૂરી આપે છે. <strong>₹5,00,000 DICGC મર્યાદા</strong>થી વધુ રકમ પર આંશિક જોખમ રહે છે; નબળી બેંકો ₹5L મર્યાદામાં રહે છે.",
    bankSplitAllDesc: "FD વહેંચણી માટે તમામ પાત્ર RBI બેંકોને ધ્યાનમાં લે છે.",
    bankSplitSelectedDesc: "FD વહેંચણીને ફક્ત નીચે પસંદ કરેલી બેંકો સુધી મર્યાદિત રાખે છે.",
    lblSplitOption: "બેંક વિભાજન વિકલ્પ",
    split1: "1 બેંકમાં વહેંચો",
    split2: "2 બેંકોમાં વહેંચો",
    split3: "3 બેંકોમાં વહેંચો",
    split4: "4 બેંકોમાં વહેંચો",
    split5: "5 બેંકોમાં વહેંચો",
    splitAuto: "કોઈપણ સંખ્યાની બેંકો સાથે મહત્તમ લાભ (ભલામણ કરેલ)",
    hintAutoJoint: "DICGC મર્યાદામાં ટોચની RBI બેંકો (₹10L સુધી) વાપરે છે.",
    hintAutoSingle: "100% DICGC સુરક્ષા માટે ટોચની RBI બેંકો (₹5L સુધી) વાપરે છે.",
    hintFixedN: "ટોચની {n} બેંકોમાં વહેંચે છે (DICGC મર્યાદા: ₹{cap} લાખ).",
    ageEligible: "🎂 ઉંમર: {age} વર્ષ | સીનિયર સિટિઝન પાત્ર",
    ageResident: "🎂 ઉંમર: {age} વર્ષ | સામાન્ય (< 60)",
    ageWarn: "⚠️ ઉંમર: {age} (< 60). સીનિયર દર માટે ≥ 60 જરૂરી.",
    sec2Title: "2. તમારી ફિક્સ્ડ ડિપોઝિટ",
    sec2Subtitle: "એક્સેલ ફાઇલ અપલોડ કરો અથવા નીચે સીધી એન્ટ્રી કરો",
    optUploadTitle: "📂 એક્સેલ ફાઇલ અપલોડ કરો",
    optUploadDesc: "ફાઇલ અપલોડ કરો અથવા ટેમ્પલેટ ડાઉનલોડ કરો",
    optManualTitle: "✍️ એપમાં સીધી એન્ટ્રી કરો",
    optManualDesc: "સ્ક્રીન પર FD વિગતો ઉમેરો",
    badgeReady: "✅ તૈયાર",
    btnUploadFileShort: "📂 ફાઇલ અપલોડ",
    btnRemoveFile: "🗑️ દૂર કરો",
    dropzoneHint: "<strong>\"એક્સેલ ફાઇલ અપલોડ કરો\" ક્લિક કરો</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 એક્સેલ ફાઇલ અપલોડ કરો",
    privacyLine: "🔒 100% ખાનગી — સાચા ખાતા નંબર આપશો નહીં.",
    manualPrivacyHint: "🔒 બેંક, રકમ, વ્યાજ અને તારીખો જ દાખલ કરો.",
    btnAddRow: "➕ નવી લાઇન",
    btnClearRows: "🗑️ બધું સાફ કરો",
    thBank: "બેંકનું નામ<span class=\"th-subhint\">(જ્યાં હાલમાં તમારી FD છે)</span>",
    thAmount: "રકમ (₹)<span class=\"th-subhint\">(તમારી પાસે કેટલી FD છે)</span>",
    thInt: "વ્યાજ %<span class=\"th-subhint\">(તમે કયા વ્યાજ ટકાવારીએ FD બુક કરી)</span>",
    thStart: "FD શરૂઆત તારીખ",
    thMat: "FD પાકતી તારીખ",
    thHolder: "FD ખાતેદારનું નામ",
    statFds: "દાખલ FD",
    statPrincipal: "કુલ મુદ્દલ",
    statMatured: "પાકી ગયેલ",
    btnRunOpt: "🚀 ઓપ્ટિમાઇઝ કરો અને ચેકલિસ્ટ બનાવો",
    resReadyTitle: "✅ પરિણામો તૈયાર છે",
    btnDownloadPdf: "📥 PDF ડાઉનલોડ",
    btnViewPdf: "👁️ PDF જુઓ",
    btnPrint: "🖨️ પ્રિન્ટ",
    kpiGainTitle: "ચોખ્ખો વધારાનો નફો",
    kpiGainDesc: "દંડ બાદ કર્યા પછી",
    kpiCapTitle: "ફેરબદલ કરેલ મૂડી",
    kpiCapDesc: "ટોચની RBI બેંકોમાં",
    kpiActTitle: "કાર્યવાહી યોગ્ય FD",
    kpiDicgcTitle: "DICGC સુરક્ષા",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} પાકી ગયેલ • {switches} ફેરફાર",
    kpiDicgcSafe: "₹5L બેંક મર્યાદામાં",
    kpiDicgcOver: "₹5L મર્યાદાથી {amt} વધુ",
    kpiAlert: "ચેતવણી",
    previewTitle: "📄 FD ચેકલિસ્ટ પૂર્વાવલોકન",
    previewSubtitle: "'FD checklist.pdf' તરીકે સાચવવા, ઈમેલ કે પ્રિન્ટ કરવા તૈયાર",
    bottomActionsTitle: "તમે આ રિપોર્ટનું શું કરવા માંગો છો?",
    bottomActionsSub: "PDF સાચવો, ઈમેલ મોકલો અથવા પ્રિન્ટ કરો",
    btnSaveReport: "💾 સેવ (Save)",
    btnShareReport: "📤 શેર કરો (Share)",
    btnPrintReport: "🖨️ પ્રિન્ટ (Print)",
    btnRulesToggle: "⚙️ ગણતરીના નિયમો અને RBI માપદંડો",
    btnCopyRules: "📋 કોપી",
    btnDlRules: "💾 ડાઉનલોડ (.md)",
    choiceModalTitle: "📂 એક્સેલ ફાઇલ અપલોડ",
    choiceModalSub: "હાલની ફાઇલ અપલોડ કરવી કે ટેમ્પલેટ ડાઉનલોડ કરવું તે પસંદ કરો",
    choiceOpt1Title: "હાલની ફાઇલ અપલોડ કરો",
    choiceOpt1Desc: "તમારા ડિવાઇસમાંથી Excel કે CSV ફાઇલ પસંદ કરો",
    choiceOpt2Title: "ટેમ્પલેટ ડાઉનલોડ કરો, ભરો અને અપલોડ કરો",
    choiceOpt2Desc: "ખાલી ટેમ્પલેટ ડાઉનલોડ કરી વિગતો ભરી અપલોડ કરો",
    tplDoneTitle: "✅ ટેમ્પલેટ ડાઉનલોડ થઈ ગયું (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ફાઇલમાં FD વિગતો ભરીને નીચે અપલોડ કરો.",
    btnUploadFilled: "📂 ભરેલી એક્સેલ અપલોડ કરો",
    btnFillLater: "પછીથી",
    pdfModalTitle: "📑 FD ચેકલિસ્ટ — PDF પૂર્વાવલોકન",
    readyBanner: "તૈયાર! ચેકલિસ્ટ બનાવવા નીચે ક્લિક કરો.",
    completeBefore: "આગળ વધતા પહેલા પૂર્ણ કરો:",
    repTitle: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ — {category} એક્શન ચેકલિસ્ટ",
    repSubtitle: "કઈ FD ક્યાં ખસેડવી (RBI બેંકો અને DICGC સુરક્ષા)",
    repBannerSummary: "{date} સુધીમાં | {sec1Count} પાકેલ FD ({sec1Amt}) + {sec2Count} ફેરફાર FD ({sec2Amt}, +{gain} નફો) + {sec3Count} ચકાસણી",
    repSec1Title: "1. તરત જ પુનઃરોકાણ કરો — {count} પાકી ગયેલ FD",
    repSec2PartTitle: "2. અત્યારે જ તોડીને ખસેડો — {total} FD (ભાગ {part})",
    repSec2ContTitle: "2. અત્યારે જ તોડીને ખસેડો (ભાગ {part}: બાકી {count})",
    repSec2SingleTitle: "2. અત્યારે જ તોડીને ખસેડો — {total} FD",
    repSec3Title: "3. ખસેડતા પહેલા ચકાસો — {count} ખાસ થાપણ (SCSS)",
    repTotalPrincipal: "કુલ મુદ્દલ: {amt}",
    repPrincipalEstGain: "મુદ્દલ: {amt} | અંદાજિત નફો: +{gain}",
    thRepFdNo: "FD નં.",
    thRepBank: "હાલની બેંક",
    thRepAmt: "FD રકમ",
    thRepStart: "શરૂઆત તારીખ",
    thRepMat: "પાકતી તારીખ",
    thRepActionMove: "નવી બેંક (DICGC-સુરક્ષિત)",
    thRepActionRec: "સૂચવેલ પગલું",
    thRepBenefit: "નવું વ્યાજ % અને લાભ",
    thRepRateBenefit: "દર અને લાભ",
    lblRow: "હરોળ {row}",
    lblCurrent: "હાલ: {rate}%",
    lblPen: "દંડ: {pen}%",
    lblTenure: "મુદત: {tenure}",
    lblGain: "નફો: {gain}",
    lblGross: "(+{gross} કુલ)",
    lblJustification: "કારણ:",
    lblSave45k: "₹45,000 બચાવો",
    lblKeepIfScss: "(SCSS હોય તો રાખો)",
    jointSuffix: " (જોઈન્ટ)",
    repNotesTitle: "મહત્વની નોંધો અને નિયમો",
    note1Label: "1. ક્રમિક FD ID:",
    note1Desc: "તમારી એક્સેલ ફાઇલના હરોળ નંબર સીધા જોડાયેલા છે.",
    note2Label: "2. પાકતી તારીખ (*):",
    note2Desc: "* નિશાનીવાળી 1930/1931 તારીખો સુધારીને 2030/2031 કરવામાં આવી છે.",
    note3Label: "3. જાળવી રાખેલ ({count}):",
    note3Desc: "નુકસાન કે ₹1,500 થી ઓછા નફાવાળી FD અને લોકર/બોન્ડ જાળવી રાખવામાં આવ્યા છે.",
    note4Label: "4. DICGC ₹5 લાખ મર્યાદા:",
    note4Desc: "ટોચની 44 RBI બેંકોમાં પ્રતિ ખાતા પ્રકાર ₹5,00,000 મર્યાદા જાળવવામાં આવી છે.",
    repFooterSource: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ — {category} ચેકલિસ્ટ | સ્ત્રોત: RBI ટોપ-44 બેંક યાદી",
    repPageOf: "પાનું {current} / {total}",
    justMatured: "{matDate} ના રોજ પાકી ({days} દિવસ થયા), 0% દંડ. {amt} નું પુનઃરોકાણ કરવાથી +{gain} વધુ નફો અને {safety}.",
    justSafetyFull: "₹5 લાખ મર્યાદામાં 100% DICGC સુરક્ષા",
    justSafetySplit: "પસંદ કરેલ બેંક વિભાજન મુજબ ફાળવણી",
    justSwitch: "{elapsed} દિવસ પૂરા; {remDays} દિવસ ({remYrs} વર્ષ) બાકી. {pen}% દંડ ({penCost}) છતાં +{spread}% વધારાથી +{gain} ચોખ્ખો નફો.{splitNote}",
    justSplitAddon: " {count} ભાગમાં વહેંચેલ: {details}.",
    justScssAction: "બંધ કરતા પહેલા SCSS છે કે કેમ તે ચકાસો (1.5% દંડ = ₹45,000 નુકસાન).",
    justScssBody: "₹30,00,000 મુદ્દલ, 5 વર્ષની મુદત અને 8.20% દર SCSS સાથે મેળ ખાય છે.",
    emailAccountLine: "ખાતું: {mode} | {split}",
    emailNetGain: "ચોખ્ખો વધારાનો નફો: +{gain}",
    emailTotalCap: "કુલ ફેરબદલ મૂડી: {amt}",
    emailRetained: "જાળવેલ FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ"
  },
  bn: {
    appTitle: "FD অপ্টিমাইজেশন প্রোগ্রাম",
    appSubtitle: "৩০টি শীর্ষ RBI তফসিলি ব্যাংকে স্মার্ট ফিক্সড ডিপোজিট প্ল্যানার",
    modalSubtitle: "সহজ ও নিরাপদ ফিক্সড ডিপোজিট পরিকল্পনা",
    lblSelectLang: "🌐 ভাষা নির্বাচন করুন",
    btnDisclaimer: "⚖️ দায়বদ্ধতা",
    btnViewBankRates: "📊 সর্বশেষ ব্যাংক সুদের হার",
    bankRatesTitle: "📊 সর্বশেষ ব্যাংক FD সুদের হার ও আপডেট",
    lblSort: "সাজান:",
    btnReset: "🔒 রিসেট",
    modalWhatAppDoesHeading: "এই অ্যাপটি আপনার জন্য কী করে",
    modalExactPoint1: "<strong>বিদ্যমান FD-তে আরও বেশি আয় করুন:</strong> সর্বাধিক সুদ প্রদানকারী ব্যাংকগুলি খুঁজে পেতে এই প্রোগ্রামটি নির্ভরযোগ্য ওয়েবসাইট থেকে লাইভ রেট সংগ্রহ করে এবং সময়ের আগে ভাঙার জরিমানা বাদ দিয়েও ব্যাংক পরিবর্তন করলে আপনার সঠিক অতিরিক্ত আয়ের হিসাব দেখায়।",
    modalExactPoint2: "<strong>শুধুমাত্র RBI-নিয়ন্ত্রিত ব্যাংক:</strong> সুপারিশকৃত প্রতিটি ব্যাংকই ভারতীয় রিজার্ভ ব্যাংক (RBI) দ্বারা পরিচালিত।",
    modalExactPoint3: "<strong>আপনার অর্থ বীমাকৃত রাখে:</strong> বড় FD প্রতি ব্যাংকে ₹5 লক্ষের নিচে রাখার পরামর্শ দেয়; তা সম্ভব না হলে, DICGC নিয়ম অনুযায়ী ₹5 লক্ষ বীমাকৃত থাকে।",
    popupMainHeading: "আপনার বর্তমান ভারতীয় ব্যাংকের ফিক্সড ডিপোজিটে আরও বেশি আয় করুন!",
    popupLeadQuestion: "<strong>আপনার বর্তমান FD কি আপনাকে সেরা সুদ দিচ্ছে? জেনে নিন!</strong>",
    popupUploadIntro: "আমাদের ডাউনলোডযোগ্য এক্সেল টেমপ্লেট ব্যবহার করে বা নিজে হাতে আপনার বর্তমান FD বিবরণ (FD অ্যাকাউন্ট নম্বর ছাড়াই) আপলোড করুন। <strong>আপনার নিরাপত্তার জন্য, FD অ্যাকাউন্ট নম্বরের প্রয়োজন নেই।</strong>",
    popupOptimizerLead: "আমাদের স্মার্ট FD অপ্টিমাইজার আপনাকে সাহায্য করে:",
    popupBullet1: "<strong>সেরা সুদের হার খুঁজুন:</strong> RBI দ্বারা নিয়ন্ত্রিত বেশি সুদ প্রদানকারী ভারতীয় ব্যাংকগুলো চিহ্নিত করে।",
    popupBullet2: "<strong>FD ভাঙার আগে যাচাই করুন:</strong> সময়ের আগে বন্ধ করার জরিমানার পরও অন্য ব্যাংকে FD সরানো লাভজনক কি না তা হিসাব করে।",
    popupBullet3: "<strong>সঠিক লাভ বা ক্ষতি জানুন:</strong> জরিমানা বাদ দেওয়ার পর আপনি ঠিক কত অতিরিক্ত সুদ পাবেন বা হারাবেন তা দেখায়।",
    popupBullet4: "<strong>রাখবেন নাকি সরাবেন নির্দেশনা:</strong> বর্তমান FD চালু রাখবেন নাকি অন্য ব্যাংকে নেবেন তা সিদ্ধান্ত নিতে সাহায্য করে।",
    popupBullet5: "<strong>নিরাপত্তা বিবেচনা করুন:</strong> প্রযোজ্য ₹৫ লক্ষ DICGC আমানত বীমা সীমা এবং ব্যাংকের নিরাপত্তার দিকগুলো হিসাব করে।",
    popupPrivacyHeading: "আপনার গোপনীয়তা। আপনার টাকা। আপনার সিদ্ধান্ত।",
    popupPrivacy1: "কোনো FD অ্যাকাউন্ট নম্বর, ব্যাংক পাসওয়ার্ড বা লগইন তথ্যের প্রয়োজন নেই।",
    popupPrivacy2: "আপনার তথ্য শুধুমাত্র বিশ্লেষণ ও পরামর্শের জন্য ব্যবহৃত হয়।",
    popupPrivacy3: "এই অ্যাপ্লিকেশন আপনার FD ভাঙে না, স্থানান্তর করে না বা আপনার টাকা সরায় না।",
    popupPrivacy4: "এটি কেবল দিকনির্দেশনা দেয়। <strong>চূড়ান্ত সিদ্ধান্ত সম্পূর্ণ আপনার।</strong>",
    popupVerifyHeading: "গুরুত্বপূর্ণ: পদক্ষেপ নেওয়ার আগে যাচাই করুন",
    popupVerifyP1: "আপনার বর্তমান FD ভাঙার বা অন্য ব্যাংকে টাকা পাঠানোর আগে, <strong>সংশ্লিষ্ট ব্যাংকগুলোর কাছ থেকে সরাসরি প্রযোজ্য সুদের হার, সময়ের আগে ভাঙার জরিমানা এবং অন্যান্য শর্তাবলি নিশ্চিত হয়ে নিন।</strong>",
    popupVerifyP2: "সব তথ্য যাচাই করে সম্পূর্ণ সন্তুষ্ট হওয়ার পরই FD পরিবর্তন করুন।",
    popupDisclaimerHeading: "দায়বদ্ধতা ঘোষণা (Disclaimer)",
    popupDisclaimerP1: "এই অ্যাপ্লিকেশন শুধুমাত্র তুলনার উদ্দেশ্যে তথ্য ও নির্দেশনা প্রদান করে। এটি মুনাফার নিশ্চয়তা দেয় না এবং এর সুপারিশের ভিত্তিতে নেওয়া সিদ্ধান্তের ফলে কোনো প্রযুক্তিগত ত্রুটি, হিসাবের ভুল, আর্থিক ক্ষতি বা অন্যান্য ক্ষয়ক্ষতির দায়ভার গ্রহণ করে না। সমস্ত সিদ্ধান্ত ও লেনদেন সম্পূর্ণ আপনার দায়িত্বে।",
    popupDisclaimerP2: "<strong>অন্ধভাবে আপনার বর্তমান FD ভাঙবেন না। আগে হিসাব করুন, ব্যাংকে যাচাই করুন, তুলনা করুন এবং তারপর সিদ্ধান্ত নিন!</strong>",
    popupTagline: "<em>মনের শান্তি নিয়ে, আপনার টাকাকে আরও কঠোর পরিশ্রম করান।</em>",
    simpleHeading: "💡 এই অ্যাপটি কী করে (সহজ কথায়)",
    welcomeHeadline: "নিশ্চিন্তে আপনার ফিক্সড ডিপোজিটে আরও বেশি সুদ পান।",
    simpleText: "আমাদের এক্সেল টেমপ্লেট আপলোড করুন বা নিচে আপনার FD বিবরণ লিখুন — এই অ্যাপটি সেরা ও নিরাপদ ব্যাংক বেছে নিয়ে ₹৫ লক্ষ সরকারি বীমা সীমার মধ্যে টাকা ভাগ করে দেয়।",
    simplePoint1: "<strong>বিদ্যমান FD-তে বেশি আয় করুন:</strong> সর্বোচ্চ সুদ প্রদানকারী ব্যাংক খুঁজতে এই প্রোগ্রাম বিশ্বস্ত ওয়েবসাইট থেকে লাইভ রেট সংগ্রহ করে এবং সময়ের আগে ভাঙার জরিমানার পরও সঠিক অতিরিক্ত আয় দেখায়।",
    simplePoint2: "<strong>শুধুমাত্র RBI-নিয়ন্ত্রিত ব্যাংক:</strong> সুপারিশকৃত প্রতিটি ব্যাংক ভারতীয় রিজার্ভ ব্যাংক (RBI) দ্বারা পরিচালিত।",
    simplePoint3: "<strong>আপনার অর্থ বীমাকৃত রাখে:</strong> বড় FD প্রতি ব্যাংকে ₹৫ লক্ষের নিচে রাখার পরামর্শ দেয়; সম্ভব না হলে ₹৫ লক্ষ বীমাকৃত থাকে।",
    legalEdu: "<strong>শিক্ষামূলক নির্দেশিকা:</strong> ফলাফল শুধুমাত্র দিকনির্দেশনার জন্য।",
    legalPrivacy: "<strong>১০০% ব্যক্তিগত:</strong> আসল ব্যাংক অ্যাকাউন্ট নম্বর দেবেন না।",
    chkAcceptLabel: "আমি উপরের যাচাইকরণের শর্ত ও দায়বদ্ধতা ঘোষণা পড়েছি এবং মেনে নিচ্ছি, এবং আমার সিদ্ধান্তের সম্পূর্ণ দায়িত্ব নিচ্ছি।",
    footerLocalNote: "🔒 আপনার ব্রাউজারে ১০০% নিরাপদ",
    btnCheckToStart: "🔒 শুরু করতে উপরের বক্সে টিক দিন",
    btnStartOptimizing: "✓ শুরু করুন",
    sec1Title: "1. বিনিয়োগকারীর তথ্য ও অ্যাকাউন্ট মোড",
    sec1Subtitle: "FD বিভাগ, সিঙ্গেল বা জয়েন্ট অ্যাকাউন্ট ও ব্যাংকের সংখ্যা নির্বাচন করুন",
    lblCategory: "FD বিভাগ",
    catSelectPlaceholder: "-- FD বিভাগ নির্বাচন করুন --",
    gateCompleteSec1Title: "🔒 ধাপ ২-এ যাওয়ার আগে ধাপ ১ সঠিকভাবে সম্পূর্ণ করুন:",
    errSelectCategory: "ধাপ ১-এ একটি FD বিভাগ নির্বাচন করুন।",
    errSelectAccountMode: "ধাপ ১-এ একক বা যৌথ অ্যাকাউন্ট মোড নির্বাচন করুন।",
    catSenior: "সিনিয়র সিটিজেন FD (৬০+ বছর)",
    catResident: "সাধারণ FD (< ৬০ বছর)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE করমুক্ত)",
    lblDob: "জন্ম তারিখ",
    lblInvestorName: "বিনিয়োগকারীর নাম",
    lblAccountMode: "অ্যাকাউন্ট মোড",
    optSingleTitle: "👤 সিঙ্গেল অ্যাকাউন্ট",
    optSingleDesc: "প্রতি ব্যাংকে ₹৫ লক্ষ DICGC সীমা",
    optJointTitle: "👥 জয়েন্ট অ্যাকাউন্ট",
    optJointDesc: "প্রতি ব্যাংকে ₹১০ লক্ষ পর্যন্ত বীমা",
    lblRiskPreference: "নিরাপত্তা ও মুনাফা পছন্দ",
    optRiskSafeTitle: "🛡️ ১০০% DICGC নিরাপদ",
    optRiskSafeDesc: "প্রতি ব্যাংকে প্রতি সক্রিয় গ্রাহকের জন্য কঠোর ₹৫ লক্ষ সীমা (₹০ অ-বীমাকৃত ঝুঁকি)",
    optRiskPartialTitle: "📈 আংশিক ঝুঁকি (উচ্চতর আয়)",
    optRiskPartialDesc: "শক্তিশালী SFB-তে ₹৭.৫L, বেসরকারি ব্যাংকে ₹৯L ও রাষ্ট্রায়ত্ত ব্যাংকে সীমাহীন (দুর্বল ব্যাংক ₹৫L সীমায়)",
    sec3Subtitle: "সম্পূর্ণ DICGC বীমা নিরাপত্তা অথবা উচ্চতর সুদের মুনাফার মধ্যে বেছে নিন",
    lblJointCount: "কতজন যৌথ অ্যাকাউন্টধারী?",
    thCurrentFdGroup: "বর্তমান FD বিবরণ",
    thNewFdGroup: "নতুন FD বিভাজন ও পেআউট",
    thPayoutFreq: "সুদ প্রদানের সময়কাল",
    bankSplitTitle: "🏦 FD বিভাজন – ব্যাংক নির্বাচন",
    bankSplitSub: "সকল যোগ্য ব্যাংক নাকি শুধুমাত্র আপনার নির্বাচিত ব্যাংক বিবেচনা করা হবে তা বেছে নিন।",
    bankSplitAllTitle: "🌐 সব ব্যাংক",
    bankSplitSelectedTitle: "☑️ নির্বাচিত ব্যাংক",
    lblReportView: "রিপোর্ট দেখুন:",
    btnSimpleReport: "সহজ রিপোর্ট",
    btnDetailedReport: "বিস্তারিত রিপোর্ট",
    riskSafeCompTitle: "🛡️ ১০০% DICGC নিরাপদ — নিরাপত্তাই প্রথম",
    riskSafeCompDesc: "আপনার সম্পূর্ণ যোগ্য আমানত প্রতি ব্যাংকে <strong>₹৫,০০,০০০ DICGC বীমা সীমার</strong> মধ্যে সুরক্ষিত থাকে। বীমা সীমা পূর্ণ হলে ব্যাংক সীমাবদ্ধ হয়, তাই সবসময় সর্বোচ্চ বাজার সুদ নাও মিলতে পারে।",
    riskPartialCompTitle: "📈 আংশিক ঝুঁকি (উচ্চতর আয়) — আয়ই প্রথম",
    riskPartialCompDesc: "সর্বোচ্চ আয়ের জন্য শক্তিশালী CRISIL AA-/+ এবং রাষ্ট্রায়ত্ত ব্যাংকে বড় আমানতের অনুমতি দেয়। <strong>₹৫,০০,০০০ DICGC সীমার</strong> ওপরের অংশে আংশিক ঝুঁকি থাকে; দুর্বল ব্যাংক ₹৫L সীমায় থাকে।",
    bankSplitAllDesc: "FD বিভাজনের জন্য সকল যোগ্য RBI ব্যাংক বিবেচনা করে।",
    bankSplitSelectedDesc: "FD বিভাজন শুধুমাত্র নিচে নির্বাচিত ব্যাংকগুলোর মধ্যে সীমাবদ্ধ রাখে।",
    lblSplitOption: "ব্যাংক বিভাজন বিকল্প",
    split1: "১টি ব্যাংকে ভাগ করুন",
    split2: "২টি ব্যাংকে ভাগ করুন",
    split3: "৩টি ব্যাংকে ভাগ করুন",
    split4: "৪টি ব্যাংকে ভাগ করুন",
    split5: "৫টি ব্যাংকে ভাগ করুন",
    splitAuto: "যেকোনো সংখ্যক ব্যাংকে সর্বোচ্চ সুবিধা (সুপারিশকৃত)",
    hintAutoJoint: "DICGC সীমার মধ্যে সেরা RBI ব্যাংক (প্রতি ব্যাংকে ₹১০ লক্ষ পর্যন্ত) ব্যবহার করে।",
    hintAutoSingle: "১০০% DICGC নিরাপত্তার জন্য সেরা RBI ব্যাংক (₹৫ লক্ষ পর্যন্ত) ব্যবহার করে।",
    hintFixedN: "শীর্ষ {n}টি ব্যাংকে ভাগ করে (DICGC সীমা: ₹{cap} লক্ষ)।",
    ageEligible: "🎂 বয়স: {age} বছর | সিনিয়র সিটিজেন যোগ্য",
    ageResident: "🎂 বয়স: {age} বছর | সাধারণ (< ৬০)",
    ageWarn: "⚠️ বয়স: {age} (< ৬০)। সিনিয়র হারের জন্য ≥ ৬০ প্রয়োজন।",
    sec2Title: "2. আপনার ফিক্সড ডিপোজিট",
    sec2Subtitle: "এক্সেল ফাইল আপলোড করুন অথবা সরাসরি নিচে লিখুন",
    optUploadTitle: "📂 এক্সেল ফাইল আপলোড করুন",
    optUploadDesc: "ফাইল আপলোড করুন বা টেমপ্লেট ডাউনলোড করুন",
    optManualTitle: "✍️ সরাসরি অ্যাপে লিখুন",
    optManualDesc: "স্ক্রিনে একের পর এক FD যোগ করুন",
    badgeReady: "✅ প্রস্তুত",
    btnUploadFileShort: "📂 ফাইল আপলোড",
    btnRemoveFile: "🗑️ মুছুন",
    dropzoneHint: "<strong>\"এক্সেল ফাইল আপলোড করুন\" ক্লিক করুন</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 এক্সেল ফাইল আপলোড করুন",
    privacyLine: "🔒 ১০০% ব্যক্তিগত — আসল অ্যাকাউন্ট নম্বর দেবেন না।",
    manualPrivacyHint: "🔒 ব্যাংক, পরিমাণ, সুদ এবং তারিখ লিখুন।",
    btnAddRow: "➕ নতুন সারি",
    btnClearRows: "🗑️ সব মুছুন",
    thBank: "ব্যাংকের নাম<span class=\"th-subhint\">(যেখানে আপনার বর্তমান FD রয়েছে)</span>",
    thAmount: "পরিমাণ (₹)<span class=\"th-subhint\">(আপনার কত টাকার FD রয়েছে)</span>",
    thInt: "সুদ %<span class=\"th-subhint\">(কোন সুদের হারে আপনি FD বুক করেছেন)</span>",
    thStart: "FD শুরুর তারিখ",
    thMat: "FD মেয়াদ তারিখ",
    thHolder: "FD হোল্ডারের নাম",
    statFds: "মোট FD",
    statPrincipal: "মোট আসল",
    statMatured: "মেয়াদ উত্তীর্ণ",
    btnRunOpt: "🚀 অপ্টিমাইজ করুন ও চেকলিস্ট তৈরি করুন",
    resReadyTitle: "✅ ফলাফল প্রস্তুত",
    btnDownloadPdf: "📥 PDF ডাউনলোড",
    btnViewPdf: "👁️ PDF দেখুন",
    btnPrint: "🖨️ প্রিন্ট",
    kpiGainTitle: "নিট অতিরিক্ত লাভ",
    kpiGainDesc: "জরিমানা বাদ দেওয়ার পর",
    kpiCapTitle: "পুনঃবিনিয়োগ মূলধন",
    kpiCapDesc: "শীর্ষ RBI ব্যাংকে",
    kpiActTitle: "কার্যকরী FD",
    kpiDicgcTitle: "DICGC নিরাপত্তা",
    kpiFdsSuffix: "{count}টি FD",
    kpiMaturedSwitches: "{matured} মেয়াদ পূর্ণ • {switches} পরিবর্তন",
    kpiDicgcSafe: "₹৫ লক্ষ ব্যাংক সীমার মধ্যে",
    kpiDicgcOver: "₹৫ লক্ষ সীমার চেয়ে {amt} বেশি",
    kpiAlert: "সতর্কতা",
    previewTitle: "📄 FD চেকলিস্ট প্রিভিউ",
    previewSubtitle: "'FD checklist.pdf' সংরক্ষণ, ইমেইল বা প্রিন্ট করার জন্য প্রস্তুত",
    bottomActionsTitle: "এই রিপোর্টটি দিয়ে আপনি কী করতে চান?",
    bottomActionsSub: "PDF সংরক্ষণ করুন, ইমেইল পাঠান বা প্রিন্ট করুন",
    btnSaveReport: "💾 সেভ (Save)",
    btnShareReport: "📤 শেয়ার (Share)",
    btnPrintReport: "🖨️ প্রিন্ট (Print)",
    btnRulesToggle: "⚙️ হিসাবের নিয়ম ও RBI শর্তাবলী",
    btnCopyRules: "📋 কপি করুন",
    btnDlRules: "💾 ডাউনলোড (.md)",
    choiceModalTitle: "📂 এক্সেল ফাইল আপলোড",
    choiceModalSub: "ফাইল আপলোড করবেন নাকি টেমপ্লেট ডাউনলোড করবেন বেছে নিন",
    choiceOpt1Title: "বিদ্যমান ফাইল আপলোড করুন",
    choiceOpt1Desc: "আপনার ডিভাইস থেকে Excel বা CSV ফাইল বেছে নিন",
    choiceOpt2Title: "টেমপ্লেট ডাউনলোড করে পূরণ করে আপলোড করুন",
    choiceOpt2Desc: "খালি টেমপ্লেট ডাউনলোড করে FD তথ্য লিখে আপলোড করুন",
    tplDoneTitle: "✅ টেমপ্লেট ডাউনলোড হয়েছে (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ফাইলটি পূরণ করে নিচে আপলোড করুন।",
    btnUploadFilled: "📂 পূরণ করা এক্সেল আপলোড",
    btnFillLater: "পরে",
    pdfModalTitle: "📑 FD চেকলিস্ট — PDF প্রিভিউ",
    readyBanner: "প্রস্তুত! চেকলিস্ট তৈরি করতে নিচে ক্লিক করুন।",
    completeBefore: "শুরু করার আগে সম্পূর্ণ করুন:",
    repTitle: "FD অপ্টিমাইজেশন প্রোগ্রাম — {category} অ্যাকশন চেকলিস্ট",
    repSubtitle: "কোন FD কোথায় সরাবেন (RBI ব্যাংক ও DICGC সুরক্ষা)",
    repBannerSummary: "{date} অনুযায়ী | {sec1Count} মেয়াদ পূর্ণ FD ({sec1Amt}) + {sec2Count} পরিবর্তনযোগ্য FD ({sec2Amt}, +{gain} লাভ) + {sec3Count} যাচাইযোগ্য",
    repSec1Title: "1. অবিলম্বে পুনঃবিনিয়োগ করুন — {count} মেয়াদ পূর্ণ FD",
    repSec2PartTitle: "2. এখনই ভেঙে সরান — {total}টি FD (অংশ {part})",
    repSec2ContTitle: "2. এখনই ভেঙে সরান (অংশ {part}: বাকি {count}টি)",
    repSec2SingleTitle: "2. এখনই ভেঙে সরান — {total}টি FD",
    repSec3Title: "3. সরানোর আগে যাচাই করুন — {count} বিশেষ আমানত (SCSS)",
    repTotalPrincipal: "মোট আসল: {amt}",
    repPrincipalEstGain: "আসল: {amt} | সম্ভাব্য লাভ: +{gain}",
    thRepFdNo: "FD নং",
    thRepBank: "বর্তমান ব্যাংক",
    thRepAmt: "FD পরিমাণ",
    thRepStart: "শুরুর তারিখ",
    thRepMat: "মেয়াদ তারিখ",
    thRepActionMove: "নতুন ব্যাংক (DICGC-নিরাপদ)",
    thRepActionRec: "প্রস্তাবিত পদক্ষেপ",
    thRepBenefit: "নতুন সুদ % ও লাভ",
    thRepRateBenefit: "হার ও লাভ",
    lblRow: "সারি {row}",
    lblCurrent: "বর্তমান: {rate}%",
    lblPen: "জরিমানা: {pen}%",
    lblTenure: "মেয়াদ: {tenure}",
    lblGain: "লাভ: {gain}",
    lblGross: "(+{gross} মোট)",
    lblJustification: "ব্যাখ্যা:",
    lblSave45k: "₹45,000 সাশ্রয়",
    lblKeepIfScss: "(SCSS হলে রাখুন)",
    jointSuffix: " (জয়েন্ট)",
    repNotesTitle: "গুরুত্বপূর্ণ নোট ও নিয়মাবলী",
    note1Label: "1. ক্রমিক FD ID:",
    note1Desc: "আপনার এক্সেল সারি নম্বর সরাসরি যুক্ত রয়েছে।",
    note2Label: "2. মেয়াদ তারিখ (*):",
    note2Desc: "* চিহ্নিত ১৯৩০/১৯৩১ সালের ভুল ২০৩০/২০৩১-এ ঠিক করা হয়েছে।",
    note3Label: "3. সংরক্ষিত ({count}):",
    note3Desc: "জরিমানা ক্ষতি বা ₹১,৫০০-এর কম লাভের FD ও লকার/বন্ড রাখা হয়েছে।",
    note4Label: "4. DICGC ₹৫ লক্ষ সীমা:",
    note4Desc: "৩০টি শীর্ষ RBI ব্যাংকে প্রতি অ্যাকাউন্ট ক্ষমতায় ₹৫,০০,০০০ সীমা বজায় রাখা হয়েছে।",
    repFooterSource: "FD অপ্টিমাইজেশন প্রোগ্রাম — {category} চেকলিস্ট | উৎস: RBI শীর্ষ-৩০ ব্যাংক তালিকা",
    repPageOf: "পৃষ্ঠা {current} / {total}",
    justMatured: "{matDate}-এ মেয়াদ পূর্ণ ({days} দিন অতিক্রান্ত), ০% জরিমানা। {amt} পুনঃবিনিয়োগে +{gain} অতিরিক্ত লাভ এবং {safety}।",
    justSafetyFull: "₹৫ লক্ষ সীমার মধ্যে ১০০% DICGC নিরাপত্তা",
    justSafetySplit: "নির্বাচিত ব্যাংক বিভাজন অনুযায়ী বণ্টন",
    justSwitch: "{elapsed} দিন অতিবাহিত; {remDays} দিন ({remYrs} বছর) বাকি। {pen}% জরিমানা ({penCost}) বাদেও +{spread}% বৃদ্ধিতে +{gain} নিট লাভ।{splitNote}",
    justSplitAddon: " {count} ভাগে বিভক্ত: {details}।",
    justScssAction: "ভাঙার আগে SCSS কি না যাচাই করুন (১.৫% জরিমানা = ₹45,000 ক্ষতি)।",
    justScssBody: "₹30,00,000 আসল, ৫ বছর মেয়াদ এবং ৮.২০% সুদ SCSS স্কিমের সাথে মিলে যায়।",
    emailAccountLine: "অ্যাকাউন্ট: {mode} | {split}",
    emailNetGain: "নিট অতিরিক্ত লাভ: +{gain}",
    emailTotalCap: "মোট স্থানান্তরিত মূলধন: {amt}",
    emailRetained: "সংরক্ষিত FD: {count}",
    emailGeneratedBy: "BB Innovators — FD অপ্টিমাইজেশন প্রোগ্রাম"
  },
  pa: {
    appTitle: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ",
    appSubtitle: "ਚੋਟੀ ਦੇ 44 RBI ਬੈਂਕਾਂ ਵਿੱਚ ਸਮਾਰਟ ਫਿਕਸਡ ਡਿਪਾਜ਼ਿਟ ਪਲਾਨਰ",
    modalSubtitle: "ਆਸਾਨ ਅਤੇ ਸੁਰੱਖਿਅਤ FD ਯੋਜਨਾ",
    lblSelectLang: "🌐 ਭਾਸ਼ਾ ਚੁਣੋ",
    btnDisclaimer: "⚖️ ਬੇਦਾਅਵਾ",
    btnViewBankRates: "📊 ਤਾਜ਼ਾ ਬੈਂਕ ਵਿਆਜ ਦਰਾਂ",
    bankRatesTitle: "📊 ਤਾਜ਼ਾ ਬੈਂਕ FD ਵਿਆਜ ਦਰਾਂ ਅਤੇ ਅੱਪਡੇਟ",
    lblSort: "ਕ੍ਰਮ:",
    btnReset: "🔒 ਰੀਸੈੱਟ",
    modalWhatAppDoesHeading: "ਇਹ ਐਪ ਤੁਹਾਡੇ ਲਈ ਕੀ ਕਰਦੀ ਹੈ",
    modalExactPoint1: "<strong>ਮੌਜੂਦਾ FD 'ਤੇ ਵੱਧ ਕਮਾਈ ਕਰੋ:</strong> ਸਭ ਤੋਂ ਵੱਧ ਵਿਆਜ ਦੇਣ ਵਾਲੇ ਬੈਂਕਾਂ ਨੂੰ ਲੱਭਣ ਲਈ ਇਹ ਪ੍ਰੋਗਰਾਮ ਭਰੋਸੇਯੋਗ ਵੈੱਬਸਾਈਟਾਂ ਤੋਂ ਲਾਈਵ ਦਰਾਂ ਲੈਂਦਾ ਹੈ ਅਤੇ ਸਮੇਂ ਤੋਂ ਪਹਿਲਾਂ ਤੋੜਨ ਦੇ ਜੁਰਮਾਨੇ ਤੋਂ ਬਾਅਦ ਵੀ ਬਦਲਣ ਨਾਲ ਹੋਣ ਵਾਲੀ ਤੁਹਾਡੀ ਸਹੀ ਵਾਧੂ ਕਮਾਈ ਦੇ ਅੰਕੜੇ ਦਿਖਾਉਂਦਾ ਹੈ।",
    modalExactPoint2: "<strong>ਸਿਰਫ਼ RBI-ਨਿਯੰਤ੍ਰਿਤ ਬੈਂਕ:</strong> ਸਿਫਾਰਸ਼ ਕੀਤਾ ਗਿਆ ਹਰੇਕ ਬੈਂਕ ਭਾਰਤੀ ਰਿਜ਼ਰਵ ਬੈਂਕ (RBI) ਦੇ ਅਧੀਨ ਹੈ।",
    modalExactPoint3: "<strong>ਤੁਹਾਡੇ ਪੈਸੇ ਨੂੰ ਬੀਮਾ ਸੁਰੱਖਿਅਤ ਰੱਖਦਾ ਹੈ:</strong> ਵੱਡੀਆਂ FD ਨੂੰ ਪ੍ਰਤੀ ਬੈਂਕ ₹5 ਲੱਖ ਤੋਂ ਘੱਟ ਰੱਖਣ ਦੀ ਸਲਾਹ ਦਿੰਦਾ ਹੈ; ਜੇ ਇਹ ਸੰਭਵ ਨਾ ਹੋਵੇ, ਤਾਂ DICGC ਨਿਯਮਾਂ ਅਨੁਸਾਰ ₹5 ਲੱਖ ਬੀਮਾ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦੇ ਹਨ।",
    popupMainHeading: "ਆਪਣੀਆਂ ਮੌਜੂਦਾ ਭਾਰਤੀ ਬੈਂਕ ਫਿਕਸਡ ਡਿਪਾਜ਼ਿਟਾਂ 'ਤੇ ਵੱਧ ਕਮਾਈ ਕਰੋ!",
    popupLeadQuestion: "<strong>ਕੀ ਤੁਹਾਡੀਆਂ ਮੌਜੂਦਾ FD ਤੁਹਾਨੂੰ ਸਭ ਤੋਂ ਵਧੀਆ ਵਿਆਜ ਦੇ ਰਹੀਆਂ ਹਨ? ਪਤਾ ਲਗਾਓ!</strong>",
    popupUploadIntro: "ਸਾਡੇ ਡਾਊਨਲੋਡ ਕਰਨ ਯੋਗ ਐਕਸਲ ਟੈਮਪਲੇਟ ਰਾਹੀਂ ਜਾਂ ਹੱਥੀਂ ਆਪਣੀ ਮੌਜੂਦਾ FD ਦਾ ਵੇਰਵਾ (FD ਖਾਤਾ ਨੰਬਰਾਂ ਤੋਂ ਬਿਨਾਂ) ਦਰਜ ਕਰੋ। <strong>ਤੁਹਾਡੀ ਸੁਰੱਖਿਆ ਲਈ, FD ਖਾਤਾ ਨੰਬਰਾਂ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ।</strong>",
    popupOptimizerLead: "ਸਾਡਾ ਸਮਾਰਟ FD ਓਪਟੀਮਾਈਜ਼ਰ ਤੁਹਾਡੀ ਮਦਦ ਕਰਦਾ ਹੈ:",
    popupBullet1: "<strong>ਵਧੀਆ ਵਿਆਜ ਦਰਾਂ ਲੱਭੋ:</strong> RBI ਦੇ ਅਧੀਨ ਵੱਧ ਵਿਆਜ ਦੇਣ ਵਾਲੇ ਭਾਰਤੀ ਬੈਂਕਾਂ ਦੀ ਪਛਾਣ ਕਰਦਾ ਹੈ।",
    popupBullet2: "<strong>FD ਤੋੜਨ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚ ਕਰੋ:</strong> ਸਮੇਂ ਤੋਂ ਪਹਿਲਾਂ ਬੰਦ ਕਰਨ ਦੇ ਜੁਰਮਾਨੇ ਤੋਂ ਬਾਅਦ ਵੀ ਦੂਜੇ ਬੈਂਕ ਵਿੱਚ FD ਬਦਲਣਾ ਫਾਇਦੇਮੰਦ ਹੈ ਜਾਂ ਨਹੀਂ, ਇਹ ਗਿਣਦਾ ਹੈ।",
    popupBullet3: "<strong>ਆਪਣਾ ਸਹੀ ਲਾਭ ਜਾਂ ਨੁਕਸਾਨ ਜਾਣੋ:</strong> ਜੁਰਮਾਨੇ ਘਟਾਉਣ ਤੋਂ ਬਾਅਦ ਤੁਹਾਨੂੰ ਕਿੰਨਾ ਵਾਧੂ ਵਿਆਜ ਮਿਲੇਗਾ ਜਾਂ ਘਾਟਾ ਪਵੇਗਾ, ਇਹ ਦਿਖਾਉਂਦਾ ਹੈ।",
    popupBullet4: "<strong>ਰੱਖਣ ਜਾਂ ਬਦਲਣ ਬਾਰੇ ਸੇਧ:</strong> ਇਹ ਫੈਸਲਾ ਕਰਨ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ ਕਿ ਮੌਜੂਦਾ FD ਜਾਰੀ ਰੱਖਣੀ ਹੈ ਜਾਂ ਦੂਜੇ ਬੈਂਕ ਵਿੱਚ ਲਿਜਾਣੀ ਹੈ।",
    popupBullet5: "<strong>ਸੁਰੱਖਿਆ ਦਾ ਧਿਆਨ ਰੱਖੋ:</strong> ਲਾਗੂ ₹5 ਲੱਖ DICGC ਜਮ੍ਹਾਂ ਬੀਮਾ ਸੀਮਾ ਅਤੇ ਬੈਂਕ ਸੁਰੱਖਿਆ ਕਾਰਕਾਂ ਨੂੰ ਧਿਆਨ ਵਿੱਚ ਰੱਖਦਾ ਹੈ।",
    popupPrivacyHeading: "ਤੁਹਾਡੀ ਨਿੱਜਤਾ। ਤੁਹਾਡਾ ਪੈਸਾ। ਤੁਹਾਡਾ ਫੈਸਲਾ।",
    popupPrivacy1: "ਕੋਈ FD ਖਾਤਾ ਨੰਬਰ, ਬੈਂਕ ਪਾਸਵਰਡ ਜਾਂ ਲੌਗਇਨ ਵੇਰਵੇ ਲੋੜੀਂਦੇ ਨਹੀਂ।",
    popupPrivacy2: "ਤੁਹਾਡੇ ਵੇਰਵੇ ਸਿਰਫ਼ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਸਿਫ਼ਾਰਸ਼ਾਂ ਲਈ ਵਰਤੇ ਜਾਂਦੇ ਹਨ।",
    popupPrivacy3: "ਇਹ ਐਪ ਤੁਹਾਡੀਆਂ FD ਨਹੀਂ ਤੋੜਦੀ, ਟ੍ਰਾਂਸਫਰ ਨਹੀਂ ਕਰਦੀ ਅਤੇ ਨਾ ਹੀ ਤੁਹਾਡਾ ਪੈਸਾ ਹਿਲਾਉਂਦੀ ਹੈ।",
    popupPrivacy4: "ਇਹ ਸਿਰਫ਼ ਮਾਰਗਦਰਸ਼ਨ ਦਿੰਦੀ ਹੈ। <strong>ਅੰਤਿਮ ਫੈਸਲਾ ਪੂਰੀ ਤਰ੍ਹਾਂ ਤੁਹਾਡਾ ਹੈ।</strong>",
    popupVerifyHeading: "ਮਹੱਤਵਪੂਰਨ: ਕਾਰਵਾਈ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਪੁਸ਼ਟੀ ਕਰੋ",
    popupVerifyP1: "ਆਪਣੀ ਮੌਜੂਦਾ FD ਤੋੜਨ ਜਾਂ ਦੂਜੇ ਬੈਂਕ ਵਿੱਚ ਪੈਸੇ ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ, <strong>ਤੁਹਾਨੂੰ ਸਬੰਧਤ ਬੈਂਕਾਂ ਤੋਂ ਸਿੱਧਾ ਵਿਆਜ ਦਰਾਂ, ਸਮੇਂ ਤੋਂ ਪਹਿਲਾਂ ਬੰਦ ਕਰਨ ਦੇ ਜੁਰਮਾਨੇ ਅਤੇ ਹੋਰ ਸ਼ਰਤਾਂ ਦੀ ਪੁਸ਼ਟੀ ਕਰਨੀ ਜ਼ਰੂਰੀ ਹੈ।</strong>",
    popupVerifyP2: "ਵੇਰਵਿਆਂ ਦੀ ਪੁਸ਼ਟੀ ਕਰਕੇ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੰਤੁਸ਼ਟ ਹੋਣ ਤੋਂ ਬਾਅਦ ਹੀ FD ਬਦਲਣ ਦਾ ਕਦਮ ਚੁੱਕੋ।",
    popupDisclaimerHeading: "ਬੇਦਾਅਵਾ (Disclaimer)",
    popupDisclaimerP1: "ਇਹ ਐਪ ਸਿਰਫ਼ ਤੁਲਨਾ ਕਰਨ ਦੇ ਉਦੇਸ਼ ਲਈ ਜਾਣਕਾਰੀ ਅਤੇ ਮਾਰਗਦਰਸ਼ਨ ਪ੍ਰਦਾਨ ਕਰਦੀ ਹੈ। ਇਹ ਮੁਨਾਫ਼ੇ ਦੀ ਗਾਰੰਟੀ ਨਹੀਂ ਦਿੰਦੀ ਅਤੇ ਇਸ ਦੀਆਂ ਸਿਫ਼ਾਰਸ਼ਾਂ ਦੇ ਆਧਾਰ 'ਤੇ ਲਏ ਗਏ ਫੈਸਲਿਆਂ ਕਾਰਨ ਹੋਣ ਵਾਲੀ ਕਿਸੇ ਵੀ ਤਕਨੀਕੀ ਖਰਾਬੀ, ਗਣਨਾ ਦੀ ਗਲਤੀ, ਵਿੱਤੀ ਨੁਕਸਾਨ ਜਾਂ ਹੋਰ ਨੁਕਸਾਨ ਦੀ ਜ਼ਿੰਮੇਵਾਰੀ ਨਹੀਂ ਲੈਂਦੀ। ਸਾਰੇ ਫੈਸਲੇ ਅਤੇ ਲੈਣ-ਦੇਣ ਪੂਰੀ ਤਰ੍ਹਾਂ ਤੁਹਾਡੀ ਜ਼ਿੰਮੇਵਾਰੀ ਹਨ।",
    popupDisclaimerP2: "<strong>ਆਪਣੀ ਮੌਜੂਦਾ FD ਨੂੰ ਅੰਨ੍ਹੇਵਾਹ ਨਾ ਤੋੜੋ। ਪਹਿਲਾਂ ਗਿਣਤੀ ਕਰੋ, ਬੈਂਕ ਨਾਲ ਪੁਸ਼ਟੀ ਕਰੋ, ਤੁਲਨਾ ਕਰੋ ਅਤੇ ਫਿਰ ਫੈਸਲਾ ਲਓ!</strong>",
    popupTagline: "<em>ਮਨ ਦੀ ਸ਼ਾਂਤੀ ਨਾਲ, ਆਪਣੇ ਪੈਸੇ ਤੋਂ ਵੱਧ ਮਿਹਨਤ ਕਰਵਾਓ।</em>",
    simpleHeading: "💡 ਇਹ ਐਪ ਕੀ ਕਰਦੀ ਹੈ (ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ)",
    welcomeHeadline: "ਆਪਣੀ FD 'ਤੇ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਵੱਧ ਵਿਆਜ ਕਮਾਓ।",
    simpleText: "ਸਾਡਾ ਐਕਸਲ ਟੈਮਪਲੇਟ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਹੇਠਾਂ FD ਵੇਰਵੇ ਭਰੋ — ਇਹ ਐਪ ਸਭ ਤੋਂ ਵਧੀਆ ਅਤੇ ਸੁਰੱਖਿਅਤ ਬੈਂਕ ਚੁਣ ਕੇ ₹5 ਲੱਖ ਦੀ ਬੀਮਾ ਸੀਮਾ ਅੰਦਰ ਪੈਸੇ ਵੰਡਦੀ ਹੈ।",
    simplePoint1: "<strong>ਮੌਜੂਦਾ FD 'ਤੇ ਵੱਧ ਕਮਾਈ ਕਰੋ:</strong> ਸਭ ਤੋਂ ਵੱਧ ਵਿਆਜ ਦੇਣ ਵਾਲੇ ਬੈਂਕ ਲੱਭਣ ਲਈ ਇਹ ਪ੍ਰੋਗਰਾਮ ਭਰੋਸੇਯੋਗ ਵੈੱਬਸਾਈਟਾਂ ਤੋਂ ਲਾਈਵ ਦਰਾਂ ਲੈਂਦਾ ਹੈ ਅਤੇ ਸਮੇਂ ਤੋਂ ਪਹਿਲਾਂ ਤੋੜਨ ਦੇ ਜੁਰਮਾਨੇ ਤੋਂ ਬਾਅਦ ਵੀ ਸਹੀ ਵਾਧੂ ਕਮਾਈ ਦਿਖਾਉਂਦਾ ਹੈ।",
    simplePoint2: "<strong>ਸਿਰਫ਼ RBI-ਨਿਯੰਤਰਿਤ ਬੈਂਕ:</strong> ਸਿਫਾਰਸ਼ ਕੀਤਾ ਗਿਆ ਹਰ ਬੈਂਕ ਭਾਰਤੀ ਰਿਜ਼ਰਵ ਬੈਂਕ (RBI) ਅਧੀਨ ਹੈ।",
    simplePoint3: "<strong>ਪੈਸੇ ਨੂੰ ਬੀਮਾ ਸੁਰੱਖਿਅਤ ਰੱਖਦਾ ਹੈ:</strong> ਵੱਡੀਆਂ FD ਨੂੰ ਪ੍ਰਤੀ ਬੈਂਕ ₹5 ਲੱਖ ਤੋਂ ਘੱਟ ਰੱਖਣ ਦੀ ਸਲਾਹ ਦਿੰਦਾ ਹੈ; ਜੇ ਸੰਭਵ ਨਾ ਹੋਵੇ ਤਾਂ ₹5 ਲੱਖ ਬੀਮਾਯੁਕਤ ਰਹਿੰਦੇ ਹਨ।",
    legalEdu: "<strong>ਸਿੱਖਿਆਦਾਇਕ ਮਾਰਗਦਰਸ਼ਨ:</strong> ਨਤੀਜੇ ਸਿਰਫ਼ ਜਾਣਕਾਰੀ ਲਈ ਹਨ।",
    legalPrivacy: "<strong>100% ਨਿੱਜੀ:</strong> ਅਸਲੀ ਬੈਂਕ ਖਾਤਾ ਨੰਬਰ ਕਦੇ ਨਾ ਭਰੋ।",
    chkAcceptLabel: "ਮੈਂ ਉੱਪਰ ਦਿੱਤੀ ਪੁਸ਼ਟੀ ਦੀ ਸ਼ਰਤ ਅਤੇ ਬੇਦਾਅਵਾ ਪੜ੍ਹ ਕੇ ਸਵੀਕਾਰ ਕਰਦਾ/ਕਰਦੀ ਹਾਂ, ਅਤੇ ਆਪਣੇ ਫੈਸਲਿਆਂ ਦੀ ਪੂਰੀ ਜ਼ਿੰਮੇਵਾਰੀ ਲੈਂਦਾ/ਲੈਂਦੀ ਹਾਂ।",
    footerLocalNote: "🔒 ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ 100% ਸੁਰੱਖਿਅਤ",
    btnCheckToStart: "🔒 ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਉੱਪਰ ਟਿੱਕ ਕਰੋ",
    btnStartOptimizing: "✓ ਸ਼ੁਰੂ ਕਰੋ",
    sec1Title: "1. ਨਿਵੇਸ਼ਕ ਵੇਰਵੇ ਅਤੇ ਖਾਤਾ ਕਿਸਮ",
    sec1Subtitle: "FD ਸ਼੍ਰੇਣੀ, ਸਿੰਗਲ ਜਾਂ ਜੁਆਇੰਟ ਖਾਤਾ ਅਤੇ ਬੈਂਕਾਂ ਦੀ ਗਿਣਤੀ ਚੁਣੋ",
    lblCategory: "FD ਸ਼੍ਰੇਣੀ",
    catSelectPlaceholder: "-- FD ਸ਼੍ਰੇਣੀ ਚੁਣੋ --",
    gateCompleteSec1Title: "🔒 ਭਾਗ 2 'ਤੇ ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਭਾਗ 1 ਨੂੰ ਸਹੀ ਢੰਗ ਨਾਲ ਪੂਰਾ ਕਰੋ:",
    errSelectCategory: "ਭਾਗ 1 ਵਿੱਚ FD ਸ਼੍ਰੇਣੀ ਚੁਣੋ।",
    errSelectAccountMode: "ਭਾਗ 1 ਵਿੱਚ ਸਿੰਗਲ ਜਾਂ ਜੁਆਇੰਟ ਖਾਤਾ ਮੋਡ ਚੁਣੋ।",
    catSenior: "ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ FD (60+ ਸਾਲ)",
    catResident: "ਆਮ FD (< 60 ਸਾਲ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE ਟੈਕਸ-ਮੁਕਤ)",
    lblDob: "ਜਨਮ ਮਿਤੀ",
    lblInvestorName: "ਨਿਵੇਸ਼ਕ ਦਾ ਨਾਮ",
    lblAccountMode: "ਖਾਤਾ ਕਿਸਮ",
    optSingleTitle: "👤 ਸਿੰਗਲ ਖਾਤਾ",
    optSingleDesc: "ਪ੍ਰਤੀ ਬੈਂਕ ₹5 ਲੱਖ DICGC ਸੀਮਾ",
    optJointTitle: "👥 ਜੁਆਇੰਟ ਖਾਤਾ",
    optJointDesc: "ਪ੍ਰਤੀ ਬੈਂਕ ₹10 ਲੱਖ ਤੱਕ ਸੁਰੱਖਿਆ",
    lblRiskPreference: "ਸੁਰੱਖਿਆ ਅਤੇ ਮੁਨਾਫੇ ਦੀ ਚੋਣ",
    optRiskSafeTitle: "🛡️ 100% DICGC ਸੁਰੱਖਿਅਤ",
    optRiskSafeDesc: "ਹਰ ਬੈਂਕ ਵਿੱਚ ਪ੍ਰਤੀ ਖਾਤਾਧਾਰਕ ₹5 ਲੱਖ ਦੀ ਸਖ਼ਤ ਸੀਮਾ (₹0 ਬਿਨਾਂ ਬੀਮਾ ਜੋਖਮ)",
    optRiskPartialTitle: "📈 ਅੰਸ਼ਿਕ ਜੋਖਮ (ਵੱਧ ਕਮਾਈ)",
    optRiskPartialDesc: "ਮਜ਼ਬੂਤ SFB ਵਿੱਚ ₹7.5L, ਪ੍ਰਾਈਵੇਟ ਬੈਂਕਾਂ ਵਿੱਚ ₹9L ਅਤੇ ਸਰਕਾਰੀ ਬੈਂਕਾਂ ਵਿੱਚ ਅਸੀਮਿਤ (ਘੱਟ ਰੇਟਿੰਗ ਬੈਂਕ ₹5L ਸੀਮਾ ਵਿੱਚ)",
    sec3Subtitle: "ਪੂਰੀ DICGC ਬੀਮਾ ਸੁਰੱਖਿਆ ਜਾਂ ਵੱਧ ਵਿਆਜ ਮੁਨਾਫੇ ਵਿੱਚੋਂ ਚੁਣੋ",
    lblJointCount: "ਕਿੰਨੇ ਸਾਂਝੇ ਖਾਤਾਧਾਰਕ?",
    thCurrentFdGroup: "ਮੌਜੂਦਾ FD ਵੇਰਵੇ",
    thNewFdGroup: "ਨਵੀਂ FD ਵੰਡ ਅਤੇ ਭੁਗਤਾਨ",
    thPayoutFreq: "ਵਿਆਜ ਭੁਗਤਾਨ ਮਿਆਦ",
    bankSplitTitle: "🏦 FD ਵੰਡ – ਬੈਂਕ ਚੋਣ",
    bankSplitSub: "ਚੁਣੋ ਕਿ ਸਾਰੇ ਯੋਗ ਬੈਂਕ ਸ਼ਾਮਲ ਕੀਤੇ ਜਾਣ ਜਾਂ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਚੁਣੇ ਹੋਏ ਬੈਂਕ।",
    bankSplitAllTitle: "🌐 ਸਾਰੇ ਬੈਂਕ",
    bankSplitSelectedTitle: "☑️ ਚੁਣੇ ਹੋਏ ਬੈਂਕ",
    lblReportView: "ਰਿਪੋਰਟ ਦ੍ਰਿਸ਼:",
    btnSimpleReport: "ਸਰਲ ਰਿਪੋਰਟ",
    btnDetailedReport: "ਵਿਸਤ੍ਰਿਤ ਰਿਪੋਰਟ",
    riskSafeCompTitle: "🛡️ 100% DICGC ਸੁਰੱਖਿਅਤ — ਸੁਰੱਖਿਆ ਪਹਿਲਾਂ",
    riskSafeCompDesc: "ਤੁਹਾਡੀ ਪੂਰੀ ਯੋਗ ਜਮ੍ਹਾਂ ਰਕਮ ਪ੍ਰਤੀ ਬੈਂਕ <strong>₹5,00,000 DICGC ਬੀਮਾ ਸੀਮਾ</strong> ਅੰਦਰ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦੀ ਹੈ। ਬੀਮਾ ਸੀਮਾ ਭਰਨ ਕਾਰਨ ਹਮੇਸ਼ਾ ਸਭ ਤੋਂ ਵੱਧ ਬਾਜ਼ਾਰ ਵਿਆਜ ਦਰ ਨਹੀਂ ਮਿਲ ਸਕਦੀ।",
    riskPartialCompTitle: "📈 ਅੰਸ਼ਿਕ ਜੋਖਮ (ਵੱਧ ਕਮਾਈ) — ਕਮਾਈ ਪਹਿਲਾਂ",
    riskPartialCompDesc: "ਵੱਧ ਕਮਾਈ ਲਈ ਮਜ਼ਬੂਤ CRISIL AA-/+ ਅਤੇ ਸਰਕਾਰੀ ਬੈਂਕਾਂ ਵਿੱਚ ਵੱਡੀ ਜਮ੍ਹਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦਾ ਹੈ। <strong>₹5,00,000 DICGC ਸੀਮਾ</strong> ਤੋਂ ਉੱਪਰ ਅੰਸ਼ਿਕ ਜੋਖਮ ਹੁੰਦਾ ਹੈ; ਕਮਜ਼ੋਰ ਬੈਂਕ ₹5L ਸੀਮਾ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ।",
    bankSplitAllDesc: "FD ਵੰਡ ਲਈ ਸਾਰੇ ਯੋਗ RBI ਬੈਂਕਾਂ ਨੂੰ ਵਿਚਾਰਦਾ ਹੈ।",
    bankSplitSelectedDesc: "FD ਵੰਡ ਨੂੰ ਸਿਰਫ਼ ਹੇਠਾਂ ਚੁਣੇ ਗਏ ਬੈਂਕਾਂ ਤੱਕ ਸੀਮਤ ਰੱਖਦਾ ਹੈ।",
    lblSplitOption: "ਬੈਂਕ ਵੰਡ ਵਿਕਲਪ",
    split1: "1 ਬੈਂਕ ਵਿੱਚ ਵੰਡੋ",
    split2: "2 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split3: "3 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split4: "4 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split5: "5 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    splitAuto: "ਕਿੰਨੇ ਵੀ ਬੈਂਕਾਂ ਨਾਲ ਵੱਧ ਤੋਂ ਵੱਧ ਲਾਭ (ਸਿਫ਼ਾਰਸ਼ੀ)",
    hintAutoJoint: "DICGC ਸੀਮਾ ਅੰਦਰ ਚੋਟੀ ਦੇ RBI ਬੈਂਕ (₹10L ਤੱਕ) ਵਰਤਦਾ ਹੈ।",
    hintAutoSingle: "100% DICGC ਸੁਰੱਖਿਆ ਲਈ ਚੋਟੀ ਦੇ RBI ਬੈਂਕ (₹5L ਤੱਕ) ਵਰਤਦਾ ਹੈ।",
    hintFixedN: "ਚੋਟੀ ਦੇ {n} ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡ (DICGC ਸੀਮਾ: ₹{cap} ਲੱਖ)।",
    ageEligible: "🎂 ਉਮਰ: {age} ਸਾਲ | ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ ਯੋਗ",
    ageResident: "🎂 ਉਮਰ: {age} ਸਾਲ | ਆਮ (< 60)",
    ageWarn: "⚠️ ਉਮਰ: {age} (< 60). ਸੀਨੀਅਰ ਦਰਾਂ ਲਈ ≥ 60 ਲੋੜੀਂਦਾ ਹੈ।",
    sec2Title: "2. ਤੁਹਾਡੀਆਂ ਫਿਕਸਡ ਡਿਪਾਜ਼ਿਟਾਂ",
    sec2Subtitle: "ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਸਿੱਧਾ ਹੇਠਾਂ ਦਰਜ ਕਰੋ",
    optUploadTitle: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    optUploadDesc: "ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰੋ",
    optManualTitle: "✍️ ਸਿੱਧਾ ਐਪ ਵਿੱਚ ਦਰਜ ਕਰੋ",
    optManualDesc: "ਸਕ੍ਰੀਨ 'ਤੇ FD ਵੇਰਵੇ ਸ਼ਾਮਲ ਕਰੋ",
    badgeReady: "✅ ਤਿਆਰ",
    btnUploadFileShort: "📂 ਫ਼ਾਈਲ ਅੱਪਲੋਡ",
    btnRemoveFile: "🗑️ ਹਟਾਓ",
    dropzoneHint: "<strong>\"ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ\" 'ਤੇ ਕਲਿੱਕ ਕਰੋ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    privacyLine: "🔒 100% ਨਿੱਜੀ — ਅਸਲੀ ਖਾਤਾ ਨੰਬਰ ਨਾ ਭਰੋ।",
    manualPrivacyHint: "🔒 ਬੈਂਕ, ਰਕਮ, ਵਿਆਜ ਅਤੇ ਮਿਤੀਆਂ ਭਰੋ।",
    btnAddRow: "➕ ਨਵੀਂ ਕਤਾਰ",
    btnClearRows: "🗑️ ਸਭ ਸਾਫ਼ ਕਰੋ",
    thBank: "ਬੈਂਕ ਦਾ ਨਾਮ<span class=\"th-subhint\">(ਜਿੱਥੇ ਤੁਹਾਡੀ ਮੌਜੂਦਾ FD ਹੈ)</span>",
    thAmount: "ਰਕਮ (₹)<span class=\"th-subhint\">(ਤੁਹਾਡੇ ਕੋਲ ਕਿੰਨੀ FD ਹੈ)</span>",
    thInt: "ਵਿਆਜ %<span class=\"th-subhint\">(ਤੁਸੀਂ ਕਿਸ ਵਿਆਜ ਪ੍ਰਤੀਸ਼ਤ 'ਤੇ FD ਬੁੱਕ ਕੀਤੀ)</span>",
    thStart: "FD ਸ਼ੁਰੂ ਮਿਤੀ",
    thMat: "FD ਪੂਰੀ ਮਿਤੀ",
    thHolder: "FD ਖਾਤਾਧਾਰਕ ਦਾ ਨਾਮ",
    statFds: "ਦਰਜ FD",
    statPrincipal: "ਕੁੱਲ ਮੂਲਧਨ",
    statMatured: "ਮਿਆਦ ਪੂਰੀ",
    btnRunOpt: "🚀 ਓਪਟੀਮਾਈਜ਼ ਕਰੋ ਅਤੇ ਚੈੱਕਲਿਸਟ ਬਣਾਓ",
    resReadyTitle: "✅ ਨਤੀਜੇ ਤਿਆਰ ਹਨ",
    btnDownloadPdf: "📥 PDF ਡਾਊਨਲੋਡ",
    btnViewPdf: "👁️ PDF ਦੇਖੋ",
    btnPrint: "🖨️ ਪ੍ਰਿੰਟ",
    kpiGainTitle: "ਕੁੱਲ ਵਾਧੂ ਲਾਭ",
    kpiGainDesc: "ਜੁਰਮਾਨਾ ਘਟਾਉਣ ਤੋਂ ਬਾਅਦ",
    kpiCapTitle: "ਮੁੜ-ਨਿਵੇਸ਼ ਪੂੰਜੀ",
    kpiCapDesc: "ਚੋਟੀ ਦੇ RBI ਬੈਂਕਾਂ ਵਿੱਚ",
    kpiActTitle: "ਕਾਰਵਾਈ ਯੋਗ FD",
    kpiDicgcTitle: "DICGC ਸੁਰੱਖਿਆ",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} ਪੂਰੀ • {switches} ਬਦਲਾਅ",
    kpiDicgcSafe: "₹5L ਬੈਂਕ ਸੀਮਾ ਦੇ ਅੰਦਰ",
    kpiDicgcOver: "₹5L ਸੀਮਾ ਤੋਂ {amt} ਵੱਧ",
    kpiAlert: "ਚੇਤਾਵਨੀ",
    previewTitle: "📄 FD ਚੈੱਕਲਿਸਟ ਪ੍ਰੀਵਿਊ",
    previewSubtitle: "'FD checklist.pdf' ਸੇਵ, ਈਮੇਲ ਜਾਂ ਪ੍ਰਿੰਟ ਕਰਨ ਲਈ ਤਿਆਰ",
    bottomActionsTitle: "ਤੁਸੀਂ ਇਸ ਰਿਪੋਰਟ ਨਾਲ ਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    bottomActionsSub: "PDF ਸੇਵ ਕਰੋ, ਈਮੇਲ ਭੇਜੋ ਜਾਂ ਪ੍ਰਿੰਟ ਕਰੋ",
    btnSaveReport: "💾 ਸੇਵ (Save)",
    btnShareReport: "📤 ਸਾਂਝਾ ਕਰੋ (Share)",
    btnPrintReport: "🖨️ ਪ੍ਰਿੰਟ (Print)",
    btnRulesToggle: "⚙️ ਗਣਨਾ ਨਿਯਮ ਅਤੇ RBI ਮਾਪਦੰਡ",
    btnCopyRules: "📋 ਕਾਪੀ ਕਰੋ",
    btnDlRules: "💾 ਡਾਊਨਲੋਡ (.md)",
    choiceModalTitle: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ",
    choiceModalSub: "ਮੌਜੂਦਾ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰਨੀ ਹੈ ਜਾਂ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰਨਾ ਹੈ ਚੁਣੋ",
    choiceOpt1Title: "ਮੌਜੂਦਾ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    choiceOpt1Desc: "ਆਪਣੇ ਡਿਵਾਈਸ ਤੋਂ Excel ਜਾਂ CSV ਫ਼ਾਈਲ ਚੁਣੋ",
    choiceOpt2Title: "ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰੋ, ਭਰੋ ਅਤੇ ਅੱਪਲੋਡ ਕਰੋ",
    choiceOpt2Desc: "ਖਾਲੀ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰਕੇ ਵੇਰਵੇ ਭਰੋ",
    tplDoneTitle: "✅ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ਫ਼ਾਈਲ ਭਰ ਕੇ ਹੇਠਾਂ ਅੱਪਲੋਡ ਕਰੋ।",
    btnUploadFilled: "📂 ਭਰੀ ਐਕਸਲ ਅੱਪਲੋਡ ਕਰੋ",
    btnFillLater: "ਬਾਅਦ ਵਿੱਚ",
    pdfModalTitle: "📑 FD ਚੈੱਕਲਿਸਟ — PDF ਪ੍ਰੀਵਿਊ",
    readyBanner: "ਤਿਆਰ! ਚੈੱਕਲਿਸਟ ਬਣਾਉਣ ਲਈ ਹੇਠਾਂ ਕਲਿੱਕ ਕਰੋ।",
    completeBefore: "ਅੱਗੇ ਵਧਣ ਤੋਂ ਪਹਿਲਾਂ ਪੂਰਾ ਕਰੋ:",
    repTitle: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ — {category} ਐਕਸ਼ਨ ਚੈੱਕਲਿਸਟ",
    repSubtitle: "ਕਿਹੜੀ FD ਕਿੱਥੇ ਬਦਲਣੀ ਹੈ (RBI ਬੈਂਕ ਅਤੇ DICGC ਸੁਰੱਖਿਆ)",
    repBannerSummary: "{date} ਤੱਕ | {sec1Count} ਪੂਰੀ FD ({sec1Amt}) + {sec2Count} ਬਦਲਣਯੋਗ FD ({sec2Amt}, +{gain} ਲਾਭ) + {sec3Count} ਜਾਂਚ",
    repSec1Title: "1. ਤੁਰੰਤ ਮੁੜ-ਨਿਵੇਸ਼ ਕਰੋ — {count} ਮਿਆਦ ਪੂਰੀ FD",
    repSec2PartTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ — {total} FD (ਭਾਗ {part})",
    repSec2ContTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ (ਭਾਗ {part}: ਬਾਕੀ {count})",
    repSec2SingleTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ — {total} FD",
    repSec3Title: "3. ਬਦਲਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚ ਕਰੋ — {count} ਵਿਸ਼ੇਸ਼ ਜਮ੍ਹਾਂ (SCSS)",
    repTotalPrincipal: "ਕੁੱਲ ਮੂਲਧਨ: {amt}",
    repPrincipalEstGain: "ਮੂਲਧਨ: {amt} | ਅੰਦਾਜ਼ਨ ਲਾਭ: +{gain}",
    thRepFdNo: "FD ਨੰ.",
    thRepBank: "ਮੌਜੂਦਾ ਬੈਂਕ",
    thRepAmt: "FD ਰਕਮ",
    thRepStart: "ਸ਼ੁਰੂ ਮਿਤੀ",
    thRepMat: "ਪੂਰੀ ਮਿਤੀ",
    thRepActionMove: "ਨਵਾਂ ਬੈਂਕ (DICGC-ਸੁਰੱਖਿਅਤ)",
    thRepActionRec: "ਸੁਝਾਈ ਕਾਰਵਾਈ",
    thRepBenefit: "ਨਵੀਂ ਦਰ % ਅਤੇ ਲਾਭ",
    thRepRateBenefit: "ਦਰ ਅਤੇ ਲਾਭ",
    lblRow: "ਕਤਾਰ {row}",
    lblCurrent: "ਮੌਜੂਦਾ: {rate}%",
    lblPen: "ਜੁਰਮਾਨਾ: {pen}%",
    lblTenure: "ਮਿਆਦ: {tenure}",
    lblGain: "ਲਾਭ: {gain}",
    lblGross: "(+{gross} ਕੁੱਲ)",
    lblJustification: "ਕਾਰਨ:",
    lblSave45k: "₹45,000 ਬਚਾਓ",
    lblKeepIfScss: "(SCSS ਹੋਵੇ ਤਾਂ ਰੱਖੋ)",
    jointSuffix: " (ਜੁਆਇੰਟ)",
    repNotesTitle: "ਜ਼ਰੂਰੀ ਨੋਟਸ ਅਤੇ ਨਿਯਮ",
    note1Label: "1. ਲੜੀਵਾਰ FD ID:",
    note1Desc: "ਤੁਹਾਡੀ ਐਕਸਲ ਕਤਾਰ ਨੰਬਰ ਸਿੱਧੇ ਜੁੜੇ ਹੋਏ ਹਨ।",
    note2Label: "2. ਮਿਆਦ ਮਿਤੀਆਂ (*):",
    note2Desc: "* ਨਿਸ਼ਾਨ ਵਾਲੀਆਂ 1930/1931 ਗਲਤੀਆਂ 2030/2031 ਵਿੱਚ ਸੁਧਾਰੀਆਂ ਗਈਆਂ।",
    note3Label: "3. ਰੱਖੀਆਂ ਗਈਆਂ ({count}):",
    note3Desc: "ਘਾਟੇ ਜਾਂ ₹1,500 ਤੋਂ ਘੱਟ ਲਾਭ ਵਾਲੀਆਂ FD ਅਤੇ ਲਾਕਰ/ਬਾਂਡ ਸੁਰੱਖਿਅਤ ਹਨ।",
    note4Label: "4. DICGC ₹5 ਲੱਖ ਸੀਮਾ:",
    note4Desc: "ਚੋਟੀ ਦੇ 44 RBI ਬੈਂਕਾਂ ਵਿੱਚ ਪ੍ਰਤੀ ਖਾਤਾ ₹5,00,000 ਸੀਮਾ ਲਾਗੂ ਹੈ।",
    repFooterSource: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ — {category} ਚੈੱਕਲਿਸਟ | ਸਰੋਤ: RBI ਟੌਪ-44 ਬੈਂਕ ਸੂਚੀ",
    repPageOf: "ਪੰਨਾ {current} / {total}",
    justMatured: "{matDate} ਨੂੰ ਮਿਆਦ ਪੂਰੀ ({days} ਦਿਨ ਹੋਏ), 0% ਜੁਰਮਾਨਾ। {amt} ਲਗਾਉਣ ਨਾਲ +{gain} ਵਾਧੂ ਲਾਭ ਅਤੇ {safety}।",
    justSafetyFull: "₹5 ਲੱਖ ਸੀਮਾ ਅੰਦਰ 100% DICGC ਸੁਰੱਖਿਆ",
    justSafetySplit: "ਚੁਣੇ ਬੈਂਕ ਵੰਡ ਮੁਤਾਬਕ ਹਿੱਸਾ",
    justSwitch: "{elapsed} ਦਿਨ ਪੂਰੇ; {remDays} ਦਿਨ ({remYrs} ਸਾਲ) ਬਾਕੀ। {pen}% ਜੁਰਮਾਨਾ ({penCost}) ਕੱਟ ਕੇ ਵੀ +{spread}% ਵਾਧੇ ਨਾਲ +{gain} ਸ਼ੁੱਧ ਲਾਭ।{splitNote}",
    justSplitAddon: " {count} ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡ: {details}।",
    justScssAction: "ਬੰਦ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ SCSS ਦੀ ਜਾਂਚ ਕਰੋ (1.5% ਜੁਰਮਾਨਾ = ₹45,000 ਘਾਟਾ)।",
    justScssBody: "₹30,00,000 ਮੂਲਧਨ, 5 ਸਾਲ ਮਿਆਦ ਅਤੇ 8.20% ਦਰ SCSS ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਹਨ।",
    emailAccountLine: "ਖਾਤਾ: {mode} | {split}",
    emailNetGain: "ਵਾਧੂ ਸ਼ੁੱਧ ਲਾਭ: +{gain}",
    emailTotalCap: "ਕੁੱਲ ਬਦਲੀ ਪੂੰਜੀ: {amt}",
    emailRetained: "ਰੱਖੀਆਂ FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ"
  },
  or: {
    appTitle: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍",
    appSubtitle: "୩୦ଟି ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କରେ ସ୍ମାର୍ଟ ଫିକ୍ସଡ୍ ଡିପୋଜିଟ୍ ପ୍ଲାନର୍",
    modalSubtitle: "ସରଳ ଏବଂ ସୁରକ୍ଷିତ FD ଯୋଜନା",
    lblSelectLang: "🌐 ଭାଷା ବାଛନ୍ତୁ",
    btnDisclaimer: "⚖️ ଅସ୍ୱୀକାର",
    btnViewBankRates: "📊 ସର୍ବଶେଷ ବ୍ୟାଙ୍କ ସୁଧ ହାର",
    bankRatesTitle: "📊 ସର୍ବଶେଷ ବ୍ୟାଙ୍କ FD ସୁଧ ହାର ଏବଂ ଅପଡେଟ୍",
    lblSort: "ସଜାନ୍ତୁ:",
    btnReset: "🔒 ରିସେଟ୍",
    modalWhatAppDoesHeading: "ଏହି ଆପ୍ ଆପଣଙ୍କ ପାଇଁ କଣ କରେ",
    modalExactPoint1: "<strong>ବର୍ତ୍ତମାନର FD ରୁ ଅଧିକ ଆୟ କରନ୍ତୁ:</strong> ସର୍ବାଧିକ ସୁଧ ଦେଉଥିବା ବ୍ୟାଙ୍କଗୁଡ଼ିକୁ ଖୋଜିବା ପାଇଁ ଏହି ପ୍ରୋଗ୍ରାମ୍ ବିଶ୍ୱସନୀୟ ୱେବସାଇଟ୍‌ରୁ ଲାଇଭ୍ ହାର ସଂଗ୍ରହ କରେ ଏବଂ ସମୟ ପୂର୍ବରୁ ଭାଙ୍ଗିବା ଜରିମାନା ପରେ ମଧ୍ୟ ପରିବର୍ତ୍ତନ କରିବାରୁ ମିଳୁଥିବା ଆପଣଙ୍କର ସଠିକ୍ ଅତିରିକ୍ତ ଆୟର ହିସାବ ଦେଖାଏ।",
    modalExactPoint2: "<strong>କେବଳ RBI-ନିୟନ୍ତ୍ରିତ ବ୍ୟାଙ୍କ:</strong> ସୁପାରିଶ କରାଯାଇଥିବା ପ୍ରତ୍ୟେକ ବ୍ୟାଙ୍କ ଭାରତୀୟ ରିଜର୍ଭ ବ୍ୟାଙ୍କ (RBI) ଦ୍ୱାରା ପରିଚାଳିତ।",
    modalExactPoint3: "<strong>ଆପଣଙ୍କ ଟଙ୍କାକୁ ବୀମାଭୁକ୍ତ ରଖେ:</strong> ବଡ଼ FD ଗୁଡ଼ିକୁ ବ୍ୟାଙ୍କ ପିଛା ₹5 ଲକ୍ଷ ମଧ୍ୟରେ ରଖିବାକୁ ପରାମର୍ଶ ଦିଏ; ଯଦି ତାହା ସମ୍ଭବ ନ ହୁଏ, ତେବେ DICGC ନିୟମ ଅନୁଯାୟୀ ₹5 ଲକ୍ଷ ବୀମାଭୁକ୍ତ ରହେ।",
    popupMainHeading: "ଆପଣଙ୍କ ବର୍ତ୍ତମାନର ଭାରତୀୟ ବ୍ୟାଙ୍କ ଫିକ୍ସଡ୍ ଡିପୋଜିଟରୁ ଅଧିକ ଆୟ କରନ୍ତୁ!",
    popupLeadQuestion: "<strong>ଆପଣଙ୍କ ବର୍ତ୍ତମାନର FD ଆପଣଙ୍କୁ ସର୍ବୋତ୍ତମ ସୁଧ ଦେଉଛି କି? ଜାଣନ୍ତୁ!</strong>",
    popupUploadIntro: "ଆମର ଡାଉନଲୋଡ୍ ଯୋଗ୍ୟ ଏକ୍ସେଲ୍ ଟେମ୍ପଲେଟ୍ ବ୍ୟବହାର କରି କିମ୍ବା ମାନୁଆଲ୍ ଭାବେ ଆପଣଙ୍କ FD ବିବରଣୀ (FD ଆକାଉଣ୍ଟ ନମ୍ବର ବିନା) ଦିଅନ୍ତୁ। <strong>ଆପଣଙ୍କ ସୁରକ୍ଷା ପାଇଁ, FD ଆକାଉଣ୍ଟ ନମ୍ବର ଆବଶ୍ୟକ ନାହିଁ।</strong>",
    popupOptimizerLead: "ଆମର ସ୍ମାର୍ଟ FD ଅପ୍ଟିମାଇଜର୍ ଆପଣଙ୍କୁ ସାହାଯ୍ୟ କରେ:",
    popupBullet1: "<strong>ଉତ୍ତମ ସୁଧ ହାର ଖୋଜନ୍ତୁ:</strong> RBI ଅଧୀନରେ ଅଧିକ ସୁଧ ଦେଉଥିବା ଭାରତୀୟ ବ୍ୟାଙ୍କଗୁଡ଼ିକୁ ଚିହ୍ନଟ କରେ।",
    popupBullet2: "<strong>FD ଭାଙ୍ଗିବା ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ:</strong> ସମୟ ପୂର୍ବରୁ ବନ୍ଦ କରିବା ଜରିମାନା ପରେ ମଧ୍ୟ ଅନ୍ୟ ବ୍ୟାଙ୍କକୁ FD ସ୍ଥାନାନ୍ତର କରିବା ଲାଭଦାୟକ କି ନୁହେଁ ତାହା ଗଣନା କରେ।",
    popupBullet3: "<strong>ଆପଣଙ୍କ ସଠିକ୍ ଲାଭ କିମ୍ବା କ୍ଷତି ଜାଣନ୍ତୁ:</strong> ଜରିମାନା କାଟିବା ପରେ ଆପଣ ଠିକ୍ କେତେ ଅତିରିକ୍ତ ସୁଧ ପାଇବେ କିମ୍ବା କ୍ଷତି ହେବ ତାହା ଦେଖାଏ।",
    popupBullet4: "<strong>ରଖିବେ ନା ବଦଳାଇବେ ମାର୍ଗଦର୍ଶନ:</strong> ବର୍ତ୍ତମାନର FD ଜାରି ରଖିବେ ନା ଅନ୍ୟ ବ୍ୟାଙ୍କକୁ ନେବେ ତାହା ସ୍ଥିର କରିବାରେ ସାହାଯ୍ୟ କରେ।",
    popupBullet5: "<strong>ସୁରକ୍ଷା ବିଚାର କରନ୍ତୁ:</strong> ପ୍ରଯୁଜ୍ୟ ₹୫ ଲକ୍ଷ DICGC ଜମା ବୀମା ସୀମା ଏବଂ ବ୍ୟାଙ୍କ ସୁରକ୍ଷା ଦିଗକୁ ବିଚାରକୁ ନିଏ।",
    popupPrivacyHeading: "ଆପଣଙ୍କ ଗୋପନୀୟତା। ଆପଣଙ୍କ ଟଙ୍କା। ଆପଣଙ୍କ ନିଷ୍ପତ୍ତି।",
    popupPrivacy1: "କୌଣସି FD ଆକାଉଣ୍ଟ ନମ୍ବର, ବ୍ୟାଙ୍କ ପାସୱାର୍ଡ କିମ୍ବା ଲଗଇନ୍ ତଥ୍ୟ ଆବଶ୍ୟକ ନାହିଁ।",
    popupPrivacy2: "ଆପଣଙ୍କ ବିବରଣୀ କେବଳ ବିଶ୍ଳେଷଣ ଏବଂ ପରାମର୍ଶ ପାଇଁ ବ୍ୟବହୃତ ହୁଏ।",
    popupPrivacy3: "ଏହି ଆପ୍ ଆପଣଙ୍କ FD ଭାଙ୍ଗେ ନାହିଁ, ସ୍ଥାନାନ୍ତର କରେ ନାହିଁ କିମ୍ବା ଆପଣଙ୍କ ଟଙ୍କା ନିଏ ନାହିଁ।",
    popupPrivacy4: "ଏହା କେବଳ ମାର୍ଗଦର୍ଶନ ଦିଏ। <strong>ଚୂଡ଼ାନ୍ତ ନିଷ୍ପତ୍ତି ସମ୍ପୂର୍ଣ୍ଣ ଆପଣଙ୍କର।</strong>",
    popupVerifyHeading: "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ: ପଦକ୍ଷେପ ନେବା ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ",
    popupVerifyP1: "ଆପଣଙ୍କ ବର୍ତ୍ତମାନର FD ଭାଙ୍ଗିବା କିମ୍ବା ଅନ୍ୟ ବ୍ୟାଙ୍କକୁ ଟଙ୍କା ପଠାଇବା ପୂର୍ବରୁ, <strong>ସମ୍ପୃକ୍ତ ବ୍ୟାଙ୍କଗୁଡ଼ିକ ସହିତ ସିଧାସଳଖ ପ୍ରଯୁଜ୍ୟ ସୁଧ ହାର, ସମୟ ପୂର୍ବରୁ ବନ୍ଦ ଜରିମାନା ଏବଂ ଅନ୍ୟାନ୍ୟ ନିୟମାବଳୀ ନିଶ୍ଚିତ କରିବାକୁ ହେବ।</strong>",
    popupVerifyP2: "ବିବରଣୀ ଯାଞ୍ଚ କରି ସମ୍ପୂର୍ଣ୍ଣ ସନ୍ତୁଷ୍ଟ ହେବା ପରେ ହିଁ FD ବଦଳାଇବା ପାଇଁ ଆଗକୁ ବଢ଼ନ୍ତୁ।",
    popupDisclaimerHeading: "ଅସ୍ୱୀକାର (Disclaimer)",
    popupDisclaimerP1: "ଏହି ଆପ୍ କେବଳ ତୁଳନା ଉଦ୍ଦେଶ୍ୟରେ ସୂଚନା ଏବଂ ମାର୍ଗଦର୍ଶନ ପ୍ରଦାନ କରେ। ଏହା ଲାଭର ଗ୍ୟାରେଣ୍ଟି ଦିଏ ନାହିଁ ଏବଂ ଏହାର ପରାମର୍ଶ ଆଧାରରେ ନିଆଯାଇଥିବା ନିଷ୍ପତ୍ତିରୁ ହେଉଥିବା କୌଣସି ପ୍ରଯୁକ୍ତିଗତ ତ୍ରୁଟି, ଗଣନା ଭୁଲ୍, ଆର୍ଥିକ କ୍ଷତି କିମ୍ବା ଅନ୍ୟ କ୍ଷତି ପାଇଁ ଦାୟୀ ନୁହେଁ। ସମସ୍ତ ନିଷ୍ପତ୍ତି ଏବଂ କାରବାର ସମ୍ପୂର୍ଣ୍ଣ ଆପଣଙ୍କ ଦାୟିତ୍ୱ।",
    popupDisclaimerP2: "<strong>ଆପଣଙ୍କ ବର୍ତ୍ତମାନର FDକୁ ଆଖି ବୁଜି ଭାଙ୍ଗନ୍ତୁ ନାହିଁ। ପ୍ରଥମେ ଗଣନା କରନ୍ତୁ, ବ୍ୟାଙ୍କ ସହିତ ଯାଞ୍ଚ କରନ୍ତୁ, ତୁଳନା କରନ୍ତୁ ଏବଂ ତାପରେ ନିଷ୍ପତ୍ତି ନିଅନ୍ତୁ!</strong>",
    popupTagline: "<em>ମନର ଶାନ୍ତି ସହିତ, ଆପଣଙ୍କ ଟଙ୍କାକୁ ଅଧିକ ପରିଶ୍ରମ କରାନ୍ତୁ।</em>",
    simpleHeading: "💡 ଏହି ଆପ୍ କଣ କରେ (ସରଳ ଭାଷାରେ)",
    welcomeHeadline: "ଆପଣଙ୍କ FD ଉପରେ ସୁରକ୍ଷିତ ଭାବେ ଅଧିକ ସୁଧ ପାଆନ୍ତୁ।",
    simpleText: "ଆମର ଏକ୍ସେଲ୍ ଟେମ୍ପଲେଟ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ତଳେ FD ବିବରଣୀ ଦିଅନ୍ତୁ — ଏହି ଆପ୍ ସବୁଠୁ ଭଲ ଓ ସୁରକ୍ଷିତ ବ୍ୟାଙ୍କ ବାଛି ₹୫ ଲକ୍ଷ ବୀମା ସୀମା ମଧ୍ୟରେ ଟଙ୍କା ବାଣ୍ଟିଦିଏ।",
    simplePoint1: "<strong>ବିଦ୍ୟମାନ FD ରେ ଅଧିକ ରୋଜଗାର କରନ୍ତୁ:</strong> ସର୍ବାଧିକ ସୁଧ ଦେଉଥିବା ବ୍ୟାଙ୍କ ଖୋଜିବାକୁ ଏହି ପ୍ରୋଗ୍ରାମ୍ ବିଶ୍ୱସ୍ତ ୱେବସାଇଟ୍‌ରୁ ଲାଇଭ୍ ହାର ଆଣେ ଏବଂ ସମୟ ପୂର୍ବରୁ ଭାଙ୍ଗିବା ଜରିମାନା ପରେ ମଧ୍ୟ ସଠିକ୍ ଅତିରିକ୍ତ ଲାଭ ଦେଖାଏ।",
    simplePoint2: "<strong>କେବଳ RBI-ନିୟନ୍ତ୍ରିତ ବ୍ୟାଙ୍କ:</strong> ସୁପାରିଶ ହୋଇଥିବା ପ୍ରତ୍ୟେକ ବ୍ୟାଙ୍କ ଭାରତୀୟ ରିଜର୍ଭ ବ୍ୟାଙ୍କ (RBI) ଦ୍ୱାରା ପରିଚାଳିତ।",
    simplePoint3: "<strong>ଆପଣଙ୍କ ଟଙ୍କାକୁ ବୀମା ସୁରକ୍ଷିତ ରଖେ:</strong> ବଡ଼ FD ପ୍ରତି ବ୍ୟାଙ୍କରେ ₹୫ ଲକ୍ଷ ମଧ୍ୟରେ ରଖିବାକୁ ପରାମର୍ଶ ଦିଏ; ସମ୍ଭବ ନହେଲେ ₹୫ ଲକ୍ଷ ବୀମାଭୁକ୍ତ ରହେ।",
    legalEdu: "<strong>ଶିକ୍ଷାଗତ ମାର୍ଗଦର୍ଶନ:</strong> ଫଳାଫଳ କେବଳ ସୂଚନା ପାଇଁ।",
    legalPrivacy: "<strong>୧୦୦% ଗୋପନୀୟ:</strong> ପ୍ରକୃତ ବ୍ୟାଙ୍କ ଆକାଉଣ୍ଟ ନମ୍ବର ଦିଅନ୍ତୁ ନାହିଁ।",
    chkAcceptLabel: "ମୁଁ ଉପରୋକ୍ତ ଯାଞ୍ଚ ଆବଶ୍ୟକତା ଏବଂ ଅସ୍ୱୀକାର ପଢ଼ି ସ୍ୱୀକାର କରୁଛି, ଏବଂ ମୋର ନିଷ୍ପତ୍ତିର ସମ୍ପୂର୍ଣ୍ଣ ଦାୟିତ୍ୱ ନେଉଛି।",
    footerLocalNote: "🔒 ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ୧୦୦% ସୁରକ୍ଷିତ",
    btnCheckToStart: "🔒 ଆରମ୍ଭ କରିବାକୁ ଉପରେ ଟିକ୍ କରନ୍ତୁ",
    btnStartOptimizing: "✓ ଆରମ୍ଭ କରନ୍ତୁ",
    sec1Title: "1. ନିବେଶକ ବିବରଣୀ ଓ ଆକାଉଣ୍ଟ ପ୍ରକାର",
    sec1Subtitle: "FD ବର୍ଗ, ସିଙ୍ଗଲ୍ କିମ୍ବା ଜଏଣ୍ଟ୍ ଆକାଉଣ୍ଟ ଓ ବ୍ୟାଙ୍କ ସଂଖ୍ୟା ବାଛନ୍ତୁ",
    lblCategory: "FD ବର୍ଗ",
    catSelectPlaceholder: "-- FD ବର୍ଗ ବାଛନ୍ତୁ --",
    gateCompleteSec1Title: "🔒 ବିଭାଗ ୨ କୁ ଯିବା ପୂର୍ବରୁ ବିଭାଗ ୧ ସଠିକ୍ ଭାବେ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ:",
    errSelectCategory: "ବିଭାଗ ୧ ରେ ଏକ FD ବର୍ଗ ବାଛନ୍ତୁ।",
    errSelectAccountMode: "ବିଭାଗ ୧ ରେ ଏକକ କିମ୍ବା ଯୌଥ ଖାତା ମୋଡ୍ ବାଛନ୍ତୁ।",
    catSenior: "ବରିଷ୍ଠ ନାଗରିକ FD (୬୦+ ବର୍ଷ)",
    catResident: "ସାଧାରଣ FD (< ୬୦ ବର୍ଷ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE କର-ମୁକ୍ତ)",
    lblDob: "ଜନ୍ମ ତାରିଖ",
    lblInvestorName: "ନିବେଶକଙ୍କ ନାମ",
    lblAccountMode: "ଆକାଉଣ୍ଟ ପ୍ରକାର",
    optSingleTitle: "👤 ସିଙ୍ଗଲ୍ ଆକାଉଣ୍ଟ",
    optSingleDesc: "ପ୍ରତି ବ୍ୟାଙ୍କରେ ₹୫ ଲକ୍ଷ DICGC ସୀମା",
    optJointTitle: "👥 ଜଏଣ୍ଟ୍ ଆକାଉଣ୍ଟ",
    optJointDesc: "ପ୍ରତି ବ୍ୟାଙ୍କରେ ₹୧୦ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ ସୁରକ୍ଷା",
    lblRiskPreference: "ସୁରକ୍ଷା ଏବଂ ଲାଭ ପସନ୍ଦ",
    optRiskSafeTitle: "🛡️ ୧୦୦% DICGC ସୁରକ୍ଷିତ",
    optRiskSafeDesc: "ପ୍ରତି ବ୍ୟାଙ୍କରେ ସକ୍ରିୟ ଖାତାଧାରୀ ପିଛା କଠୋର ₹୫ ଲକ୍ଷ ସୀମା (₹୦ ବୀମାହୀନ ବିପଦ)",
    optRiskPartialTitle: "📈 ଆଂଶିକ ବିପଦ (ଅଧିକ ଲାଭ)",
    optRiskPartialDesc: "ଶକ୍ତିଶାଳୀ SFB ରେ ₹7.5L, ଘରୋଇ ବ୍ୟାଙ୍କରେ ₹9L ଏବଂ ସରକାରୀ ବ୍ୟାଙ୍କରେ ଅସୀମିତ (ନିମ୍ନ ରେଟିଂ ବ୍ୟାଙ୍କ ₹5L ସୀମାରେ)",
    sec3Subtitle: "ସମ୍ପୂର୍ଣ୍ଣ DICGC ବୀମା ସୁରକ୍ଷା କିମ୍ବା ଅଧିକ ସୁଧ ଲାଭ ମଧ୍ୟରୁ ବାଛନ୍ତୁ",
    lblJointCount: "କେତେଜଣ ଯୌଥ ଖାତାଧାରୀ?",
    thCurrentFdGroup: "ବର୍ତ୍ତମାନର FD ବିବରଣୀ",
    thNewFdGroup: "ନୂଆ FD ବିଭାଜନ ଏବଂ ପେଆଉଟ୍",
    thPayoutFreq: "ସୁଧ ପ୍ରଦାନ ବ୍ୟବଧାନ",
    bankSplitTitle: "🏦 FD ବିଭାଜନ – ବ୍ୟାଙ୍କ ଚୟନ",
    bankSplitSub: "ସମସ୍ତ ଯୋଗ୍ୟ ବ୍ୟାଙ୍କ କିମ୍ବା କେବଳ ଆପଣ ବାଛିଥିବା ବ୍ୟାଙ୍କ ବିଚାର କରାଯିବ ତାହା ବାଛନ୍ତୁ।",
    bankSplitAllTitle: "🌐 ସମସ୍ତ ବ୍ୟାଙ୍କ",
    bankSplitSelectedTitle: "☑️ ବଛାଯାଇଥିବା ବ୍ୟାଙ୍କ",
    lblReportView: "ରିପୋର୍ଟ ଦୃଶ୍ୟ:",
    btnSimpleReport: "ସରଳ ରିପୋର୍ଟ",
    btnDetailedReport: "ବିସ୍ତୃତ ରିପୋର୍ଟ",
    riskSafeCompTitle: "🛡️ ୧୦୦% DICGC ସୁରକ୍ଷିତ — ପ୍ରଥମେ ସୁରକ୍ଷା",
    riskSafeCompDesc: "ଆପଣଙ୍କ ସମ୍ପୂର୍ଣ୍ଣ ଯୋଗ୍ୟ ଜମା ପ୍ରତି ବ୍ୟାଙ୍କରେ <strong>₹୫,୦୦,୦୦୦ DICGC ବୀମା ସୀମା</strong> ମଧ୍ୟରେ ସୁରକ୍ଷିତ ରହେ। ବୀମା ସୀମା ପୂର୍ଣ୍ଣ ହେଲେ ବ୍ୟାଙ୍କ ସୀମିତ ହୁଏ, ତେଣୁ ସବୁବେଳେ ସର୍ବାଧିକ ବଜାର ସୁଧ ନମିଳିପାରେ।",
    riskPartialCompTitle: "📈 ଆଂଶିକ ବିପଦ (ଅଧିକ ଲାଭ) — ପ୍ରଥମେ ଲାଭ",
    riskPartialCompDesc: "ଅଧିକ ଲାଭ ପାଇଁ ଶକ୍ତିଶାଳୀ CRISIL AA-/+ ଏବଂ ସରକାରୀ ବ୍ୟାଙ୍କରେ ବଡ଼ ଜମା ଅନୁମତି ଦିଏ। <strong>₹୫,୦୦,୦୦୦ DICGC ସୀମା</strong> ଉପର ଅଂଶରେ ଆଂଶିକ ବିପଦ ଥାଏ; ଦୁର୍ବଳ ବ୍ୟାଙ୍କ ₹5L ସୀମାରେ ରହେ।",
    bankSplitAllDesc: "FD ବିଭାଜନ ପାଇଁ ସମସ୍ତ ଯୋଗ୍ୟ RBI ବ୍ୟାଙ୍କ ବିଚାର କରେ।",
    bankSplitSelectedDesc: "FD ବିଭାଜନକୁ କେବଳ ତଳେ ବଛାଯାଇଥିବା ବ୍ୟାଙ୍କଗୁଡ଼ିକରେ ସୀମିତ ରଖେ।",
    lblSplitOption: "ବ୍ୟାଙ୍କ ବିଭାଜନ ବିକଳ୍ପ",
    split1: "୧ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split2: "୨ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split3: "୩ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split4: "୪ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split5: "୫ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    splitAuto: "ଯେକୌଣସି ସଂଖ୍ୟକ ବ୍ୟାଙ୍କ ସହ ସର୍ବାଧିକ ଲାଭ (ପରାମର୍ଶିତ)",
    hintAutoJoint: "DICGC ସୀମା ମଧ୍ୟରେ ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କ (₹୧୦L ପର୍ଯ୍ୟନ୍ତ) ବ୍ୟବହାର କରେ।",
    hintAutoSingle: "୧୦୦% DICGC ସୁରକ୍ଷା ପାଇଁ ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କ (₹୫L ପର୍ଯ୍ୟନ୍ତ) ବ୍ୟବହାର କରେ।",
    hintFixedN: "ଶୀର୍ଷ {n} ବ୍ୟାଙ୍କରେ ବିଭାଜନ (DICGC ସୀମା: ₹{cap} ଲକ୍ଷ)।",
    ageEligible: "🎂 ବୟସ: {age} ବର୍ଷ | ବରିଷ୍ଠ ନାଗରିକ ଯୋଗ୍ୟ",
    ageResident: "🎂 ବୟସ: {age} ବର୍ଷ | ସାଧାରଣ (< ୬୦)",
    ageWarn: "⚠️ ବୟସ: {age} (< ୬୦)। ବରିଷ୍ଠ ହାର ପାଇଁ ≥ ୬୦ ଆବଶ୍ୟକ।",
    sec2Title: "2. ଆପଣଙ୍କ ଫିକ୍ସଡ୍ ଡିପୋଜିଟ୍",
    sec2Subtitle: "ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ସିଧାସଳଖ ଲେଖନ୍ତୁ",
    optUploadTitle: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    optUploadDesc: "ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ",
    optManualTitle: "✍️ ସିଧାସଳଖ ଆପ୍‌ରେ ଲେଖନ୍ତୁ",
    optManualDesc: "ସ୍କ୍ରିନରେ FD ବିବରଣୀ ଯୋଗ କରନ୍ତୁ",
    badgeReady: "✅ ପ୍ରସ୍ତୁତ",
    btnUploadFileShort: "📂 ଫାଇଲ୍ ଅପଲୋଡ୍",
    btnRemoveFile: "🗑️ ହଟାନ୍ତୁ",
    dropzoneHint: "<strong>\"ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍\" କ୍ଲିକ୍ କରନ୍ତୁ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    privacyLine: "🔒 ୧୦୦% ଗୋପନୀୟ — ପ୍ରକୃତ ଆକାଉଣ୍ଟ ନମ୍ବର ଦିଅନ୍ତୁ ନାହିଁ।",
    manualPrivacyHint: "🔒 ବ୍ୟାଙ୍କ, ଟଙ୍କା, ସୁଧ ଓ ତାରିଖ ଲେଖନ୍ତୁ।",
    btnAddRow: "➕ ନୂଆ ଧାଡ଼ି",
    btnClearRows: "🗑️ ସବୁ ସଫା କରନ୍ତୁ",
    thBank: "ବ୍ୟାଙ୍କ ନାମ<span class=\"th-subhint\">(ଯେଉଁଠାରେ ବର୍ତ୍ତମାନ ଆପଣଙ୍କ FD ଅଛି)</span>",
    thAmount: "ଟଙ୍କା (₹)<span class=\"th-subhint\">(ଆପଣ କେତେ ଟଙ୍କାର FD ରଖିଛନ୍ତି)</span>",
    thInt: "ସୁଧ %<span class=\"th-subhint\">(କେଉଁ ସୁଧ ହାରରେ ଆପଣ FD ବୁକ୍ କରିଛନ୍ତି)</span>",
    thStart: "FD ଆରମ୍ଭ ତାରିଖ",
    thMat: "FD ସମାପ୍ତି ତାରିଖ",
    thHolder: "FD ଆକାଉଣ୍ଟଧାରୀଙ୍କ ନାମ",
    statFds: "ମୋଟ FD",
    statPrincipal: "ମୋଟ ମୂଳଧନ",
    statMatured: "ସମାପ୍ତ FD",
    btnRunOpt: "🚀 ଅପ୍ଟିମାଇଜ୍ କରନ୍ତୁ ଓ ଚେକଲିଷ୍ଟ ପାଆନ୍ତୁ",
    resReadyTitle: "✅ ଫଳାଫଳ ପ୍ରସ୍ତୁତ",
    btnDownloadPdf: "📥 PDF ଡାଉନଲୋଡ୍",
    btnViewPdf: "👁️ PDF ଦେଖନ୍ତୁ",
    btnPrint: "🖨️ ପ୍ରିଣ୍ଟ୍",
    kpiGainTitle: "ନିଟ୍ ଅତିରିକ୍ତ ଲାଭ",
    kpiGainDesc: "ଜରିମାନା ପରେ",
    kpiCapTitle: "ପୁନଃନିବେଶ ପୁଞ୍ଜି",
    kpiCapDesc: "ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କକୁ",
    kpiActTitle: "କାର୍ଯ୍ୟଯୋଗ୍ୟ FD",
    kpiDicgcTitle: "DICGC ସୁରକ୍ଷା",
    kpiFdsSuffix: "{count}ଟି FD",
    kpiMaturedSwitches: "{matured} ସମାପ୍ତ • {switches} ପରିବର୍ତ୍ତନ",
    kpiDicgcSafe: "₹୫L ବ୍ୟାଙ୍କ ସୀମା ମଧ୍ୟରେ",
    kpiDicgcOver: "₹୫L ସୀମାରୁ {amt} ଅଧିକ",
    kpiAlert: "ସତର୍କତା",
    previewTitle: "📄 FD ଚେକଲିଷ୍ଟ ପ୍ରିଭ୍ୟୁ",
    previewSubtitle: "'FD checklist.pdf' ସେଭ୍, ଇମେଲ୍ କିମ୍ବା ପ୍ରିଣ୍ଟ୍ ପାଇଁ ପ୍ରସ୍ତୁତ",
    bottomActionsTitle: "ଏହି ରିପୋର୍ଟକୁ କଣ କରିବାକୁ ଚାହୁଁଛନ୍ତି?",
    bottomActionsSub: "PDF ସେଭ୍, ଇମେଲ୍ କିମ୍ବା ପ୍ରିଣ୍ଟ୍ କରନ୍ତୁ",
    btnSaveReport: "💾 ସେଭ୍ (Save)",
    btnShareReport: "📤 ସେୟାର (Share)",
    btnPrintReport: "🖨️ ପ୍ରିଣ୍ଟ୍ (Print)",
    btnRulesToggle: "⚙️ ହିସାବ ନିୟମ ଓ RBI ମାନଦଣ୍ଡ",
    btnCopyRules: "📋 କପି",
    btnDlRules: "💾 ଡାଉନଲୋଡ୍ (.md)",
    choiceModalTitle: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍",
    choiceModalSub: "ଫାଇଲ୍ ଅପଲୋଡ୍ କରିବେ କି ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରିବେ ବାଛନ୍ତୁ",
    choiceOpt1Title: "ଥିବା ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    choiceOpt1Desc: "ଆପଣଙ୍କ ଡିଭାଇସରୁ Excel କିମ୍ବା CSV ବାଛନ୍ତୁ",
    choiceOpt2Title: "ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରି ପୂରଣ କରି ଅପଲୋଡ୍ କରନ୍ତୁ",
    choiceOpt2Desc: "ଖାଲି ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରି FD ଲେଖି ଅପଲୋଡ୍ କରନ୍ତୁ",
    tplDoneTitle: "✅ ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ ହୋଇଛି (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ଫାଇଲ୍ ପୂରଣ କରି ତଳେ ଅପଲୋଡ୍ କରନ୍ତୁ।",
    btnUploadFilled: "📂 ପୂରଣ ଏକ୍ସେଲ୍ ଅପଲୋଡ୍",
    btnFillLater: "ପରେ",
    pdfModalTitle: "📑 FD ଚେକଲିଷ୍ଟ — PDF ପ୍ରିଭ୍ୟୁ",
    readyBanner: "ପ୍ରସ୍ତୁତ! ଚେକଲିଷ୍ଟ ପାଇଁ ତଳେ କ୍ଲିକ୍ କରନ୍ତୁ।",
    completeBefore: "ଆଗକୁ ବଢ଼ିବା ପୂର୍ବରୁ ପୂରଣ କରନ୍ତୁ:",
    repTitle: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍ — {category} କାର୍ଯ୍ୟ ତାଲିକା",
    repSubtitle: "କେଉଁ FD କେଉଁଠିକୁ ବଦଳାଇବେ (RBI ବ୍ୟାଙ୍କ ଓ DICGC ସୁରକ୍ଷା)",
    repBannerSummary: "{date} ସୁଦ୍ଧା | {sec1Count} ସମାପ୍ତ FD ({sec1Amt}) + {sec2Count} ପରିବର୍ତ୍ତନ FD ({sec2Amt}, +{gain} ଲାଭ) + {sec3Count} ଯାଞ୍ଚ",
    repSec1Title: "1. ତୁରନ୍ତ ପୁନଃନିବେଶ କରନ୍ତୁ — {count} ସମାପ୍ତ FD",
    repSec2PartTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ — {total}ଟି FD (ଭାଗ {part})",
    repSec2ContTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ (ଭାଗ {part}: ବାକି {count})",
    repSec2SingleTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ — {total}ଟି FD",
    repSec3Title: "3. ବଦଳାଇବା ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ — {count} ବିଶେଷ ଜମା (SCSS)",
    repTotalPrincipal: "ମୋଟ ମୂଳଧନ: {amt}",
    repPrincipalEstGain: "ମୂଳଧନ: {amt} | ଅନୁମାନିତ ଲାଭ: +{gain}",
    thRepFdNo: "FD ନଂ.",
    thRepBank: "ବର୍ତ୍ତମାନ ବ୍ୟାଙ୍କ",
    thRepAmt: "FD ଟଙ୍କା",
    thRepStart: "ଆରମ୍ଭ ତାରିଖ",
    thRepMat: "ସମାପ୍ତି ତାରିଖ",
    thRepActionMove: "ନୂଆ ବ୍ୟାଙ୍କ (DICGC-ସୁରକ୍ଷିତ)",
    thRepActionRec: "ପରାମର୍ଶିତ ପଦକ୍ଷେପ",
    thRepBenefit: "ନୂଆ ସୁଧ % ଓ ଲାଭ",
    thRepRateBenefit: "ହାର ଓ ଲାଭ",
    lblRow: "ଧାଡ଼ି {row}",
    lblCurrent: "ବର୍ତ୍ତମାନ: {rate}%",
    lblPen: "ଜରିମାନା: {pen}%",
    lblTenure: "ସମୟ: {tenure}",
    lblGain: "ଲାଭ: {gain}",
    lblGross: "(+{gross} ମୋଟ)",
    lblJustification: "କାରଣ:",
    lblSave45k: "₹45,000 ବଞ୍ଚାନ୍ତୁ",
    lblKeepIfScss: "(SCSS ହେଲେ ରଖନ୍ତୁ)",
    jointSuffix: " (ଜଏଣ୍ଟ୍)",
    repNotesTitle: "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ସୂଚନା ଓ ନିୟମ",
    note1Label: "1. କ୍ରମିକ FD ID:",
    note1Desc: "ଆପଣଙ୍କ ଏକ୍ସେଲ୍ ଧାଡ଼ି ସଂଖ୍ୟା ସିଧା ଯୋଡ଼ାଯାଇଛି।",
    note2Label: "2. ସମାପ୍ତି ତାରିଖ (*):",
    note2Desc: "* ଚିହ୍ନିତ 1930/1931 ଭୁଲ୍ 2030/2031କୁ ସଂଶୋଧିତ ହୋଇଛି।",
    note3Label: "3. ରଖାଯାଇଥିବା ({count}):",
    note3Desc: "କ୍ଷତି କିମ୍ବା ₹୧,୫୦୦ରୁ କମ୍ ଲାଭ FD ଓ ଲକର/ବଣ୍ଡ ରଖାଯାଇଛି।",
    note4Label: "4. DICGC ₹୫ ଲକ୍ଷ ସୀମା:",
    note4Desc: "୩୦ଟି ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କରେ ପ୍ରତି ଆକାଉଣ୍ଟ ₹୫,୦୦,୦୦୦ ସୀମା ରଖାଯାଇଛି।",
    repFooterSource: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍ — {category} ତାଲିକା | ଉତ୍ସ: RBI ଟପ୍-44 ବ୍ୟାଙ୍କ ସୂଚୀ",
    repPageOf: "ପୃଷ୍ଠା {current} / {total}",
    justMatured: "{matDate}ରେ ସମାପ୍ତ ({days} ଦିନ ବିତିଲା), 0% ଜରିମାନା। {amt} ନିବେଶରେ +{gain} ଅତିରିକ୍ତ ଲାଭ ଓ {safety}।",
    justSafetyFull: "₹୫ ଲକ୍ଷ ସୀମାରେ ୧୦୦% DICGC ସୁରକ୍ଷା",
    justSafetySplit: "ବଛା ବ୍ୟାଙ୍କ ବିଭାଜନ ଅନୁସାରେ ବଣ୍ଟନ",
    justSwitch: "{elapsed} ଦିନ ବିତିଲା; {remDays} ଦିନ ({remYrs} ବର୍ଷ) ବାକି। {pen}% ଜରିମାନା ({penCost}) ପରେ ବି +{spread}% ବୃଦ୍ଧିରୁ +{gain} ନିଟ୍ ଲାଭ।{splitNote}",
    justSplitAddon: " {count} ଭାଗରେ ବିଭକ୍ତ: {details}।",
    justScssAction: "ଭାଙ୍ଗିବା ପୂର୍ବରୁ SCSS କି ନୁହେଁ ଯାଞ୍ଚ କରନ୍ତୁ (1.5% ଜରିମାନା = ₹45,000 କ୍ଷତି)।",
    justScssBody: "₹30,00,000 ମୂଳଧନ, 5 ବର୍ଷ ଅବଧି ଓ 8.20% ସୁଧ SCSS ସହ ମେଳ ଖାଉଛି।",
    emailAccountLine: "ଆକାଉଣ୍ଟ: {mode} | {split}",
    emailNetGain: "ନିଟ୍ ଅତିରିକ୍ତ ଲାଭ: +{gain}",
    emailTotalCap: "ମୋଟ ପରିବର୍ତ୍ତିତ ପୁଞ୍ଜି: {amt}",
    emailRetained: "ରଖାଯାଇଥିବା FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍"
  }
};

function t(key) {
  const langDict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
  if (langDict[key] !== undefined) return langDict[key];
  return TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key;
}

function fmt(key, vars = {}) {
  let str = t(key);
  Object.keys(vars).forEach(k => {
    str = str.replace(new RegExp(`\\{${k}\\}`, "g"), vars[k]);
  });
  return str;
}

const HTML_TRANSLATION_KEYS = new Set([
  "legalEdu",
  "legalPrivacy",
  "dropzoneHint",
  "thBank",
  "thAmount",
  "thInt",
  "simplePoint1",
  "simplePoint2",
  "simplePoint3",
  "modalExactPoint1",
  "modalExactPoint2",
  "modalExactPoint3",
  "popupLeadQuestion",
  "popupUploadIntro",
  "popupBullet1",
  "popupBullet2",
  "popupBullet3",
  "popupBullet4",
  "popupBullet5",
  "popupPrivacy4",
  "popupVerifyP1",
  "popupDisclaimerP2",
  "popupTagline",
  "riskSafeCompDesc",
  "riskPartialCompDesc"
]);

function applyLanguage(langCode) {
  state.language = TRANSLATIONS[langCode] ? langCode : "en";
  document.documentElement.lang = state.language;

  const modalSel = document.getElementById("languageSelectModal");
  const heroSel = document.getElementById("languageSelectHero");
  if (modalSel) modalSel.value = state.language;
  if (heroSel) heroSel.value = state.language;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    const translated = t(key);
    if (HTML_TRANSLATION_KEYS.has(key)) {
      el.innerHTML = translated;
    } else {
      el.textContent = translated;
    }
  });

  // Refresh dynamic checkbox-dependent button text & validation/strategy/age labels
  const chk = document.getElementById("chkAcknowledgeDisclaimer");
  const btnAccept = document.getElementById("btnAcceptDisclaimer");
  if (chk && btnAccept) {
    btnAccept.textContent = chk.checked ? t("btnStartOptimizing") : t("btnCheckToStart");
  }

  updateDobMetrics();
  validateAgeCategory();
  updateStrategyHints();
  validateAllRequired();

  // Re-render KPI cards & report preview live in the newly selected language
  if (state.analysisResults) {
    updateAnalysisSummaryCards();
    renderChecklistReport();
    const pdfModal = document.getElementById("pdfModal");
    if (pdfModal && pdfModal.style.display === "flex") {
      openPdfModal();
    }
  }
}

// Categorized Top-30 RBI-Scheduled Commercial Banks Fallback (10 Small Finance, 10 Private Sector, 10 Public Sector)
const BANK_CATEGORIES_DISPLAY = [
  { key: "Small Finance Bank", heading: "Small Finance Banks", shortTag: "SFB" },
  { key: "Private Sector Bank", heading: "Private Sector Banks", shortTag: "Private" },
  { key: "Public Sector Bank", heading: "Public Sector Banks", shortTag: "Public" }
];

const RBI_30_BANKS_FALLBACK = [
  // Small Finance Banks (10)
  { name: "AU Small Finance Bank", category: "Small Finance Bank" },
  { name: "Capital Small Finance Bank", category: "Small Finance Bank" },
  { name: "Equitas Small Finance Bank", category: "Small Finance Bank" },
  { name: "ESAF Small Finance Bank", category: "Small Finance Bank" },
  { name: "Jana Small Finance Bank", category: "Small Finance Bank" },
  { name: "Shivalik Small Finance Bank", category: "Small Finance Bank" },
  { name: "Suryoday Small Finance Bank", category: "Small Finance Bank" },
  { name: "Ujjivan Small Finance Bank", category: "Small Finance Bank" },
  { name: "Unity Small Finance Bank", category: "Small Finance Bank" },
  { name: "Utkarsh Small Finance Bank", category: "Small Finance Bank" },
  // Private Sector Banks (10)
  { name: "Bandhan Bank", category: "Private Sector Bank" },
  { name: "City Union Bank", category: "Private Sector Bank" },
  { name: "CSB Bank", category: "Private Sector Bank" },
  { name: "DCB Bank", category: "Private Sector Bank" },
  { name: "IndusInd Bank", category: "Private Sector Bank" },
  { name: "Karnataka Bank", category: "Private Sector Bank" },
  { name: "Karur Vysya Bank", category: "Private Sector Bank" },
  { name: "RBL Bank", category: "Private Sector Bank" },
  { name: "Tamilnad Mercantile Bank", category: "Private Sector Bank" },
  { name: "YES Bank", category: "Private Sector Bank" },
  // Public Sector Banks (10)
  { name: "Bank of Baroda", category: "Public Sector Bank" },
  { name: "Bank of India", category: "Public Sector Bank" },
  { name: "Bank of Maharashtra", category: "Public Sector Bank" },
  { name: "Canara Bank", category: "Public Sector Bank" },
  { name: "Central Bank of India", category: "Public Sector Bank" },
  { name: "Indian Overseas Bank", category: "Public Sector Bank" },
  { name: "Punjab & Sind Bank", category: "Public Sector Bank" },
  { name: "Punjab National Bank", category: "Public Sector Bank" },
  { name: "UCO Bank", category: "Public Sector Bank" },
  { name: "Union Bank of India", category: "Public Sector Bank" }
];

function getCategorizedBanksFromSource(source) {
  return BANK_CATEGORIES_DISPLAY.map(cat => {
    const seen = new Set();
    const names = [];
    source.forEach(b => {
      if (!b || b.category !== cat.key) return;
      const cleanName = String(b.name || "").trim();
      if (!cleanName || seen.has(cleanName)) return;
      seen.add(cleanName);
      names.push(cleanName);
    });
    names.sort((a, b) => a.localeCompare(b));
    return { ...cat, banks: names };
  }).filter(group => group.banks.length > 0);
}

// All 44 categorized RBI-scheduled banks (11 Small Finance, 21 Private Sector, 12 Public Sector)
function getCategorizedLiveBanks() {
  const source = (typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS) && RBI_ALL_BANKS.length > 0)
    ? RBI_ALL_BANKS
    : ((typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0) ? RBI_BANKS : RBI_30_BANKS_FALLBACK);
  return getCategorizedBanksFromSource(source);
}

// All RBI-scheduled banks categorized for Existing/Current FD Bank Name dropdowns
function getCategorizedAllRbiBanks() {
  const hasAll = typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS) && RBI_ALL_BANKS.length > 0;
  const source = hasAll
    ? RBI_ALL_BANKS
    : ((typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0) ? RBI_BANKS : RBI_30_BANKS_FALLBACK);
  return getCategorizedBanksFromSource(source);
}

const INTEREST_PAYOUT_FREQUENCIES = [
  "Monthly",
  "Quarterly",
  "Half-yearly",
  "Annually",
  "End of the tenure"
];

function normalizePayoutFrequency(rawVal) {
  const clean = String(rawVal || "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  if (!clean) return "";
  if (clean.includes("month")) return "Monthly";
  if (clean.includes("quarter")) return "Quarterly";
  if (clean.includes("half") || clean.includes("semi")) return "Half-yearly";
  if (clean.includes("annual") || clean.includes("year")) return "Annually";
  if (clean.includes("matur") || clean.includes("cumul") || clean.includes("end of") || clean.includes("tenure")) return "End of the tenure";
  const exact = INTEREST_PAYOUT_FREQUENCIES.find(f => f.toLowerCase() === clean);
  return exact || "";
}

function getEffectiveFrequencyMultiplierAndRate(nominalRate, payoutFrequency, horizonDays = 365) {
  const r = Number(nominalRate) || 0;
  if (r <= 0) return { effectiveAnnualRate: 0, compoundFactor: 1, freqLabel: normalizePayoutFrequency(payoutFrequency) || "End of the tenure" };
  const freq = normalizePayoutFrequency(payoutFrequency) || "End of the tenure";
  const years = Math.max(1 / 365, (Number(horizonDays) || 365) / 365);

  if (freq === "Monthly") {
    // Monthly payout discounted from quarterly compounding
    const eff = 12 * (Math.pow(1 + r / 4, 1 / 3) - 1);
    return { effectiveAnnualRate: eff, compoundFactor: 1, freqLabel: freq };
  }
  if (freq === "Quarterly") {
    return { effectiveAnnualRate: r, compoundFactor: 1, freqLabel: freq };
  }
  if (freq === "Half-yearly") {
    const eff = 2 * (Math.pow(1 + r / 4, 2) - 1);
    return { effectiveAnnualRate: eff, compoundFactor: 1, freqLabel: freq };
  }
  if (freq === "Annually") {
    const eff = Math.pow(1 + r / 4, 4) - 1;
    return { effectiveAnnualRate: eff, compoundFactor: 1, freqLabel: freq };
  }
  // End of the tenure (cumulative quarterly compounding over full horizon)
  const totalFactor = Math.pow(1 + r / 4, 4 * years);
  const eff = (totalFactor - 1) / years;
  return { effectiveAnnualRate: eff, compoundFactor: totalFactor, freqLabel: freq };
}

function getBankCategoryShortTag(bankName) {
  const rec = findRbiBankRecord(bankName);
  const cat = rec ? rec.category : "";
  const match = BANK_CATEGORIES_DISPLAY.find(c => c.key === cat);
  return match ? match.shortTag : "";
}

function getLiveBankNamesAlphabetical() {
  const groups = getCategorizedLiveBanks();
  return groups.flatMap(g => g.banks).sort((a, b) => a.localeCompare(b));
}

// ============================================================================
// BACKGROUND BANK SELECTION ENGINE (HIGHEST FD RATE + CRISIL + CAR + GNPA)
// Considered internally during processing without cluttering the interface
// ============================================================================

const RATING_BASE_SCORES = {
  "CRISIL AAA": 100, "AAA": 100,
  "CRISIL AA+": 92, "AA+": 92,
  "CRISIL AA": 85, "AA": 85,
  "CRISIL AA-": 78, "AA-": 78,
  "CRISIL A+": 70, "A+": 70,
  "CRISIL A": 63, "A": 63,
  "CRISIL A-": 56, "A-": 56,
  "CRISIL BBB+": 48, "BBB+": 48,
  "CRISIL BBB": 42, "BBB": 42
};

function resolveRatingScoreForApp(rawRating) {
  const upper = String(rawRating || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (RATING_BASE_SCORES[upper] !== undefined) return RATING_BASE_SCORES[upper];
  const m = upper.match(/\b(AAA|AA\+|AA-|AA|A\+|A-|A|BBB\+|BBB)\b/);
  return m && RATING_BASE_SCORES[m[1]] !== undefined ? RATING_BASE_SCORES[m[1]] : 45;
}

const DSIB_BANK_KEYWORDS = ["state bank of india", "hdfc bank", "icici bank"];

function isDsibBank(bankName) {
  const lower = String(bankName || "").trim().toLowerCase();
  return DSIB_BANK_KEYWORDS.some(k => lower.includes(k));
}

function computeBreakHurdle(principal) {
  return Math.max(1500, Math.round((Number(principal) || 0) * 0.002));
}

function getCanonicalBankKey(bankName) {
  const stripped = stripJointSuffix(bankName).trim();
  const rec = findRbiBankRecord(stripped);
  const canon = (rec && rec.name) ? rec.name : (BANK_NAME_ALIASES[stripped.toLowerCase()] || stripped);
  return String(canon || "").trim().toLowerCase();
}

function computeBankStrengthMetrics(bankObj) {
  const rawRating = String((bankObj && bankObj.crisil_rating) || "").trim();
  const hasRating = Boolean(rawRating && !/^(n\/a|na|not\s*available|unknown|—|-)$/i.test(rawRating));
  const rating = hasRating ? rawRating : "Not Available";
  const hasCar = typeof (bankObj && bankObj.car_percent) === "number" && !Number.isNaN(bankObj.car_percent);
  const hasGnpa = typeof (bankObj && bankObj.gnpa_percent) === "number" && !Number.isNaN(bankObj.gnpa_percent);
  const car = hasCar ? bankObj.car_percent : null;
  const gnpa = hasGnpa ? bankObj.gnpa_percent : null;

  // Conservative penalty (45) when indicators are missing — never award optimistic defaults
  const ratingScore = hasRating ? resolveRatingScoreForApp(rating) : 45;
  const carScore = hasCar ? Math.min(100, Math.max(0, (car - 8.0) * 6.5)) : 45;
  const gnpaScore = hasGnpa ? Math.min(100, Math.max(0, 100 - gnpa * 14.0)) : 45;

  const strengthScore = Math.round((0.45 * ratingScore + 0.30 * carScore + 0.25 * gnpaScore) * 10) / 10;
  return { rating, car: hasCar ? car : 0, gnpa: hasGnpa ? gnpa : 0, hasRating, hasCar, hasGnpa, ratingScore, strengthScore };
}

function cleanUiDashText(str) {
  return String(str || "")
    .replace(/â€“|â€”/g, "–")
    .replace(/â‚¹/g, "₹")
    .replace(/(\b\d+\s+(?:days?|months?|years?))\s+\1\b/gi, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function isSameCanonicalBank(nameA, nameB) {
  const cleanA = stripJointSuffix(nameA).trim().toLowerCase();
  const cleanB = stripJointSuffix(nameB).trim().toLowerCase();
  if (!cleanA || !cleanB) return false;
  if (cleanA === cleanB) return true;
  const recA = findRbiBankRecord(cleanA);
  const recB = findRbiBankRecord(cleanB);
  if (recA && recB) {
    return String(recA.name || "").toLowerCase() === String(recB.name || "").toLowerCase();
  }
  const canonA = recA ? String(recA.name || "").toLowerCase() : (BANK_NAME_ALIASES[cleanA] || cleanA);
  const canonB = recB ? String(recB.name || "").toLowerCase() : (BANK_NAME_ALIASES[cleanB] || cleanB);
  return canonA === canonB;
}

function getCategoryRateForBank(bankObj, fdType) {
  if (!bankObj) return 0;
  if ((fdType === "NRI FD" || fdType === "NRO FD") && bankObj.nri_allowed === false) {
    return 0;
  }
  if (fdType === "senior citizen FD") return Number(bankObj.senior_rate) || 0;
  if (fdType === "NRO FD") return Number(bankObj.nro_rate || bankObj.general_rate) || 0;
  if (fdType === "NRI FD") return Number(bankObj.nri_rate || bankObj.general_rate) || 0;
  return Number(bankObj.general_rate) || 0;
}

const BANK_NAME_ALIASES = {
  "sbi": "state bank of india",
  "bob": "bank of baroda",
  "boi": "bank of india",
  "pnb": "punjab national bank",
  "iob": "indian overseas bank",
  "psb": "punjab & sind bank",
  "kvb": "karur vysya bank",
  "tmb": "tamilnad mercantile bank",
  "csb": "csb bank",
  "cub": "city union bank",
  "sib": "south indian bank",
  "dcb": "dcb bank",
  "rbl": "rbl bank",
  "yes": "yes bank",
  "hdfc": "hdfc bank",
  "icici": "icici bank",
  "axis": "axis bank",
  "idbi": "idbi bank",
  "kotak": "kotak mahindra bank",
  "indusind": "indusind bank",
  "federal": "federal bank",
  "bandhan": "bandhan bank",
  "canara": "canara bank",
  "idfc": "idfc first bank",
  "ujjivan": "ujjivan small finance bank",
  "utkarsh": "utkarsh small finance bank",
  "unity": "unity small finance bank",
  "suryoday": "suryoday small finance bank",
  "equitas": "equitas small finance bank",
  "esaf": "esaf small finance bank",
  "jana": "jana small finance bank",
  "au": "au small finance bank"
};

function findRbiBankRecord(companyName) {
  if (!companyName) return null;
  const pools = [];
  if (typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS)) pools.push(...RBI_BANKS);
  if (typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS)) {
    RBI_ALL_BANKS.forEach(b => {
      if (!pools.some(p => p && b && p.name === b.name)) pools.push(b);
    });
  }
  if (pools.length === 0) return null;
  const normalized = companyName.trim().toLowerCase().replace(/\s+/g, " ");
  const aliased = BANK_NAME_ALIASES[normalized] || normalized;

  const exact = pools.find(b => b.name && b.name.toLowerCase() === aliased);
  if (exact) return exact;

  return pools.find(b => {
    const bankLower = (b.name || "").toLowerCase();
    return bankLower.includes(aliased) || aliased.includes(bankLower.replace(/\s+(small finance )?bank$/i, ""));
  }) || null;
}

function getPrematurePenaltyRate(companyName, amount, elapsedDays, originalTenureDays, fdType) {
  const bankObj = findRbiBankRecord(companyName);
  const penaltyStr = (bankObj && bankObj.penalty ? bankObj.penalty : "").toLowerCase();
  const condStr = (bankObj && bankObj.conditions ? bankObj.conditions : "").toLowerCase();

  if (bankObj && penaltyStr) {
    // Held-duration tiered rules (e.g. Ujjivan: 0% held > 6m, 0.75% < 6m; Kotak: 0.50% <= 180d, 1.00% > 180d)
    if (penaltyStr.includes("held > 6m") || condStr.includes("held > 6 months")) {
      const shortMatch = condStr.match(/<\s*6\s*months?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const shortRate = shortMatch ? parseFloat(shortMatch[1]) / 100 : 0.0075;
      return elapsedDays > 180 ? 0.0 : shortRate;
    }
    if (condStr.includes("held <= 180")) {
      const earlyMatch = condStr.match(/<=\s*180\s*days?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const lateMatch = condStr.match(/>\s*180\s*days?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      return elapsedDays <= 180
        ? (earlyMatch ? parseFloat(earlyMatch[1]) / 100 : 0.005)
        : (lateMatch ? parseFloat(lateMatch[1]) / 100 : 0.01);
    }

    // Senior-citizen waiver rules (e.g. YES, RBL, IndusInd >= 12m)
    if (penaltyStr.includes("sr. citizen") || condStr.includes("senior citizen")) {
      if (fdType === "senior citizen FD") {
        if (condStr.includes(">= 12 months") || penaltyStr.includes(">=12m")) {
          return originalTenureDays >= 365 ? 0.0 : 0.01;
        }
        return 0.0;
      }
      if (condStr.includes("< 182d")) {
        return elapsedDays < 182 ? 0.005 : 0.01;
      }
      return 0.01;
    }

    // Amount-threshold rules (e.g. SBI <= ₹5,00,000 -> 0.50%, > ₹5,00,000 -> 1.00%)
    if (condStr.includes("5,00,000") || condStr.includes("5l")) {
      const lowMatch = condStr.match(/<=.*?->\s*(\d+(?:\.\d+)?)\s*%/);
      const highMatch = condStr.match(/>.*?->\s*(\d+(?:\.\d+)?)\s*%/);
      return amount <= 500000
        ? (lowMatch ? parseFloat(lowMatch[1]) / 100 : 0.005)
        : (highMatch ? parseFloat(highMatch[1]) / 100 : 0.01);
    }

    // Tenure-threshold rules (e.g. ICICI < 1 year -> 0.50%, >= 1 year -> 1.00%)
    if (condStr.includes("tenure < 1 year")) {
      const shortMatch = condStr.match(/<\s*1\s*year\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const longMatch = condStr.match(/>=\s*1\s*year\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      return originalTenureDays < 365
        ? (shortMatch ? parseFloat(shortMatch[1]) / 100 : 0.005)
        : (longMatch ? parseFloat(longMatch[1]) / 100 : 0.01);
    }

    // Direct single-rate penalty synced in banks_data.js (e.g. "0.50%", "1.00%", "0%")
    const pctMatch = penaltyStr.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) {
      const parsed = parseFloat(pctMatch[1]) / 100;
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 0.05) return parsed;
    }
  }

  // Fallback heuristic when a custom bank is not in RBI_BANKS
  const compUpper = (companyName || "").toUpperCase();
  if (fdType === "senior citizen FD") {
    if (compUpper.includes("YES") || compUpper.includes("RBL") || compUpper.includes("INDUSIND")) return 0.0;
    if (compUpper.includes("UJJIVAN")) return elapsedDays > 180 ? 0.0 : 0.0075;
    if (compUpper.includes("DCB")) return 0.005;
    if (compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) return amount <= 500000 ? 0.005 : 0.01;
  } else {
    if (compUpper.includes("DCB")) return 0.005;
    if ((compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) && amount <= 500000) return 0.005;
  }
  return 0.01;
}

function stripJointSuffix(bankName) {
  let clean = String(bankName || "").trim();
  clean = clean.replace(/\s*\(Joint(?::[^)]*)?\)\s*$/i, "");
  const locSuffix = typeof t === "function" ? String(t("jointSuffix") || "") : "";
  if (locSuffix && clean.endsWith(locSuffix)) {
    clean = clean.slice(0, -locSuffix.length);
  }
  return clean.trim();
}

function getBankStrengthInfo(bankNameOrObj) {
  let rawRecord = null;
  if (bankNameOrObj && typeof bankNameOrObj === "object" && (bankNameOrObj.crisil_rating || typeof bankNameOrObj.car_percent === "number")) {
    rawRecord = bankNameOrObj;
  } else {
    const lookupName = bankNameOrObj && typeof bankNameOrObj === "object"
      ? (bankNameOrObj.bank || bankNameOrObj.name || "")
      : stripJointSuffix(bankNameOrObj);
    rawRecord = findRbiBankRecord(lookupName) || (bankNameOrObj && typeof bankNameOrObj === "object" ? bankNameOrObj : null);
  }
  const metrics = rawRecord ? computeBankStrengthMetrics(rawRecord) : {
    rating: "CRISIL AA-",
    car: 16.0,
    gnpa: 3.2,
    strengthScore: 70
  };
  const ratingScore = metrics.ratingScore || resolveRatingScoreForApp(metrics.rating);
  const hasPoorRating = ratingScore < 76; // Below CRISIL AA- (A+, A, A-, etc.)
  const hasPoorPerformance = metrics.gnpa >= 4.0 || metrics.car < 14.0 || metrics.strengthScore < 70;
  const isPoorBank = hasPoorRating || hasPoorPerformance;
  const poorReasons = [];
  if (hasPoorRating) poorReasons.push(`lower ${metrics.rating} rating`);
  if (metrics.gnpa >= 4.0) poorReasons.push(`high ${metrics.gnpa.toFixed(1)}% GNPA`);
  if (metrics.car < 14.0) poorReasons.push(`low ${metrics.car.toFixed(1)}% CAR`);
  if (metrics.strengthScore < 70 && !hasPoorRating && metrics.gnpa < 4.0 && metrics.car >= 14.0) {
    poorReasons.push(`lower financial strength score (${metrics.strengthScore}/100)`);
  }
  return {
    ...metrics,
    ratingScore,
    hasPoorRating,
    hasPoorPerformance,
    isPoorBank,
    poorReasonText: poorReasons.join(" & "),
    knownInDirectory: Boolean(rawRecord && rawRecord.crisil_rating)
  };
}

function getBankCrisilRating(bankName) {
  const rec = findRbiBankRecord(stripJointSuffix(bankName));
  return rec && rec.crisil_rating ? rec.crisil_rating : "";
}

function getTenureMatchedRateForBank(bankObj, fdType, horizonDays = 365, tenureStrategy = null) {
  if (!bankObj) return { rate: 0, slabLabel: "", isSlabFallback: true };
  if ((fdType === "NRI FD" || fdType === "NRO FD") && bankObj.nri_allowed === false) {
    return { rate: 0, slabLabel: "", isSlabFallback: true };
  }
  if (tenureStrategy === "best_overall" || tenureStrategy === "within_max") {
    const capDays = tenureStrategy === "within_max"
      ? (fdType === "NRI FD" ? Math.max(365, Number(horizonDays) || 365) : Math.max(7, Number(horizonDays) || 365))
      : null;
    if (typeof TenureSlabUtils !== "undefined" && Array.isArray(bankObj.tenure_slabs) && bankObj.tenure_slabs.length > 0 && typeof TenureSlabUtils.selectBestSlabWithinMaxTenure === "function") {
      const picked = TenureSlabUtils.selectBestSlabWithinMaxTenure(bankObj.tenure_slabs, capDays, fdType, bankObj);
      const slabRate = picked && (typeof picked.cardRate === "number" ? picked.cardRate : picked.rate);
      if (typeof slabRate === "number" && slabRate > 0) {
        return {
          rate: slabRate,
          slabLabel: cleanUiDashText(picked.slabLabel || (picked.slab && picked.slab.label) || picked.label || (capDays ? `≤ ${capDays}d` : bankObj.tenure || "")),
          matchedDays: picked.maxDays || capDays || 666,
          isSlabFallback: false
        };
      }
    }
    const headline = getCategoryRateForBank(bankObj, fdType);
    return {
      rate: headline,
      slabLabel: cleanUiDashText(bankObj.tenure || ""),
      matchedDays: capDays || 666,
      isSlabFallback: true
    };
  }
  const safeDays = fdType === "NRI FD" ? Math.max(365, Number(horizonDays) || 365) : Math.max(7, Number(horizonDays) || 365);
  if (typeof TenureSlabUtils !== "undefined" && Array.isArray(bankObj.tenure_slabs) && bankObj.tenure_slabs.length > 0 && typeof TenureSlabUtils.selectApplicableSlabForTenure === "function") {
    const picked = TenureSlabUtils.selectApplicableSlabForTenure(bankObj.tenure_slabs, safeDays, fdType, bankObj);
    const slabRate = picked && (typeof picked.cardRate === "number" ? picked.cardRate : picked.rate);
    if (typeof slabRate === "number" && slabRate > 0) {
      return {
        rate: slabRate,
        slabLabel: cleanUiDashText(picked.slabLabel || (picked.slab && picked.slab.label) || picked.label || `${safeDays}d slab`),
        isSlabFallback: false
      };
    }
  }
  const headline = getCategoryRateForBank(bankObj, fdType);
  return {
    rate: headline,
    slabLabel: cleanUiDashText(bankObj.tenure || ""),
    isSlabFallback: true
  };
}

function getRankedTargetBanks(fdType = state.fdType, horizonDays = null, applyStrategyFloors = false, riskModeOverride = state.riskMode, tenureStrategy = null) {
  const sourceList = (typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS) && RBI_ALL_BANKS.length > 0)
    ? RBI_ALL_BANKS
    : ((typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0) ? RBI_BANKS : []);

  if (sourceList.length === 0) {
    return [
      { bank: "Ujjivan Small Finance Bank", category: "Small Finance Bank", crisil_rating: "CRISIL AA", car_percent: 23.4, gnpa_percent: 2.5, rate: 0.086, tenure: "3y 1d – 3y 6m", strengthScore: 83, compositeScore: 93 },
      { bank: "Suryoday Small Finance Bank", category: "Small Finance Bank", crisil_rating: "CRISIL A+", car_percent: 26.8, gnpa_percent: 3.0, rate: 0.085, tenure: "2y 1d – 3y", strengthScore: 77, compositeScore: 87 },
      { bank: "Unity Small Finance Bank", category: "Small Finance Bank", crisil_rating: "CRISIL A+", car_percent: 30.2, gnpa_percent: 4.5, rate: 0.085, tenure: "501d / 1001d", strengthScore: 77, compositeScore: 87 },
      { bank: "Utkarsh Small Finance Bank", category: "Small Finance Bank", crisil_rating: "CRISIL AA-", car_percent: 21.5, gnpa_percent: 3.9, rate: 0.085, tenure: "666d / 1000d", strengthScore: 75, compositeScore: 86 },
      { bank: "DCB Bank", category: "Private Sector Bank", crisil_rating: "CRISIL AA-", car_percent: 16.6, gnpa_percent: 3.3, rate: 0.0835, tenure: "25m–26m", strengthScore: 72, compositeScore: 79 }
    ];
  }

  const useSlab = typeof horizonDays === "number" && Number.isFinite(horizonDays) && horizonDays > 0;
  const resolvedRows = sourceList.map(b => {
    const picked = (tenureStrategy === "best_overall" || tenureStrategy === "within_max" || useSlab)
      ? getTenureMatchedRateForBank(b, fdType, horizonDays, tenureStrategy)
      : { rate: getCategoryRateForBank(b, fdType), slabLabel: cleanUiDashText(b.tenure), isSlabFallback: false };
    return { b, ...picked };
  }).filter(x => x.rate > 0);
  if (resolvedRows.length === 0) return [];

  // Strategy-aligned scoring & optional exclusion floors matching DynamicAllocationEngine
  const rawMode = riskModeOverride || state.riskMode;
  const modeKey = (rawMode === "high_risk")
    ? "high_risk"
    : ((rawMode === "balanced" || rawMode === "partial_risk") ? "balanced" : "safe");
  const engineCfg = (typeof window !== "undefined" && window.DynamicAllocationEngine && window.DynamicAllocationEngine.STRATEGY_CONFIGS)
    ? window.DynamicAllocationEngine.STRATEGY_CONFIGS[modeKey]
    : null;
  const wStrength = engineCfg ? (engineCfg.weights.financialStrength + engineCfg.weights.creditRating + engineCfg.weights.dicgcProtection) : (modeKey === "safe" ? 0.97 : (modeKey === "balanced" ? 0.65 : 0.15));
  const wRate = engineCfg ? (engineCfg.weights.fdRate + engineCfg.weights.penalty) : (modeKey === "safe" ? 0.03 : (modeKey === "balanced" ? 0.35 : 0.85));
  const dsibBonus = engineCfg && typeof engineCfg.dsibBonus === "number" ? engineCfg.dsibBonus : (modeKey === "safe" ? 10 : (modeKey === "balanced" ? 3 : 0));
  const minStrengthFloor = engineCfg ? engineCfg.minStrengthScore : (modeKey === "safe" ? 68 : (modeKey === "balanced" ? 62 : 55));
  const minRatingFloor = engineCfg ? engineCfg.minRatingScore : (modeKey === "safe" ? 70 : (modeKey === "balanced" ? 65 : 60));
  const minCarFloor = engineCfg ? engineCfg.minCarPercent : (modeKey === "safe" ? 14.0 : (modeKey === "balanced" ? 12.5 : 11.5));
  const maxGnpaFloor = engineCfg ? engineCfg.maxGnpaPercent : (modeKey === "safe" ? 5.0 : (modeKey === "balanced" ? 5.5 : 7.0));

  const ranked = resolvedRows.map(({ b, rate, slabLabel, matchedDays, isSlabFallback }) => {
    const { rating, car, gnpa, hasRating, hasCar, hasGnpa, ratingScore, strengthScore } = computeBankStrengthMetrics(b);
    const adjustedStrength = Math.min(100, strengthScore + (isDsibBank(b.name) ? dsibBonus : 0));
    // Fixed realistic rate anchor band (4.5%–9.5%)
    const rateScore = Math.max(0, Math.min(100, ((rate - 0.045) / 0.05) * 100));
    const compositeScore = Math.round((wRate * rateScore + wStrength * adjustedStrength) * 10) / 10;
    const meetsFloors = (
      strengthScore >= minStrengthFloor &&
      (!hasRating || ratingScore >= minRatingFloor) &&
      (!hasCar || car >= minCarFloor) &&
      (!hasGnpa || gnpa <= maxGnpaFloor)
    );

    return {
      bank: b.name,
      category: b.category || "Commercial Bank",
      crisil_rating: rating,
      car_percent: car,
      gnpa_percent: gnpa,
      rate,
      tenure: slabLabel || cleanUiDashText(b.tenure),
      matchedDays: typeof matchedDays === "number" && Number.isFinite(matchedDays) && matchedDays >= 7 ? matchedDays : null,
      isSlabFallback,
      isDsib: isDsibBank(b.name),
      rawStrengthScore: strengthScore,
      strengthScore: adjustedStrength,
      meetsStrategyFloors: meetsFloors,
      compositeScore
    };
  });

  let finalList = ranked;
  if (applyStrategyFloors) {
    const strictlyEligible = ranked.filter(r => r.meetsStrategyFloors);
    if (strictlyEligible.length > 0) finalList = strictlyEligible;
  }

  finalList.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    if (Math.abs(b.rate - a.rate) > 1e-6) return b.rate - a.rate;
    return b.strengthScore - a.strengthScore;
  });

  return finalList;
}

function getSelectedBankSet() {
  return new Set(
    (Array.isArray(state.selectedTargetBanks) ? state.selectedTargetBanks : [])
      .map(name => String(name || "").trim())
      .filter(Boolean)
  );
}

function getActiveTargetBanks(fdType = state.fdType, horizonDays = null, riskModeOverride = state.riskMode, tenureStrategy = null, includeAllScopedForDicgc = false) {
  const rankedUnfiltered = getRankedTargetBanks(fdType, horizonDays, false, riskModeOverride, tenureStrategy);
  let scoped = rankedUnfiltered;
  if (state.bankSelectionMode === "selected") {
    const checkedSet = getSelectedBankSet();
    scoped = (state.bankFilterMode === "exclude")
      ? rankedUnfiltered.filter(b => !checkedSet.has(b.bank))
      : rankedUnfiltered.filter(b => checkedSet.has(b.bank));
  }
  if (includeAllScopedForDicgc) return scoped;
  const strictlySafe = scoped.filter(b => b.meetsStrategyFloors !== false);
  return strictlySafe.length > 0 ? strictlySafe : scoped;
}

let bankJumpHighlightName = "";
let bankTypeaheadBuffer = "";
let bankTypeaheadTimer = null;

function setSelectedBanksDropdownOpen(isOpen) {
  const dropdown = document.getElementById("selectedBanksDropdown");
  const triggerBtn = document.getElementById("selectedBanksDropdownBtn");
  const menu = document.getElementById("selectedBanksDropdownMenu");
  if (!dropdown || !triggerBtn || !menu) return;
  dropdown.classList.toggle("is-open", Boolean(isOpen));
  menu.style.display = isOpen ? "block" : "none";
  triggerBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
}

function updateSelectedBanksSummaryUi(totalAvailableCount) {
  const selected = Array.from(getSelectedBankSet()).sort((a, b) => a.localeCompare(b));
  const isExcludeMode = state.bankFilterMode === "exclude";
  const activeCount = isExcludeMode
    ? Math.max(0, totalAvailableCount - selected.length)
    : selected.length;

  const chkFilter = document.getElementById("chkExcludeBanksToggle");
  const btnInclude = document.getElementById("btnIncludedBanks");
  const btnExclude = document.getElementById("btnExcludedBanks");
  const triggerText = document.getElementById("selectedBanksTriggerText");
  const badgeEl = document.getElementById("selectedBanksBadge");
  const countEl = document.getElementById("selectedBanksMenuCount");
  const clearBtn = document.getElementById("btnClearSelectedBanks");
  const hintEl = document.getElementById("selectedBanksHint");

  if (chkFilter) chkFilter.checked = isExcludeMode;
  if (btnInclude) {
    btnInclude.classList.toggle("active", !isExcludeMode);
    btnInclude.setAttribute("aria-pressed", String(!isExcludeMode));
  }
  if (btnExclude) {
    btnExclude.classList.toggle("active", isExcludeMode);
    btnExclude.setAttribute("aria-pressed", String(isExcludeMode));
  }

  if (badgeEl) {
    badgeEl.textContent = isExcludeMode
      ? `${selected.length} excluded • ${activeCount} active`
      : `${selected.length} included`;
  }
  if (countEl) {
    countEl.textContent = isExcludeMode
      ? `${selected.length} excluded / ${totalAvailableCount}`
      : `${selected.length} / ${totalAvailableCount} selected`;
  }
  if (clearBtn) {
    clearBtn.style.display = selected.length > 0 ? "inline-flex" : "none";
  }
  if (triggerText) {
    if (isExcludeMode) {
      if (selected.length === 0) {
        triggerText.textContent = `No banks excluded (all ${totalAvailableCount} banks active)`;
      } else if (selected.length <= 2) {
        triggerText.textContent = `Excluded: ${selected.join(", ")} (${activeCount} active)`;
      } else {
        triggerText.textContent = `Excluded (${selected.length}): ${selected.slice(0, 2).join(", ")} +${selected.length - 2} more (${activeCount} active)`;
      }
    } else if (selected.length === 0) {
      triggerText.textContent = "Select banks to include (type character to jump)...";
    } else if (selected.length <= 2) {
      triggerText.textContent = `Included: ${selected.join(", ")}`;
    } else {
      triggerText.textContent = `Included (${selected.length}): ${selected.slice(0, 2).join(", ")} +${selected.length - 2} more`;
    }
  }
  if (hintEl) {
    hintEl.textContent = isExcludeMode
      ? "Excluded Banks: checked banks are excluded; only unchecked banks are processed. Checked banks move automatically to the top; unchecked banks return to alphabetical order."
      : "Included Banks: only checked banks are processed. Checked banks move automatically to the top; unchecked banks return to alphabetical order.";
  }
}

function applyJumpMatchVisual(matchEl) {
  const listEl = document.getElementById("selectedBanksList");
  if (!listEl) return;
  listEl.querySelectorAll(".selected-bank-item.is-jump-match").forEach(el => {
    el.classList.remove("is-jump-match");
  });
  if (!matchEl) {
    bankJumpHighlightName = "";
    return;
  }
  matchEl.classList.add("is-jump-match");
  bankJumpHighlightName = matchEl.dataset.bank || "";
  const stickyHeader = listEl.querySelector(".selected-banks-divider");
  const stickyClearance = stickyHeader ? Math.max(36, stickyHeader.offsetHeight + 8) : 36;
  const centeredTop = matchEl.offsetTop - Math.max(stickyClearance, (listEl.clientHeight - matchEl.offsetHeight) / 2);
  listEl.scrollTo({ top: Math.max(0, centeredTop), behavior: "smooth" });
  if (typeof matchEl.scrollIntoView === "function") {
    matchEl.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
}

function jumpToSelectedBankByQuery(rawQuery, cycleSameChar = false) {
  const listEl = document.getElementById("selectedBanksList");
  if (!listEl) return null;
  const q = String(rawQuery || "").trim().toLowerCase();
  const rows = Array.from(listEl.querySelectorAll(".selected-bank-item"));
  if (!q || rows.length === 0) {
    applyJumpMatchVisual(null);
    return null;
  }

  let matchIdx = -1;
  const aliased = BANK_NAME_ALIASES[q] || "";
  if (aliased) {
    matchIdx = rows.findIndex(r => (r.dataset.bank || "").toLowerCase() === aliased);
  }
  if (matchIdx < 0 && cycleSameChar && q.length === 1 && bankJumpHighlightName) {
    const curIdx = rows.findIndex(r => r.dataset.bank === bankJumpHighlightName);
    if (curIdx >= 0) {
      matchIdx = rows.findIndex((r, idx) => idx > curIdx && (r.dataset.bank || "").toLowerCase().startsWith(q));
    }
  }
  if (matchIdx < 0) {
    matchIdx = rows.findIndex(r => (r.dataset.bank || "").toLowerCase().startsWith(q));
  }
  if (matchIdx < 0) {
    matchIdx = rows.findIndex(r => (r.dataset.bank || "").toLowerCase().includes(q));
  }

  if (matchIdx >= 0) {
    applyJumpMatchVisual(rows[matchIdx]);
    return rows[matchIdx];
  }
  applyJumpMatchVisual(null);
  return null;
}

function renderSelectedBanksDropdownList() {
  const listEl = document.getElementById("selectedBanksList");
  if (!listEl) return;

  const categorizedGroups = getCategorizedLiveBanks();
  const allBanks = categorizedGroups.flatMap(g => g.banks);
  const selectedSet = getSelectedBankSet();
  const selectedBanks = allBanks.filter(b => selectedSet.has(b)).sort((a, b) => a.localeCompare(b));

  const fragment = document.createDocumentFragment();
  const buildBankRow = (bankName, isChecked, showCatTag = false) => {
    const label = document.createElement("label");
    label.className = `selected-bank-item${isChecked ? " is-selected" : ""}${bankJumpHighlightName === bankName ? " is-jump-match" : ""}`;
    label.dataset.bank = bankName;
    label.setAttribute("role", "option");
    label.setAttribute("aria-selected", isChecked ? "true" : "false");

    const nameSpan = document.createElement("span");
    nameSpan.className = "selected-bank-name";
    nameSpan.textContent = bankName;

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.className = "selected-bank-checkbox";
    chk.value = bankName;
    chk.checked = isChecked;
    chk.setAttribute("aria-label", `Select ${bankName}`);

    chk.addEventListener("change", () => {
      toggleTargetBankSelection(bankName, chk.checked);
    });

    label.appendChild(nameSpan);
    if (showCatTag) {
      const tagText = getBankCategoryShortTag(bankName);
      if (tagText) {
        const tag = document.createElement("span");
        tag.className = "selected-bank-cat-tag";
        tag.textContent = tagText;
        label.appendChild(tag);
      }
    }
    label.appendChild(chk);
    return label;
  };

  if (selectedBanks.length > 0) {
    const selHeader = document.createElement("div");
    selHeader.className = "selected-banks-divider";
    selHeader.textContent = `Selected (${selectedBanks.length}) — Moved to Top`;
    fragment.appendChild(selHeader);
    selectedBanks.forEach(bankName => fragment.appendChild(buildBankRow(bankName, true, true)));
  }

  categorizedGroups.forEach(group => {
    const remainingInGroup = group.banks.filter(b => !selectedSet.has(b));
    if (remainingInGroup.length === 0) return;
    const catHeader = document.createElement("div");
    catHeader.className = "selected-banks-divider";
    catHeader.textContent = `${group.heading} (${remainingInGroup.length})`;
    fragment.appendChild(catHeader);
    remainingInGroup.forEach(bankName => fragment.appendChild(buildBankRow(bankName, false, false)));
  });

  const prevScrollTop = listEl.scrollTop;
  listEl.innerHTML = "";
  listEl.appendChild(fragment);
  listEl.scrollTop = prevScrollTop;
  updateSelectedBanksSummaryUi(allBanks.length);
}

function toggleTargetBankSelection(bankName, isSelected) {
  const cleanName = String(bankName || "").trim();
  if (!cleanName) return;
  const selectedSet = getSelectedBankSet();
  if (isSelected) {
    selectedSet.add(cleanName);
  } else {
    selectedSet.delete(cleanName);
  }
  state.selectedTargetBanks = Array.from(selectedSet).sort((a, b) => a.localeCompare(b));
  saveCurrentUserBankPrefs();
  renderSelectedBanksDropdownList();
  updateDynamicPrompt();
  validateAllRequired();
}

function syncBankSelectionUi() {
  const isSelectedMode = state.bankSelectionMode === "selected";
  const radioUnlimited = document.getElementById("radioBankModeUnlimited");
  const radioSelected = document.getElementById("radioBankModeSelected");
  const lblUnlimited = document.getElementById("labelBankModeUnlimited");
  const lblSelected = document.getElementById("labelBankModeSelected");
  const panel = document.getElementById("selectedBanksPanel");

  if (radioUnlimited) radioUnlimited.checked = !isSelectedMode;
  if (radioSelected) radioSelected.checked = isSelectedMode;
  if (lblUnlimited) lblUnlimited.classList.toggle("active", !isSelectedMode);
  if (lblSelected) lblSelected.classList.toggle("active", isSelectedMode);
  if (panel) panel.style.display = isSelectedMode ? "block" : "none";

  updateSelectedBanksSummaryUi(getLiveBankNamesAlphabetical().length);
  if (!isSelectedMode) {
    setSelectedBanksDropdownOpen(false);
  } else {
    renderSelectedBanksDropdownList();
  }
}

function bindBankSelectionEvents() {
  const radioUnlimited = document.getElementById("radioBankModeUnlimited");
  const radioSelected = document.getElementById("radioBankModeSelected");
  const chkExcludeToggle = document.getElementById("chkExcludeBanksToggle");
  const btnIncludeBanks = document.getElementById("btnIncludedBanks");
  const btnExcludeBanks = document.getElementById("btnExcludedBanks");
  const dropdown = document.getElementById("selectedBanksDropdown");
  const triggerBtn = document.getElementById("selectedBanksDropdownBtn");
  const menu = document.getElementById("selectedBanksDropdownMenu");
  const jumpInput = document.getElementById("selectedBanksJumpInput");
  const clearBtn = document.getElementById("btnClearSelectedBanks");

  const handleModeSwitch = (mode) => {
    state.bankSelectionMode = mode === "selected" ? "selected" : "unlimited";
    saveCurrentUserBankPrefs();
    syncBankSelectionUi();
    if (state.bankSelectionMode === "selected") {
      setSelectedBanksDropdownOpen(true);
    }
    updateDynamicPrompt();
    validateAllRequired();
  };

  const setBankFilterMode = (filterMode) => {
    state.bankFilterMode = filterMode === "exclude" ? "exclude" : "include";
    saveCurrentUserBankPrefs();
    updateSelectedBanksSummaryUi(getLiveBankNamesAlphabetical().length);
    updateDynamicPrompt();
    validateAllRequired();
  };

  if (chkExcludeToggle) {
    chkExcludeToggle.addEventListener("change", () => {
      setBankFilterMode(chkExcludeToggle.checked ? "exclude" : "include");
    });
  }
  if (btnIncludeBanks) {
    btnIncludeBanks.addEventListener("click", () => setBankFilterMode("include"));
  }
  if (btnExcludeBanks) {
    btnExcludeBanks.addEventListener("click", () => setBankFilterMode("exclude"));
  }

  if (radioUnlimited) {
    radioUnlimited.addEventListener("change", () => {
      if (radioUnlimited.checked) handleModeSwitch("unlimited");
    });
  }
  if (radioSelected) {
    radioSelected.addEventListener("change", () => {
      if (radioSelected.checked) handleModeSwitch("selected");
    });
  }

  let selectedBanksFocusOpenedAt = 0;
  let suppressSelectedBanksFocusUntil = 0;
  let selectedBanksOpeningTick = false;

  if (triggerBtn && menu) {
    triggerBtn.addEventListener("focus", () => {
      if (Date.now() < suppressSelectedBanksFocusUntil) return;
      if (menu.style.display === "none") {
        selectedBanksOpeningTick = true;
        setTimeout(() => { selectedBanksOpeningTick = false; }, 0);
        renderSelectedBanksDropdownList();
        setSelectedBanksDropdownOpen(true);
        selectedBanksFocusOpenedAt = Date.now();
      }
    });
    triggerBtn.addEventListener("click", () => {
      if (menu.style.display !== "none" && (Date.now() - selectedBanksFocusOpenedAt) < 350) {
        return;
      }
      const opening = menu.style.display === "none";
      if (opening) {
        selectedBanksOpeningTick = true;
        setTimeout(() => { selectedBanksOpeningTick = false; }, 0);
        renderSelectedBanksDropdownList();
      } else {
        suppressSelectedBanksFocusUntil = Date.now() + 300;
      }
      setSelectedBanksDropdownOpen(opening);
    });
  }

  if (jumpInput) {
    jumpInput.addEventListener("input", () => {
      jumpToSelectedBankByQuery(jumpInput.value, false);
    });
    jumpInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        suppressSelectedBanksFocusUntil = Date.now() + 300;
        setSelectedBanksDropdownOpen(false);
        triggerBtn?.focus();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const highlighted = document.querySelector("#selectedBanksList .selected-bank-item.is-jump-match")
          || jumpToSelectedBankByQuery(jumpInput.value, false);
        if (highlighted) {
          const chk = highlighted.querySelector(".selected-bank-checkbox");
          if (chk) toggleTargetBankSelection(highlighted.dataset.bank, !chk.checked);
        }
      }
    });
  }

  const handleTypeaheadKey = (e) => {
    if (e.target === jumpInput) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      suppressSelectedBanksFocusUntil = Date.now() + 300;
      setSelectedBanksDropdownOpen(false);
      triggerBtn?.focus();
      return;
    }
    if (e.key && e.key.length === 1 && /[a-z0-9]/i.test(e.key)) {
      e.preventDefault();
      if (menu && menu.style.display === "none") {
        renderSelectedBanksDropdownList();
        setSelectedBanksDropdownOpen(true);
      }
      const ch = e.key.toLowerCase();
      const cycleSame = bankTypeaheadBuffer === ch;
      bankTypeaheadBuffer = cycleSame ? ch : (bankTypeaheadBuffer + ch);
      clearTimeout(bankTypeaheadTimer);
      bankTypeaheadTimer = setTimeout(() => { bankTypeaheadBuffer = ""; }, 900);
      if (jumpInput) jumpInput.value = bankTypeaheadBuffer;
      const matched = jumpToSelectedBankByQuery(bankTypeaheadBuffer, cycleSame);
      if (!matched && !cycleSame) {
        bankTypeaheadBuffer = ch;
        if (jumpInput) jumpInput.value = ch;
        jumpToSelectedBankByQuery(ch, false);
      }
    }
  };

  if (triggerBtn) triggerBtn.addEventListener("keydown", handleTypeaheadKey);
  if (menu) menu.addEventListener("keydown", handleTypeaheadKey);

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      state.selectedTargetBanks = [];
      bankJumpHighlightName = "";
      if (jumpInput) jumpInput.value = "";
      renderSelectedBanksDropdownList();
      updateDynamicPrompt();
      validateAllRequired();
    });
  }

  document.addEventListener("click", (e) => {
    if (selectedBanksOpeningTick) return;
    if (!dropdown || !menu || menu.style.display === "none") return;
    if (!e.target || !e.target.isConnected) return;
    if (!dropdown.contains(e.target)) {
      setSelectedBanksDropdownOpen(false);
    }
  });

  syncBankSelectionUi();
}

function formatBankSyncTimestampIst(isoString) {
  const clean = String(isoString || "").trim();
  if (!clean) return { dateOnly: "—", fullIst: "Not recorded", ts: 0, hasTime: false };
  const hasTime = /T\d{2}:\d{2}/.test(clean);
  const d = new Date(clean);
  if (Number.isNaN(d.getTime())) return { dateOnly: clean, fullIst: clean, ts: 0, hasTime: false };
  try {
    const dateOnly = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(d);
    const fullIst = hasTime
      ? new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        }).format(d) + " IST"
      : dateOnly;
    return { dateOnly, fullIst, ts: d.getTime(), hasTime };
  } catch (_) {
    return { dateOnly: clean.slice(0, 10), fullIst: clean, ts: d.getTime(), hasTime: false };
  }
}

function getAggregatorProviderName(rateSource) {
  const raw = String(rateSource || "").trim();
  const paren = raw.match(/\(([^)]+)\)/);
  if (paren && paren[1]) return paren[1].trim();
  if (/stable\s*money/i.test(raw)) return "Stable Money";
  if (/rate\s*scan|ratescan/i.test(raw)) return "RateScan";
  if (/et\s*money/i.test(raw)) return "ET Money";
  return "Aggregator";
}

function adjustLaptopBankRatesSevenRows() {
  const modalEl = document.getElementById("bankRatesModal");
  const bodyEl = document.getElementById("bankRatesTableBody");
  if (!modalEl || !bodyEl) return;
  const wrapEl = bodyEl.closest(".bank-rates-table-wrap");
  const contentEl = modalEl.querySelector(".bank-rates-modal-content");
  if (!wrapEl || !contentEl) return;

  if (window.innerWidth < 768) {
    wrapEl.style.removeProperty("--br-laptop-pad-v");
    wrapEl.style.flex = "";
    wrapEl.style.height = "";
    contentEl.style.height = "";
    return;
  }
  if (modalEl.style.display !== "flex") return;

  const dataRows = Array.from(bodyEl.querySelectorAll("tr:not(.br-category-row)"));
  const tableEl = bodyEl.closest("table");
  if (!tableEl || dataRows.length === 0) {
    wrapEl.style.removeProperty("--br-laptop-pad-v");
    wrapEl.style.flex = "";
    wrapEl.style.height = "";
    contentEl.style.height = "";
    return;
  }

  const prevScroll = wrapEl.scrollTop;
  wrapEl.style.flex = "";
  wrapEl.style.height = "";
  contentEl.style.height = "";
  wrapEl.style.setProperty("--br-laptop-pad-v", "10px");
  wrapEl.scrollTop = 0;

  const count7 = Math.min(7, dataRows.length);
  const targetRow = dataRows[count7 - 1];
  const tableRect = tableEl.getBoundingClientRect();
  const rowRect = targetRow.getBoundingClientRect();
  const natural7H = Math.ceil(rowRect.bottom - tableRect.top + 3);
  const availableH = wrapEl.clientHeight;
  if (availableH > 80 && natural7H > 80) {
    const deltaPerSide = Math.floor((availableH - natural7H) / (2 * count7));
    const adjustedPad = Math.max(5, Math.min(24, 10 + deltaPerSide));
    wrapEl.style.setProperty("--br-laptop-pad-v", `${adjustedPad}px`);
    const updatedBottom = Math.ceil(targetRow.getBoundingClientRect().bottom - tableEl.getBoundingClientRect().top + 3);
    if (updatedBottom > 80) {
      wrapEl.style.flex = "0 0 auto";
      wrapEl.style.height = `${updatedBottom}px`;
      contentEl.style.height = "auto";
    }
  }
  wrapEl.scrollTop = prevScroll;
}

function renderBankRatesDirectoryTable() {
  const bodyEl = document.getElementById("bankRatesTableBody");
  const summaryEl = document.getElementById("bankRatesLastUpdatedSummary");
  const metaBarEl = document.getElementById("bankRatesMetaBar");
  const searchEl = document.getElementById("bankRatesSearchInput");
  const sortEl = document.getElementById("bankRatesSortSelect");
  if (!bodyEl) return;

  const sourceList = (typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS) && RBI_ALL_BANKS.length > 0)
    ? RBI_ALL_BANKS
    : ((typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS)) ? RBI_BANKS : []);
  const enriched = sourceList.map(b => {
    const ver = formatBankSyncTimestampIst(b.last_verified);
    return { bank: b, ver };
  });

  const maxTs = enriched.reduce((mx, x) => Math.max(mx, x.ver.ts), 0);
  const newestVer = maxTs > 0 ? formatBankSyncTimestampIst(new Date(maxTs).toISOString()) : { dateOnly: "—", fullIst: "Unknown" };
  const minTs = enriched.filter(x => x.ver.ts > 0).reduce((mn, x) => Math.min(mn, x.ver.ts), Infinity);
  const oldestVer = Number.isFinite(minTs) ? formatBankSyncTimestampIst(new Date(minTs).toISOString()) : { dateOnly: "—", fullIst: "Unknown" };
  const newestDateCount = enriched.filter(x => x.ver.dateOnly === newestVer.dateOnly).length;

  const query = String(searchEl ? searchEl.value : "").trim().toLowerCase();
  const sortMode = sortEl ? sortEl.value : "category_grouped";

  const filtered = enriched.filter(({ bank }) => {
    if (!query) return true;
    return (
      String(bank.name || "").toLowerCase().includes(query) ||
      String(bank.category || "").toLowerCase().includes(query) ||
      String(bank.crisil_rating || "").toLowerCase().includes(query) ||
      String(bank.tenure || "").toLowerCase().includes(query) ||
      String(bank.rate_source || "").toLowerCase().includes(query)
    );
  });

  const catOrderMap = Object.fromEntries(BANK_CATEGORIES_DISPLAY.map((c, idx) => [c.key, idx]));

  filtered.sort((a, b) => {
    if (sortMode === "category_grouped") {
      const ca = catOrderMap[a.bank.category] ?? 99;
      const cb = catOrderMap[b.bank.category] ?? 99;
      if (ca !== cb) return ca - cb;
      const srDiff = (Number(b.bank.senior_rate) || 0) - (Number(a.bank.senior_rate) || 0);
      if (Math.abs(srDiff) > 1e-6) return srDiff;
      return String(a.bank.name || "").localeCompare(String(b.bank.name || ""));
    }
    if (sortMode === "latest_updated") {
      if (b.ver.ts !== a.ver.ts) return b.ver.ts - a.ver.ts;
      const srDiff = (Number(b.bank.senior_rate) || 0) - (Number(a.bank.senior_rate) || 0);
      if (Math.abs(srDiff) > 1e-6) return srDiff;
    } else if (sortMode === "general_desc") {
      const grDiff = (Number(b.bank.general_rate) || 0) - (Number(a.bank.general_rate) || 0);
      if (Math.abs(grDiff) > 1e-6) return grDiff;
    } else if (sortMode === "name_asc") {
      return String(a.bank.name || "").localeCompare(String(b.bank.name || ""));
    }
    const srDiff = (Number(b.bank.senior_rate) || 0) - (Number(a.bank.senior_rate) || 0);
    if (Math.abs(srDiff) > 1e-6) return srDiff;
    return String(a.bank.name || "").localeCompare(String(b.bank.name || ""));
  });

  if (summaryEl) {
    const sfbCount = sourceList.filter(b => b.category === "Small Finance Bank").length;
    const pvtCount = sourceList.filter(b => b.category === "Private Sector Bank").length;
    const pubCount = sourceList.filter(b => b.category === "Public Sector Bank").length;
    summaryEl.textContent = `Last Updated: ${newestVer.fullIst} • All ${sourceList.length} RBI-Scheduled Banks (${sfbCount} Small Finance • ${pvtCount} Private • ${pubCount} Public)`;
  }
  const aggCount = enriched.filter(x => /aggregator/i.test(String(x.bank.rate_source || ""))).length;
  if (metaBarEl) {
    metaBarEl.innerHTML = `
      <span class="bank-rates-meta-pill is-fresh">🕒 Latest Sync: ${escapeHtml(newestVer.fullIst)} (${newestDateCount} banks)</span>
      <span class="bank-rates-meta-pill">📅 Oldest Cached Entry: ${escapeHtml(oldestVer.dateOnly)}</span>
      <span class="bank-rates-meta-pill">🏦 Showing ${filtered.length} of ${sourceList.length} Top Banks</span>
      ${aggCount > 0 ? `<span class="bank-rates-meta-pill is-aggregator-warn">⚠️ Picked from Aggregator: ${aggCount}</span>` : ""}
    `;
  }

  const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v)) ? `${(v * 100).toFixed(2)}%` : "—";
  const fmtRateCell = (v, isAgg, providerName, aggDateLabel) => {
    const pct = fmtPct(v);
    if (!isAgg || pct === "—") return escapeHtml(pct);
    const title = escapeHtml(
      aggDateLabel && aggDateLabel !== "—"
        ? `Taken from Aggregator: ${providerName} (Updated ${aggDateLabel})`
        : `Taken from Aggregator: ${providerName}`
    );
    return `<span title="${title}">${escapeHtml(pct)}</span>`;
  };

  if (filtered.length === 0) {
    bodyEl.innerHTML = `<tr><td colspan="10" style="text-align: center; padding: 24px; color: #64748B; font-weight: 600;">No banks match "${escapeHtml(query)}".</td></tr>`;
    return;
  }

  let lastRenderedCategory = null;
  bodyEl.innerHTML = filtered.map(({ bank, ver }, idx) => {
    const isNewest = ver.dateOnly === newestVer.dateOnly;
    const rateLinkHtml = bank.rate_url && /^https?:\/\//i.test(bank.rate_url)
      ? `<a class="br-source-link" href="${escapeHtml(bank.rate_url)}" target="_blank" rel="noopener noreferrer" title="Open official bank rate page">↗</a>`
      : "";
    let catRowHtml = "";
    if (sortMode === "category_grouped" && bank.category !== lastRenderedCategory) {
      lastRenderedCategory = bank.category;
      const catInfo = BANK_CATEGORIES_DISPLAY.find(c => c.key === bank.category);
      const heading = catInfo ? catInfo.heading : (bank.category || "Other Banks");
      const countInCat = filtered.filter(x => x.bank.category === bank.category).length;
      catRowHtml = `<tr class="br-category-row"><td colspan="10">${escapeHtml(heading)} (${countInCat})</td></tr>`;
    }
    const isAggregator = /aggregator/i.test(String(bank.rate_source || ""));
    const providerName = isAggregator ? getAggregatorProviderName(bank.rate_source) : "";
    const aggVer = (isAggregator && bank.aggregator_updated_at) ? formatBankSyncTimestampIst(bank.aggregator_updated_at) : null;
    const aggDateLabel = aggVer && aggVer.dateOnly !== "—" ? aggVer.dateOnly : "";
    const srcTitle = isAggregator
      ? `Picked from ${providerName}${aggDateLabel ? ` (Updated ${aggDateLabel})` : ""}`
      : "";
    const sourceBadgeHtml = isAggregator
      ? `<span class="br-source-badge is-aggregator" title="${escapeHtml(srcTitle)}">! Taken from Aggregator: ${escapeHtml(providerName)}${aggDateLabel ? ` • ${escapeHtml(aggDateLabel)}` : ""}</span>`
      : "";
    const toIstDateKey = (ts) => {
      if (!ts || !Number.isFinite(ts)) return "";
      try {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts));
      } catch (_) {
        return new Date(ts).toISOString().slice(0, 10);
      }
    };
    const syncDateKey = toIstDateKey(ver.ts);
    const aggDateKey = aggVer ? toIstDateKey(aggVer.ts) : "";
    const useSyncAsUpdated = Boolean(syncDateKey && (!aggDateKey || syncDateKey >= aggDateKey));
    const syncTimeText = ver.hasTime ? ver.fullIst.replace(ver.dateOnly + ", ", "") : "";
    const primaryDateText = (isAggregator && !useSyncAsUpdated && aggDateLabel) ? aggDateLabel : ver.dateOnly;
    const subDateText = isAggregator
      ? (useSyncAsUpdated
          ? (syncTimeText ? `${providerName} • ${syncTimeText}` : providerName)
          : `${providerName} updated`)
      : syncTimeText;
    const updatedPillClass = (isNewest && useSyncAsUpdated)
      ? "br-updated-pill"
      : (isAggregator && !useSyncAsUpdated ? "br-source-badge is-aggregator" : "");

    const rawSlabs = Array.isArray(bank.tenure_slabs) ? bank.tenure_slabs.slice() : [];
    rawSlabs.sort((a, b) => (Number(a.minDays) || 0) - (Number(b.minDays) || 0));
    const hasSlabs = rawSlabs.length > 0;
    const slabRowId = `br-slabs-${idx}`;
    const expandBtnHtml = hasSlabs
      ? `<button type="button" class="br-expand-btn" aria-expanded="false" aria-controls="${slabRowId}" title="Show all ${rawSlabs.length} tenure slabs" onclick="toggleBankSlabRow('${slabRowId}', this)">+</button>`
      : "";
    const slabDetailHtml = hasSlabs
      ? (() => {
          const condText = bank.conditions ? cleanUiDashText(bank.conditions) : "";
          const perfParts = [];
          if (bank.crisil_rating) perfParts.push(bank.crisil_rating);
          if (typeof bank.car_percent === "number") perfParts.push(`CAR ${bank.car_percent}%`);
          if (typeof bank.gnpa_percent === "number") perfParts.push(`GNPA ${bank.gnpa_percent}%`);
          const srcLabel = isAggregator ? `Aggregator: ${providerName}${aggDateLabel ? ` (${aggDateLabel})` : ""}` : "Official Bank Website";
          return `
        <tr class="br-slab-detail-row" id="${slabRowId}" style="display: none;">
          <td colspan="10">
            <div class="br-slab-wrap">
              <div class="br-slab-header">All Tenure Slabs &amp; Details — ${escapeHtml(bank.name || "")} (${rawSlabs.length} slabs)</div>
              <div class="br-slab-summary">
                <span><strong>Peak Senior:</strong> ${fmtPct(bank.senior_rate)}</span>
                <span><strong>Peak General:</strong> ${fmtPct(bank.general_rate)}</span>
                <span><strong>Peak NRO:</strong> ${fmtPct(bank.nro_rate)}</span>
                <span><strong>Peak NRE (NRI):</strong> ${fmtPct(bank.nri_rate)}</span>
                <span><strong>Penalty:</strong> ${escapeHtml(bank.penalty || "—")}</span>
                ${perfParts.length ? `<span><strong>Health:</strong> ${escapeHtml(perfParts.join(" • "))}</span>` : ""}
                <span><strong>Source:</strong> ${escapeHtml(srcLabel)}</span>
              </div>
              ${condText ? `<div class="br-slab-cond"><strong>Premature Conditions:</strong> ${escapeHtml(condText)}</div>` : ""}
              <table class="br-slab-subtable">
                <thead>
                  <tr>
                    <th>Tenure Slab</th>
                    <th style="text-align: right;">General %</th>
                    <th style="text-align: right;">Senior Citizen %</th>
                    <th style="text-align: right;">NRO %</th>
                    <th style="text-align: right;">NRE (NRI) %</th>
                  </tr>
                </thead>
                <tbody>
                  ${rawSlabs.map(s => {
                    const hasExplicitNro = typeof s.nroRate === "number" && Number.isFinite(s.nroRate);
                    const nroRatio = (!hasExplicitNro && typeof bank.nro_rate === "number" && typeof bank.general_rate === "number" && bank.general_rate > 0)
                      ? (bank.nro_rate / bank.general_rate)
                      : 1;
                    const nroVal = hasExplicitNro
                      ? s.nroRate
                      : (typeof s.generalRate === "number" ? Number(Math.min(0.12, Math.max(0.025, s.generalRate * nroRatio)).toFixed(4)) : null);
                    const nroDerived = !hasExplicitNro && nroVal != null;
                    const hasExplicitNri = typeof s.nriRate === "number" && Number.isFinite(s.nriRate);
                    const nriAllowed = hasExplicitNri || (Number(s.maxDays) || 0) >= 365;
                    const nriRatio = (!hasExplicitNri && typeof bank.nri_rate === "number" && typeof bank.general_rate === "number" && bank.general_rate > 0)
                      ? (bank.nri_rate / bank.general_rate)
                      : 1;
                    const nriComputed = hasExplicitNri
                      ? s.nriRate
                      : (nriAllowed && typeof s.generalRate === "number" ? Number(Math.min(0.12, Math.max(0.025, s.generalRate * nriRatio)).toFixed(4)) : null);
                    const nriText = nriComputed != null
                      ? `${fmtPct(nriComputed)}${hasExplicitNri ? "" : "*"}`
                      : (nriAllowed ? "—" : "N/A (< 1 yr)");
                    return `
                    <tr>
                      <td>${escapeHtml(cleanUiDashText(s.label || `${s.minDays}–${s.maxDays} days`))}</td>
                      <td style="text-align: right;">${fmtPct(s.generalRate)}</td>
                      <td style="text-align: right; font-weight: 700;" class="br-slab-senior-cell">${fmtPct(s.seniorRate)}</td>
                      <td style="text-align: right;">${escapeHtml(nroVal != null ? `${fmtPct(nroVal)}${nroDerived ? "*" : ""}` : "—")}</td>
                      <td style="text-align: right;" class="${nriAllowed ? "br-slab-nri-allowed" : "br-slab-nri-na"}">${escapeHtml(nriText)}</td>
                    </tr>
                  `;
                  }).join("")}
                </tbody>
              </table>
              <div class="br-slab-footnote">* Follows General card rate where bank does not publish a separate per-slab NRO/NRE table. NRE deposits require minimum 1 year (365 days) tenure per RBI rules.</div>
            </div>
          </td>
        </tr>
      `;
        })()
      : "";

    return catRowHtml + `
      <tr>
        <td style="text-align: center; font-weight: 700;" class="br-index-cell">${idx + 1}</td>
        <td>
          <div class="br-bank-name">${expandBtnHtml}${escapeHtml(bank.name || "—")}${rateLinkHtml}</div>
          <div class="br-bank-meta-row"><span class="br-bank-cat">${escapeHtml(bank.category || "Commercial Bank")}</span>${sourceBadgeHtml}</div>
        </td>
        <td style="font-weight: 700; white-space: nowrap;" class="br-rating-cell">${escapeHtml(bank.crisil_rating || "—")}</td>
        <td style="text-align: right;" class="br-rate-senior">${fmtRateCell(bank.senior_rate, isAggregator, providerName, aggDateLabel)}</td>
        <td style="text-align: right;" class="br-rate-num">${fmtRateCell(bank.general_rate, isAggregator, providerName, aggDateLabel)}</td>
        <td style="text-align: right;" class="br-rate-num">${fmtRateCell(bank.nro_rate, isAggregator, providerName, aggDateLabel)}</td>
        <td style="text-align: right;" class="br-rate-num">${fmtRateCell(bank.nri_rate, isAggregator, providerName, aggDateLabel)}</td>
        <td>${escapeHtml(cleanUiDashText(bank.tenure || "—"))}</td>
        <td>${escapeHtml(bank.penalty || "—")}</td>
        <td class="br-updated-cell">
          <span class="${updatedPillClass}">${escapeHtml(primaryDateText)}</span>
          <div class="br-updated-date-sub">${escapeHtml(subDateText)}</div>
        </td>
      </tr>
    ` + slabDetailHtml;
  }).join("");
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(adjustLaptopBankRatesSevenRows);
  }
}

window.toggleBankSlabRow = function(rowId, btn) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const isOpen = row.style.display !== "none";
  row.style.display = isOpen ? "none" : "table-row";
  if (btn) {
    btn.textContent = isOpen ? "+" : "−";
    btn.setAttribute("aria-expanded", String(!isOpen));
    btn.title = isOpen ? "Show all tenure slabs" : "Hide tenure slabs";
  }
};

function extractNamedJsonArray(sourceText, varName) {
  const marker = `const ${varName} =`;
  const idx = sourceText.indexOf(marker);
  if (idx === -1) return null;
  const startBracket = sourceText.indexOf("[", idx + marker.length);
  if (startBracket === -1) return null;
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = startBracket; i < sourceText.length; i++) {
    const ch = sourceText[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === "[") depth++;
      else if (ch === "]") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(sourceText.slice(startBracket, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

let lastBankCatalogFetchMs = 0;
let inFlightBankCatalogPromise = null;

async function refreshLatestBankDataCatalog(options = {}) {
  const now = Date.now();
  if (!options.force && (now - lastBankCatalogFetchMs) < 15000) return false;
  if (inFlightBankCatalogPromise) return inFlightBankCatalogPromise;
  if (typeof location !== "undefined" && location.protocol === "file:") return false;

  inFlightBankCatalogPromise = (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(`banks_data.js?_cb=${Date.now()}`, {
        signal: ctrl.signal,
        cache: "no-store",
        headers: { "Cache-Control": "no-cache, no-store, must-revalidate", "Pragma": "no-cache" }
      });
      if (!res.ok) return false;
      const jsText = await res.text();
      const freshTop = extractNamedJsonArray(jsText, "RBI_BANKS");
      const freshAll = extractNamedJsonArray(jsText, "RBI_ALL_BANKS");
      let changed = false;
      if (Array.isArray(freshTop) && freshTop.length > 0 && typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS)) {
        RBI_BANKS.splice(0, RBI_BANKS.length, ...freshTop);
        changed = true;
      }
      if (Array.isArray(freshAll) && freshAll.length > 0 && typeof RBI_ALL_BANKS !== "undefined" && Array.isArray(RBI_ALL_BANKS)) {
        RBI_ALL_BANKS.splice(0, RBI_ALL_BANKS.length, ...freshAll);
        changed = true;
      }
      lastBankCatalogFetchMs = Date.now();
      if (changed) {
        const modalEl = document.getElementById("bankRatesModal");
        if (modalEl && modalEl.style.display === "flex") renderBankRatesDirectoryTable();
        if (typeof syncBankSelectionUi === "function") syncBankSelectionUi();
        if (state.analysisResults && validateAllRequired(true)) {
          runOptimization();
        }
      }
      return changed;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
      inFlightBankCatalogPromise = null;
    }
  })();

  return inFlightBankCatalogPromise;
}

function bindBankRatesModalEvents() {
  const modalEl = document.getElementById("bankRatesModal");
  const openBtn = document.getElementById("btnViewBankRates");
  const closeBtn = document.getElementById("btnCloseBankRates");
  const searchEl = document.getElementById("bankRatesSearchInput");
  const sortEl = document.getElementById("bankRatesSortSelect");
  if (!modalEl || !openBtn) return;

  const openModal = () => {
    renderBankRatesDirectoryTable();
    modalEl.style.display = "flex";
    modalEl.setAttribute("aria-hidden", "false");
    adjustLaptopBankRatesSevenRows();
    if (searchEl) searchEl.focus();
    refreshLatestBankDataCatalog({ force: true });
  };
  window.addEventListener("resize", () => {
    if (modalEl.style.display === "flex") adjustLaptopBankRatesSevenRows();
  });

  const closeModal = () => {
    modalEl.style.display = "none";
    modalEl.setAttribute("aria-hidden", "true");
  };

  openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl.style.display === "flex") {
      closeModal();
    }
  });
  if (searchEl) {
    searchEl.addEventListener("input", renderBankRatesDirectoryTable);
  }
  if (sortEl) {
    sortEl.addEventListener("change", renderBankRatesDirectoryTable);
  }
}

function getBankDropdownOptions(selectedBank) {
  const categorizedGroups = getCategorizedAllRbiBanks();
  const allBankNames = categorizedGroups.flatMap(g => g.banks);
  let options = `<option value="" ${!selectedBank ? "selected disabled" : ""}>-- Select Bank --</option>`;
  const trimmedSelected = (selectedBank || "").trim();
  const isStandard = allBankNames.includes(trimmedSelected);

  if (trimmedSelected && !isStandard) {
    options += `<option value="${escapeHtml(trimmedSelected)}" selected>📌 ${escapeHtml(trimmedSelected)} (Custom)</option>`;
  }

  categorizedGroups.forEach(group => {
    options += `<optgroup label="${escapeHtml(group.heading)}">`;
    group.banks.forEach(bank => {
      const isSel = bank === trimmedSelected ? "selected" : "";
      options += `<option value="${escapeHtml(bank)}" ${isSel}>${escapeHtml(bank)}</option>`;
    });
    options += `</optgroup>`;
  });
  return options;
}

function getPayoutFrequencyOptions(selectedFreq) {
  const norm = normalizePayoutFrequency(selectedFreq);
  let options = `<option value="" ${!norm ? "selected disabled" : ""}>-- Select Frequency --</option>`;
  INTEREST_PAYOUT_FREQUENCIES.forEach(freq => {
    const isSel = freq === norm ? "selected" : "";
    options += `<option value="${escapeHtml(freq)}" ${isSel}>${escapeHtml(freq)}</option>`;
  });
  return options;
}

let activeRowBankIdx = -1;
let activeRowBankTrigger = null;
let suppressRowBankFocusUntil = 0;
let rowBankFocusOpenedAt = 0;
let rowBankFocusOpenedTrigger = null;
let rowBankOpeningTick = false;

function getOrCreateRowBankMenu() {
  let menu = document.getElementById("rowBankFloatingMenu");
  if (menu) return menu;

  menu = document.createElement("div");
  menu.id = "rowBankFloatingMenu";
  menu.className = "row-bank-floating-menu";
  menu.setAttribute("role", "listbox");
  menu.innerHTML = `
    <div class="row-bank-search-wrap">
      <input type="text" id="rowBankSearchInput" class="row-bank-search-input" placeholder="Type bank name (e.g. SBI, HDFC, Ujjivan) + Enter..." autocomplete="off" spellcheck="false" aria-label="Search bank name">
    </div>
    <div id="rowBankOptionsList" class="row-bank-options-list"></div>
  `;
  document.body.appendChild(menu);

  const searchInp = menu.querySelector("#rowBankSearchInput");
  const listEl = menu.querySelector("#rowBankOptionsList");

  const jumpRowBankMatch = (rawQ) => {
    const q = String(rawQ || "").trim().toLowerCase();
    const rows = Array.from(listEl.querySelectorAll(".row-bank-option"));
    rows.forEach(el => el.classList.remove("is-jump-match"));
    if (!q || rows.length === 0) return null;
    const aliased = BANK_NAME_ALIASES[q] || "";
    let match = aliased ? rows.find(r => (r.dataset.bank || "").toLowerCase() === aliased) : null;
    if (!match) match = rows.find(r => (r.dataset.bank || "").toLowerCase().startsWith(q));
    if (!match) match = rows.find(r => (r.dataset.bank || "").toLowerCase().includes(q));
    if (match) {
      match.classList.add("is-jump-match");
      listEl.scrollTop = Math.max(0, match.offsetTop - 8);
    }
    return match || null;
  };

  menu._jumpRowBankMatch = jumpRowBankMatch;

  searchInp.addEventListener("input", () => {
    const q = searchInp.value;
    const match = jumpRowBankMatch(q);
    // Auto-select immediately when user types an exact bank name or known bank alias
    const qClean = String(q || "").trim().toLowerCase();
    if (match && qClean.length >= 2) {
      const mName = (match.dataset.bank || "").toLowerCase();
      if (mName === qClean || (BANK_NAME_ALIASES[qClean] && BANK_NAME_ALIASES[qClean] === mName && qClean.length >= 3)) {
        // Highlighted cleanly; Enter/Tab or click confirms
      }
    }
  });

  searchInp.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeRowBankMenu(true);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const rows = Array.from(listEl.querySelectorAll(".row-bank-option"));
      if (rows.length === 0) return;
      const curIdx = rows.findIndex(r => r.classList.contains("is-jump-match"));
      const nextIdx = e.key === "ArrowDown"
        ? (curIdx + 1) % rows.length
        : (curIdx <= 0 ? rows.length - 1 : curIdx - 1);
      rows.forEach(r => r.classList.remove("is-jump-match"));
      rows[nextIdx].classList.add("is-jump-match");
      listEl.scrollTop = Math.max(0, rows[nextIdx].offsetTop - 8);
    } else if (e.key === "Enter" || e.key === "Tab") {
      if (e.key === "Tab" && e.shiftKey) {
        e.preventDefault();
        closeRowBankMenu(true);
        return;
      }
      e.preventDefault();
      const highlighted = listEl.querySelector(".row-bank-option.is-jump-match")
        || jumpRowBankMatch(searchInp.value);
      if (highlighted && activeRowBankIdx >= 0) {
        selectRowBankFromCombobox(activeRowBankIdx, highlighted.dataset.bank, e.key === "Tab");
      } else if (e.key === "Tab" && activeRowBankIdx >= 0) {
        const idxNow = activeRowBankIdx;
        const trigNow = activeRowBankTrigger;
        const itemNow = state.portfolio[idxNow];
        const existingBank = itemNow ? String(itemNow.companyName || "").trim() : "";
        if (existingBank) {
          const trNow = trigNow ? trigNow.closest("tr") : null;
          closeRowBankMenu(false);
          const amtEl = trNow ? trNow.querySelector('input[data-field="amount"]') : null;
          if (amtEl) amtEl.focus();
        } else {
          closeRowBankMenu(true);
          const msg = validateManualFieldValue(idxNow, "companyName", "", itemNow);
          if (msg && trigNow) {
            showManualTabError(msg, trigNow);
          }
        }
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (rowBankOpeningTick) return;
    if (menu.style.display === "none") return;
    if (!e.target || !e.target.isConnected) return;
    if (menu.contains(e.target)) return;
    if (activeRowBankTrigger && activeRowBankTrigger.contains(e.target)) return;
    closeRowBankMenu(false);
  });

  const repositionOpenMenu = () => {
    if (menu.style.display !== "none" && activeRowBankTrigger && activeRowBankTrigger.isConnected) {
      positionRowBankMenu(menu, activeRowBankTrigger);
    }
  };
  window.addEventListener("resize", repositionOpenMenu);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", repositionOpenMenu);
  }

  return menu;
}

function positionRowBankMenu(menu, triggerEl) {
  if (!menu || !triggerEl) return;
  const listEl = menu.querySelector("#rowBankOptionsList");
  const rect = triggerEl.getBoundingClientRect();
  const vp = window.visualViewport;
  const vpHeight = vp ? vp.height : window.innerHeight;
  const vpWidth = vp ? vp.width : window.innerWidth;
  const vpOffsetTop = vp ? vp.offsetTop : 0;
  const vpOffsetLeft = vp ? vp.offsetLeft : 0;

  const menuWidth = Math.min(vpWidth - 16, Math.max(rect.width, 280));
  const leftPos = Math.max(
    vpOffsetLeft + 8,
    Math.min(vpOffsetLeft + vpWidth - menuWidth - 8, rect.left)
  );

  const availBelow = Math.max(0, (vpOffsetTop + vpHeight) - rect.bottom - 12);
  const availAbove = Math.max(0, rect.top - vpOffsetTop - 12);
  const openBelow = availBelow >= 190 || availBelow >= availAbove;
  const availVertical = openBelow ? availBelow : availAbove;
  const searchHeaderH = 56;
  const maxListH = Math.min(270, Math.max(130, availVertical - searchHeaderH));
  if (listEl) listEl.style.maxHeight = `${maxListH}px`;

  menu.style.width = `${menuWidth}px`;
  menu.style.left = `${leftPos}px`;
  menu.style.display = "block";

  const actualMenuH = menu.offsetHeight || Math.min(326, maxListH + searchHeaderH);
  let topPos = openBelow
    ? rect.bottom + 4
    : rect.top - actualMenuH - 4;
  topPos = Math.max(
    vpOffsetTop + 8,
    Math.min(vpOffsetTop + vpHeight - actualMenuH - 8, topPos)
  );
  menu.style.top = `${topPos}px`;
}

function selectRowBankFromCombobox(idx, bankName, moveNextOnTab = false) {
  const cleanName = String(bankName || "").trim();
  if (state.portfolio[idx]) {
    state.portfolio[idx].companyName = cleanName;
  }
  const tr = document.querySelector(`#manualTableBody tr[data-row-idx="${idx}"]`);
  if (tr) {
    const trig = tr.querySelector(".row-bank-trigger");
    if (trig) {
      trig.dataset.value = cleanName;
      trig.classList.toggle("is-placeholder", !cleanName);
      const txt = trig.querySelector(".row-bank-trigger-text");
      if (txt) txt.textContent = cleanName || "-- Select Bank --";
      clearManualTabError(trig);
    }
  }
  closeRowBankMenu(false);
  syncManualRowFieldBorders(idx);
  updatePortfolioStats();
  validateAllRequired();
  if (tr) {
    const amtEl = tr.querySelector('input[data-field="amount"]');
    if (amtEl) amtEl.focus();
  }
}

function closeRowBankMenu(restoreFocus = false) {
  const menu = document.getElementById("rowBankFloatingMenu");
  if (menu) menu.style.display = "none";
  const trigToRestore = activeRowBankTrigger;
  if (trigToRestore) {
    const box = trigToRestore.closest(".row-bank-combobox");
    if (box) box.classList.remove("is-open");
    trigToRestore.setAttribute("aria-expanded", "false");
  }
  activeRowBankIdx = -1;
  activeRowBankTrigger = null;
  if (restoreFocus && trigToRestore) {
    suppressRowBankFocusUntil = Date.now() + 300;
    trigToRestore.focus();
  }
}

window.handleRowBankFocus = function(idx, triggerEl) {
  if (!triggerEl || Date.now() < suppressRowBankFocusUntil) return;
  const menu = document.getElementById("rowBankFloatingMenu");
  if (menu && menu.style.display !== "none" && activeRowBankIdx === idx) return;
  rowBankFocusOpenedAt = Date.now();
  rowBankFocusOpenedTrigger = triggerEl;
  openRowBankMenu(idx, triggerEl, "", false);
};

window.openRowBankMenu = function(idx, triggerEl, initialQuery = "", fromClick = false) {
  const menu = getOrCreateRowBankMenu();
  const isSameOpen = menu.style.display !== "none" && activeRowBankIdx === idx && !initialQuery;
  if (isSameOpen) {
    if (fromClick && rowBankFocusOpenedTrigger === triggerEl && (Date.now() - rowBankFocusOpenedAt) < 350) {
      const searchInp = menu.querySelector("#rowBankSearchInput");
      const isTouchMobile = window.innerWidth <= 767 && !initialQuery;
      if (!isTouchMobile && searchInp) searchInp.focus();
      return;
    }
    closeRowBankMenu(true);
    return;
  }
  closeRowBankMenu(false);
  rowBankOpeningTick = true;
  setTimeout(() => { rowBankOpeningTick = false; }, 0);

  activeRowBankIdx = idx;
  activeRowBankTrigger = triggerEl;
  const box = triggerEl.closest(".row-bank-combobox");
  if (box) box.classList.add("is-open");
  triggerEl.setAttribute("aria-expanded", "true");

  const listEl = menu.querySelector("#rowBankOptionsList");
  const searchInp = menu.querySelector("#rowBankSearchInput");
  const currentSelected = (state.portfolio[idx] && state.portfolio[idx].companyName) ? state.portfolio[idx].companyName : "";

  const groups = getCategorizedAllRbiBanks();
  const frag = document.createDocumentFragment();
  groups.forEach(group => {
    const hdr = document.createElement("div");
    hdr.className = "selected-banks-divider";
    hdr.textContent = `${group.heading} (${group.banks.length})`;
    frag.appendChild(hdr);
    group.banks.forEach(bankName => {
      const opt = document.createElement("div");
      opt.className = `row-bank-option${bankName === currentSelected ? " is-selected" : ""}`;
      opt.dataset.bank = bankName;
      opt.setAttribute("role", "option");
      opt.setAttribute("aria-selected", bankName === currentSelected ? "true" : "false");
      opt.textContent = bankName;
      opt.addEventListener("click", () => selectRowBankFromCombobox(idx, bankName, false));
      frag.appendChild(opt);
    });
  });

  listEl.innerHTML = "";
  listEl.appendChild(frag);

  positionRowBankMenu(menu, triggerEl);

  searchInp.value = initialQuery;
  const isTouchMobile = window.innerWidth <= 767 && !initialQuery;
  if (!isTouchMobile) {
    searchInp.focus();
  }
  if (initialQuery && menu._jumpRowBankMatch) {
    menu._jumpRowBankMatch(initialQuery);
  }
};

window.handleRowBankTriggerKeydown = function(ev, idx, triggerEl) {
  if (!ev) return;
  if (ev.key === "Tab" && !ev.shiftKey) {
    const val = state.portfolio[idx] ? state.portfolio[idx].companyName : "";
    const msg = validateManualFieldValue(idx, "companyName", val, state.portfolio[idx]);
    if (msg) {
      ev.preventDefault();
      showManualTabError(msg, triggerEl);
      return;
    }
    clearManualTabError(triggerEl);
    return;
  }
  if (ev.key === "ArrowDown" || ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    openRowBankMenu(idx, triggerEl, "");
    return;
  }
  if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key && ev.key.length === 1 && /[a-z0-9]/i.test(ev.key)) {
    ev.preventDefault();
    openRowBankMenu(idx, triggerEl, ev.key);
  }
};

// ============================================================================
// APP INITIALIZATION & EVENT LISTENERS
// ============================================================================

function initApp() {
  const dobEl = document.getElementById("customerDob");
  if (dobEl) dobEl.setAttribute("max", getTodayLocalIso());
  state.bankSplitLimit = "auto";
  initEventListeners();
  applyLanguage(state.language);
  updateDobMetrics();
  updateCategoryView();
  syncAccountHolderUi();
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
  if (statusEl) statusEl.textContent = t("privacyLine");
  if (resultsSection) resultsSection.style.display = "none";

  refreshLatestBankDataCatalog({ force: true });
  initAuthSystem();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      refreshLatestBankDataCatalog();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function initEventListeners() {
  // Automatically open any <select> dropdown when keyboard/programmatic focus lands on it
  let pointerDownSelect = null;
  let suppressNextSelectOpen = null;
  document.addEventListener("pointerdown", (e) => {
    const sel = e.target && e.target.closest ? e.target.closest("select") : null;
    if (sel) {
      pointerDownSelect = sel;
      setTimeout(() => { if (pointerDownSelect === sel) pointerDownSelect = null; }, 350);
    }
  }, true);
  document.addEventListener("change", (e) => {
    const sel = e.target && e.target.closest ? e.target.closest("select") : null;
    if (sel) {
      suppressNextSelectOpen = sel;
      setTimeout(() => { if (suppressNextSelectOpen === sel) suppressNextSelectOpen = null; }, 350);
    }
  }, true);
  document.addEventListener("focusin", (e) => {
    const sel = e.target && e.target.tagName === "SELECT" ? e.target : null;
    if (!sel || sel.disabled || sel.multiple) return;
    if (pointerDownSelect === sel || suppressNextSelectOpen === sel) return;
    if (typeof sel.showPicker === "function") {
      try { sel.showPicker(); } catch (_) {}
    }
  });

  const fdCategorySelect = document.getElementById("fdCategorySelect");
  const customerDob = document.getElementById("customerDob");
  const strategySliderInputs = Array.from(document.querySelectorAll(".strategy-slider-input"));
  const strategyLabelBtns = Array.from(document.querySelectorAll(".strategy-slider-label"));

  const promptToggleHeader = document.getElementById("promptToggleHeader");
  const btnCopyPrompt = document.getElementById("btnCopyPrompt");
  const btnDownloadPrompt = document.getElementById("btnDownloadPrompt");

  const radioOptionUpload = document.getElementById("radioOptionUpload");
  const radioOptionManual = document.getElementById("radioOptionManual");
  const radioOptionFresh = document.getElementById("radioOptionFresh");
  const labelOptionUpload = document.getElementById("labelOptionUpload");
  const btnFreshDownloadTemplate = document.getElementById("btnFreshDownloadTemplate");
  const btnFreshUploadTemplate = document.getElementById("btnFreshUploadTemplate");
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

  const btnBottomSaveReport = document.getElementById("btnBottomSaveReport");
  const btnBottomShareReport = document.getElementById("btnBottomShareReport");
  const btnBottomPrintReport = document.getElementById("btnBottomPrintReport");
  const btnModalClose = document.getElementById("btnModalClose");
  const btnModalDownload = document.getElementById("btnModalDownload");
  const btnModalPrint = document.getElementById("btnModalPrint");

  const setReportDetailMode = (mode) => {
    state.reportDetailMode = mode === "simple" ? "simple" : "detailed";
    const isDetailed = state.reportDetailMode === "detailed";
    document.querySelectorAll(".js-report-detailed-chk").forEach(chk => {
      chk.checked = isDetailed;
    });
    document.querySelectorAll(".js-report-simple-btn").forEach(btn => {
      btn.classList.toggle("active", !isDetailed);
      btn.setAttribute("aria-pressed", String(!isDetailed));
    });
    document.querySelectorAll(".js-report-detailed-btn").forEach(btn => {
      btn.classList.toggle("active", isDetailed);
      btn.setAttribute("aria-pressed", String(isDetailed));
    });
    if (state.analysisResults) {
      renderChecklistReport();
    }
  };
  document.querySelectorAll(".js-report-detailed-chk").forEach(chk => {
    chk.addEventListener("change", (e) => {
      setReportDetailMode(e.target.checked ? "detailed" : "simple");
    });
  });
  document.querySelectorAll(".js-report-simple-btn").forEach(btn => {
    btn.addEventListener("click", () => setReportDetailMode("simple"));
  });
  document.querySelectorAll(".js-report-detailed-btn").forEach(btn => {
    btn.addEventListener("click", () => setReportDetailMode("detailed"));
  });

  // Language Selectors (Opening Screen & Hero)
  const languageSelectModal = document.getElementById("languageSelectModal");
  const languageSelectHero = document.getElementById("languageSelectHero");
  if (languageSelectModal) {
    languageSelectModal.addEventListener("change", (e) => applyLanguage(e.target.value));
  }
  if (languageSelectHero) {
    languageSelectHero.addEventListener("change", (e) => applyLanguage(e.target.value));
  }

  // Startup Welcome & Disclaimer Modal
  const disclaimerModal = document.getElementById("disclaimerModal");
  const disclaimerScrollArea = document.getElementById("disclaimerScrollArea");
  const disclaimerStickyBottom = document.getElementById("disclaimerStickyBottom");
  const btnAcceptDisclaimer = document.getElementById("btnAcceptDisclaimer");
  const chkAcknowledgeDisclaimer = document.getElementById("chkAcknowledgeDisclaimer");
  const btnOpenDisclaimer = document.getElementById("btnOpenDisclaimer");

  let disclaimerScrollInactivityTimer = null;
  const syncDisclaimerMobilePadding = () => {
    if (!disclaimerScrollArea || !disclaimerStickyBottom) return;
    if (window.innerWidth <= 767) {
      const dockH = disclaimerStickyBottom.offsetHeight || 176;
      disclaimerScrollArea.style.paddingBottom = `${dockH + 12}px`;
    } else {
      disclaimerScrollArea.style.paddingBottom = "";
      disclaimerStickyBottom.classList.remove("is-scroll-hidden");
    }
  };

  if (disclaimerScrollArea && disclaimerStickyBottom) {
    let lastDisclaimerScrollTop = disclaimerScrollArea.scrollTop || 0;
    const hideStickyOnScroll = () => {
      if (window.innerWidth > 767) return;
      if (disclaimerModal && disclaimerModal.style.display === "none") return;
      const curTop = disclaimerScrollArea.scrollTop || 0;
      if (Math.abs(curTop - lastDisclaimerScrollTop) < 2) return;
      lastDisclaimerScrollTop = curTop;

      disclaimerStickyBottom.classList.add("is-scroll-hidden");
      if (disclaimerScrollInactivityTimer) {
        clearTimeout(disclaimerScrollInactivityTimer);
      }
      disclaimerScrollInactivityTimer = setTimeout(() => {
        disclaimerStickyBottom.classList.remove("is-scroll-hidden");
        disclaimerScrollInactivityTimer = null;
      }, 2500);
    };

    disclaimerScrollArea.addEventListener("scroll", hideStickyOnScroll, { passive: true });
    window.addEventListener("resize", syncDisclaimerMobilePadding);
    const modalLangSelect = document.getElementById("languageSelectModal");
    if (modalLangSelect) {
      modalLangSelect.addEventListener("change", () => {
        requestAnimationFrame(syncDisclaimerMobilePadding);
      });
    }
    requestAnimationFrame(syncDisclaimerMobilePadding);
  }

  if (chkAcknowledgeDisclaimer && btnAcceptDisclaimer) {
    const syncDisclaimerAcceptState = () => {
      const isChecked = Boolean(chkAcknowledgeDisclaimer.checked);
      if (isChecked) {
        btnAcceptDisclaimer.disabled = false;
        btnAcceptDisclaimer.removeAttribute("disabled");
        btnAcceptDisclaimer.style.opacity = "1";
        btnAcceptDisclaimer.style.cursor = "pointer";
        btnAcceptDisclaimer.textContent = t("btnStartOptimizing");
      } else {
        btnAcceptDisclaimer.disabled = true;
        btnAcceptDisclaimer.setAttribute("disabled", "disabled");
        btnAcceptDisclaimer.style.opacity = "0.5";
        btnAcceptDisclaimer.style.cursor = "not-allowed";
        btnAcceptDisclaimer.textContent = t("btnCheckToStart");
      }
    };

    chkAcknowledgeDisclaimer.addEventListener("change", syncDisclaimerAcceptState);
    chkAcknowledgeDisclaimer.addEventListener("input", syncDisclaimerAcceptState);
    const ackBox = chkAcknowledgeDisclaimer.closest(".disclaimer-acknowledgement");
    if (ackBox) {
      ackBox.addEventListener("click", (e) => {
        if (!e.target.closest("label") && e.target !== chkAcknowledgeDisclaimer) {
          chkAcknowledgeDisclaimer.checked = !chkAcknowledgeDisclaimer.checked;
        }
        setTimeout(syncDisclaimerAcceptState, 0);
      });
    }
    window.addEventListener("pageshow", syncDisclaimerAcceptState);
    syncDisclaimerAcceptState();

    let mobileInitialProfileScrollDone = false;
    const scheduleMobileInitialProfileScroll = () => {
      if (mobileInitialProfileScrollDone) return;
      const isMobile = (typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches) || window.innerWidth <= 767;
      if (!isMobile) return;
      mobileInitialProfileScrollDone = true;
      const cancelEvents = ["wheel", "touchstart", "touchmove", "keydown"];
      let cancelledByUser = false;
      let timerId = null;
      let animId = null;
      let expectedScrollTop = window.scrollY;
      const cleanup = () => {
        cancelEvents.forEach(ev => window.removeEventListener(ev, onUserInteract, true));
        window.removeEventListener("scroll", onManualScroll, true);
      };
      const onUserInteract = () => {
        cancelledByUser = true;
        if (timerId) clearTimeout(timerId);
        if (animId) cancelAnimationFrame(animId);
        cleanup();
      };
      const onManualScroll = () => {
        if (Math.abs(window.scrollY - expectedScrollTop) > 12) {
          onUserInteract();
        }
      };
      cancelEvents.forEach(ev => window.addEventListener(ev, onUserInteract, { capture: true, passive: true }));
      window.addEventListener("scroll", onManualScroll, { capture: true, passive: true });
      window.scrollTo({ top: 0, behavior: "auto" });
      expectedScrollTop = window.scrollY;
      timerId = setTimeout(() => {
        if (cancelledByUser) {
          cleanup();
          return;
        }
        const step1 = document.getElementById("step1Section");
        if (!step1) {
          cleanup();
          return;
        }
        const startY = window.scrollY;
        const targetY = Math.max(0, Math.round(step1.getBoundingClientRect().top + startY - 8));
        const distance = targetY - startY;
        if (Math.abs(distance) < 4) {
          cleanup();
          return;
        }
        const durationMs = 420;
        const startTs = performance.now();
        const stepScroll = (now) => {
          if (cancelledByUser) {
            cleanup();
            return;
          }
          const t = Math.min(1, (now - startTs) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          const nextY = Math.round(startY + distance * eased);
          expectedScrollTop = nextY;
          window.scrollTo({ top: nextY, behavior: "auto" });
          if (t < 1) {
            animId = requestAnimationFrame(stepScroll);
          } else {
            animId = null;
            cleanup();
          }
        };
        animId = requestAnimationFrame(stepScroll);
      }, 4000);
    };

    btnAcceptDisclaimer.addEventListener("click", () => {
      if (!chkAcknowledgeDisclaimer.checked) {
        alert("Please check the acknowledgement box before starting.");
        return;
      }
      if (disclaimerModal) disclaimerModal.style.display = "none";
      scheduleMobileInitialProfileScroll();
    });
  }

  if (btnOpenDisclaimer) {
    btnOpenDisclaimer.addEventListener("click", (e) => {
      e.preventDefault();
      if (disclaimerStickyBottom) disclaimerStickyBottom.classList.remove("is-scroll-hidden");
      if (disclaimerModal) disclaimerModal.style.display = "flex";
      requestAnimationFrame(syncDisclaimerMobilePadding);
    });
  }

  // Wipe / Reset Session
  const btnWipeSession = document.getElementById("btnWipeSession");
  if (btnWipeSession) {
    btnWipeSession.addEventListener("click", () => {
      if (confirm("Reset and clear all current portfolio entries and results?")) {
        state.fdType = "";
        state.dob = "";
        state.customerName = "";
        state.jointHolderNames = ["", "", "", "", ""];
        state.bankSplitLimit = "auto";
        state.bankSelectionMode = "unlimited";
        state.bankFilterMode = "include";
        state.selectedTargetBanks = [];
        state.riskMode = "safe";
        state.reportDetailMode = "detailed";
        state.inputMode = "";
        state.portfolio = [];
        state.uploadRowErrors = [];
        state.analysisResults = null;
        renderUploadRowErrorBanner([]);
        clearManualTabError();
        state.livePrematureRatesCache = {};
        state.livePrematureSyncState = { status: "idle", message: "" };

        if (fdCategorySelect) fdCategorySelect.value = "";
        if (customerDob) customerDob.value = "";
        if (typeof syncStrategySliderUi === "function") syncStrategySliderUi("safe");
        syncBankSelectionUi();
        document.querySelectorAll(".js-report-detailed-chk").forEach(c => { c.checked = true; });
        document.querySelectorAll(".js-report-simple-btn").forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        document.querySelectorAll(".js-report-detailed-btn").forEach(b => {
          b.classList.add("active");
          b.setAttribute("aria-pressed", "true");
        });
        if (radioOptionUpload) radioOptionUpload.checked = false;
        if (radioOptionManual) radioOptionManual.checked = false;
        if (radioOptionFresh) radioOptionFresh.checked = false;
        document.getElementById("labelOptionUpload")?.classList.remove("active");
        document.getElementById("labelOptionManual")?.classList.remove("active");
        document.getElementById("labelOptionFresh")?.classList.remove("active");
        const upTab = document.getElementById("uploadTabContent");
        const manTab = document.getElementById("manualTabContent");
        if (upTab) upTab.style.display = "none";
        if (manTab) manTab.style.display = "none";

        deleteAttachedFile();
        updateCategoryView();
        updateStrategyHints();
        updateDynamicPrompt();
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

  // Three-Strategy Dynamic Slider (Safe | Balanced | High-Risk, High-Return)
  const normalizeRiskKey = (mode) => {
    if (typeof window.DynamicAllocationEngine !== "undefined" && window.DynamicAllocationEngine.normalizeStrategyKey) {
      return window.DynamicAllocationEngine.normalizeStrategyKey(mode);
    }
    const m = String(mode || "").toLowerCase();
    if (m === "high_risk") return "high_risk";
    if (m === "balanced" || m === "partial_risk") return "balanced";
    return "safe";
  };

  window.syncStrategySliderUi = (mode) => {
    const key = normalizeRiskKey(mode);
    state.riskMode = key;
    const idx = key === "high_risk" ? 2 : (key === "balanced" ? 1 : 0);
    strategySliderInputs.forEach(inp => { inp.value = String(idx); });
    strategyLabelBtns.forEach(btn => {
      const isAct = btn.getAttribute("data-strategy") === key;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
    const card = document.getElementById("strategyActiveCard");
    const titleEl = document.getElementById("strategyActiveTitle");
    const descEl = document.getElementById("strategyActiveDesc");
    const pillsEl = document.getElementById("strategyWeightPills");
    const cfg = (typeof window.DynamicAllocationEngine !== "undefined" && window.DynamicAllocationEngine.STRATEGY_CONFIGS)
      ? window.DynamicAllocationEngine.STRATEGY_CONFIGS[key]
      : null;
    if (card) {
      card.classList.remove("is-safe", "is-balanced", "is-high_risk");
      card.classList.add(`is-${key}`);
    }
    if (cfg && titleEl) titleEl.textContent = `${cfg.shortLabel} — ${cfg.label.split("—")[1]?.trim() || ""}`;
    if (cfg && descEl) descEl.textContent = cfg.riskNotice;
    if (cfg && pillsEl) {
      const w = cfg.weights;
      pillsEl.innerHTML = [
        `Strength ${Math.round(w.financialStrength * 100)}%`,
        `Ratings ${Math.round(w.creditRating * 100)}%`,
        `DICGC ${Math.round(w.dicgcProtection * 100)}%`,
        `FD Rate ${Math.round(w.fdRate * 100)}%`,
        `Penalty ${Math.round(w.penalty * 100)}%`
      ].map(t => `<span class="strategy-weight-pill">${escapeHtml(t)}</span>`).join("");
    }
  };

  const handleRiskModeChange = (mode) => {
    window.syncStrategySliderUi(mode);
    updateStrategyHints();
    updateDynamicPrompt();
    validateAllRequired();
  };

  window.switchStrategyFromReport = (mode) => {
    handleRiskModeChange(mode);
  };

  strategySliderInputs.forEach(inp => {
    inp.addEventListener("input", () => {
      const val = parseInt(inp.value, 10);
      const key = val === 2 ? "high_risk" : (val === 1 ? "balanced" : "safe");
      handleRiskModeChange(key);
    });
  });
  strategyLabelBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-strategy") || "safe";
      handleRiskModeChange(key);
    });
  });
  window.syncStrategySliderUi(state.riskMode);

  bindBankSelectionEvents();
  bindBankRatesModalEvents();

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
      const catSlug = (state.fdType || "general").toUpperCase().replace(/\s+/g, "_");
      a.download = `REUSABLE_${catSlug}_RULES.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Ingestion Method Toggle (Upload Excel vs Direct Entry)
  const resetPortfolioInputs = () => {
    const fInput = document.getElementById("fileInput");
    const aCard = document.getElementById("attachedFileCard");
    const dZone = document.getElementById("dropZone");
    const sText = document.getElementById("fileStatusText");
    const resSec = document.getElementById("resultsSection");
    if (fInput) fInput.value = "";
    state.portfolio = [];
    state.uploadRowErrors = [];
    state.analysisResults = null;
    renderUploadRowErrorBanner([]);
    clearManualTabError();
    if (aCard) aCard.style.display = "none";
    if (dZone) dZone.style.display = "flex";
    if (sText) sText.textContent = t("privacyLine");
    if (resSec) resSec.style.display = "none";
  };

  const setIngestionMode = (mode) => {
    if (getStep1ValidationErrors().length > 0) {
      if (radioOptionUpload) radioOptionUpload.checked = false;
      if (radioOptionManual) radioOptionManual.checked = false;
      if (radioOptionFresh) radioOptionFresh.checked = false;
      validateAllRequired();
      return;
    }
    const prevMode = state.inputMode;
    const enteringManualFirstTime = mode === "manual" && prevMode !== "manual";
    const enteringFreshFirstTime = mode === "fresh" && prevMode !== "fresh";
    state.inputMode = mode;
    const up = document.getElementById("uploadTabContent");
    const man = document.getElementById("manualTabContent");
    const lblUp = document.getElementById("labelOptionUpload");
    const lblMan = document.getElementById("labelOptionManual");
    const lblFresh = document.getElementById("labelOptionFresh");
    const noteEl = document.getElementById("manualToolbarNote");
    const freshDlBtn = document.getElementById("btnFreshDownloadTemplate");
    const freshUpBtn = document.getElementById("btnFreshUploadTemplate");

    if (lblUp) lblUp.classList.toggle("active", mode === "upload");
    if (lblMan) lblMan.classList.toggle("active", mode === "manual");
    if (lblFresh) lblFresh.classList.toggle("active", mode === "fresh");

    if (mode === "upload") {
      if (radioOptionUpload) radioOptionUpload.checked = true;
      if (prevMode === "fresh") {
        resetPortfolioInputs();
      }
      if (up) up.style.display = "block";
      if (man) man.style.display = "none";
    } else if (mode === "manual") {
      if (enteringManualFirstTime) {
        resetPortfolioInputs();
      }
      if (radioOptionManual) radioOptionManual.checked = true;
      if (up) up.style.display = "none";
      if (man) man.style.display = "block";
      if (noteEl) noteEl.textContent = t("manualPrivacyHint");
      if (freshDlBtn) freshDlBtn.style.display = "none";
      if (freshUpBtn) freshUpBtn.style.display = "none";
      renderManualTable();
      updatePortfolioStats();
    } else if (mode === "fresh") {
      if (enteringFreshFirstTime) {
        resetPortfolioInputs();
      }
      if (radioOptionFresh) radioOptionFresh.checked = true;
      if (up) up.style.display = "none";
      if (man) man.style.display = "block";
      if (noteEl) noteEl.textContent = "✨ Fresh Fixed Deposit — enter your new investment amount, holder name(s), payout frequency, and optional Max Tenure.";
      if (freshDlBtn) freshDlBtn.style.display = "inline-flex";
      if (freshUpBtn) freshUpBtn.style.display = "inline-flex";
      renderManualTable();
      updatePortfolioStats();
    }
    validateAllRequired();
  };

  // Upload Choice Prompt Modal helpers
  const openUploadChoiceModal = () => {
    if (getStep1ValidationErrors().length > 0) return;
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
  if (radioOptionFresh) {
    radioOptionFresh.addEventListener("change", () => {
      if (radioOptionFresh.checked) setIngestionMode("fresh");
    });
  }
  if (btnFreshDownloadTemplate) {
    btnFreshDownloadTemplate.addEventListener("click", () => {
      downloadExcelTemplate("fresh");
    });
  }
  if (btnFreshUploadTemplate) {
    btnFreshUploadTemplate.addEventListener("click", () => {
      openExistingFileWithPicker();
    });
  }

  const openExistingFileWithPicker = async () => {
    if (typeof window.showOpenFilePicker === "function") {
      try {
        const [handle] = await window.showOpenFilePicker({
          multiple: false,
          types: [{
            description: "Excel / CSV Files",
            accept: {
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
              "application/vnd.ms-excel": [".xls"],
              "text/csv": [".csv"]
            }
          }]
        });
        if (handle) {
          const file = await handle.getFile();
          handleFileUpload(file, handle);
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    if (fileInput) { fileInput.value = ""; fileInput.click(); }
  };

  // Choice 1: Upload Existing File -> opens file picker (with writable handle when supported)
  if (btnChoiceUploadExisting) {
    btnChoiceUploadExisting.addEventListener("click", () => {
      closeUploadChoiceModal();
      openExistingFileWithPicker();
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
      openExistingFileWithPicker();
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
    dropZone.addEventListener("drop", async (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const items = e.dataTransfer.items;
      if (items && items.length > 0 && typeof items[0].getAsFileSystemHandle === "function") {
        try {
          const handle = await items[0].getAsFileSystemHandle();
          if (handle && handle.kind === "file") {
            const droppedFile = await handle.getFile();
            handleFileUpload(droppedFile, handle);
            return;
          }
        } catch (_) {}
      }
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileUpload(e.dataTransfer.files[0], null);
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
      for (let i = 0; i < state.portfolio.length; i++) {
        const rowErr = getFirstManualRowError(i);
        if (rowErr) {
          const targetEl = document.querySelector(`#manualTableBody tr[data-row-idx="${i}"] [data-field="${rowErr.fieldKey}"]`);
          showManualTabError(rowErr.message, targetEl);
          if (targetEl && typeof targetEl.scrollIntoView === "function") {
            targetEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          return;
        }
      }
      clearManualTabError();
      const newIdx = state.portfolio.length;
      const isFresh = state.inputMode === "fresh";
      state.portfolio.push({
        rowNumber: newIdx + 1,
        isFreshDeposit: isFresh,
        companyName: "",
        type: "DEPOSIT",
        amount: "",
        interestRate: isFresh ? 0 : "",
        startDate: "",
        maturityDate: "",
        maturityStatus: isFresh ? "Fresh" : "On Going",
        holders: [],
        depositFirstName: "",
        existingInterestFrequency: "",
        payoutFrequency: "",
        maxTenureValue: "",
        maxTenureUnit: "years"
      });
      deferManualRowInlineError(newIdx, 3000);
      renderManualTable();
      updatePortfolioStats();
      validateAllRequired();
      const firstField = document.querySelector(`#manualTableBody tr[data-row-idx="${newIdx}"] .manual-cell-input`);
      if (firstField) firstField.focus();
    });
  }

  if (btnClearRows) {
    btnClearRows.addEventListener("click", () => {
      if (state.portfolio.length === 0) return;
      if (confirm("Are you sure you want to clear all rows?")) {
        state.portfolio = [];
        state.uploadRowErrors = [];
        state.analysisResults = null;
        clearManualTabError();
        renderManualTable();
        updatePortfolioStats();
        validateAllRequired();
        const resultsSection = document.getElementById("resultsSection");
        if (resultsSection) resultsSection.style.display = "none";
      }
    });
  }

  // Scroll to Report Button (fetch live exact-day premature break rates with visible progress bar before showing report)
  if (btnExecuteOptimization) {
    btnExecuteOptimization.addEventListener("click", async () => {
      if (!validateAllRequired(true)) {
        alert("Please complete all required fields before viewing the checklist.");
        return;
      }
      const queries = buildPortfolioPrematureQueries();
      const hasUncached = queries.some(q => !state.livePrematureRatesCache[q.key]);
      const resEl = document.getElementById("resultsSection");
      if (hasUncached && resEl) {
        resEl.style.display = "none";
      }
      try {
        await Promise.all([
          refreshLatestBankDataCatalog({ force: true }),
          refreshLivePrematureRatesForPortfolio({ showProgress: true })
        ]);
        runOptimization();
        if (resEl && state.analysisResults) {
          resEl.style.display = "block";
          resEl.scrollIntoView({ behavior: "smooth" });
        }
      } catch (err) {
        console.error("FD optimization report error:", err);
        alert("Unable to generate optimization report: " + (err && err.message ? err.message : err));
      }
    });
  }

  // PDF, Save, Share & Print Actions
  if (btnBottomSaveReport) btnBottomSaveReport.addEventListener("click", () => downloadChecklistPdf());
  if (btnBottomShareReport) btnBottomShareReport.addEventListener("click", () => shareReport());
  if (btnBottomPrintReport) btnBottomPrintReport.addEventListener("click", () => printReport());
  if (btnModalDownload) btnModalDownload.addEventListener("click", () => downloadChecklistPdf());
  if (btnModalClose) btnModalClose.addEventListener("click", () => closePdfModal());
  if (btnModalPrint) btnModalPrint.addEventListener("click", () => printReport());

  const shareConfirmModal = document.getElementById("shareConfirmModal");
  const btnShareConfirmOk = document.getElementById("btnShareConfirmOk");
  if (btnShareConfirmOk) btnShareConfirmOk.addEventListener("click", () => closeShareConfirmModal());
  if (shareConfirmModal) {
    shareConfirmModal.addEventListener("click", (e) => {
      if (e.target === shareConfirmModal) closeShareConfirmModal();
    });
  }
}

// ============================================================================
// HELPER UPDATES (STRATEGY HINTS, DOB, CATEGORY, PROMPT)
// ============================================================================

function getCategoryLabel(fdType = state.fdType) {
  if (fdType === "senior citizen FD") return t("catSenior");
  if (fdType === "local resident FD") return t("catResident");
  if (fdType === "NRO FD") return t("catNro");
  if (fdType === "NRI FD") return t("catNri");
  return fdType;
}

function getSplitLabel(splitVal) {
  if (splitVal === "auto") return t("splitAuto");
  const keyMap = { "1": "split1", "2": "split2", "3": "split3", "4": "split4", "5": "split5" };
  return keyMap[splitVal] ? t(keyMap[splitVal]) : `${splitVal} banks`;
}

function isValidHolderName(rawName) {
  const clean = String(rawName || "").trim();
  if (!clean) return false;
  return /^(?=(?:.*[A-Za-z]){2,})[A-Za-z ]+$/.test(clean);
}

function getHolderNameValidationError(holderIdx, rawName) {
  const raw = String(rawName || "");
  const clean = raw.trim();
  if (!clean) {
    if (raw.length > 0) {
      return `Holder ${holderIdx + 1} Name cannot contain only spaces. Enter at least 2 letters (letters and spaces only).`;
    }
    return holderIdx === 0
      ? "Holder 1 Name is required (at least 2 letters; letters and spaces only)."
      : "";
  }
  if (!/^[A-Za-z ]+$/.test(clean)) {
    return `Holder ${holderIdx + 1} Name can contain only letters and spaces (no numbers or special characters).`;
  }
  const letterCount = clean.replace(/ /g, "").length;
  if (letterCount < 2) {
    return `Holder ${holderIdx + 1} Name must contain at least 2 alphabetic characters.`;
  }
  return "";
}

function buildExcelHolderValidFormula(sheet1Ref) {
  // Pure Excel formula (no regex/INDIRECT/array funcs):
  // TRUE iff TRIM(ref) contains ONLY A-Z / a-z / space AND has >= 2 letters.
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ".split("");
  let stripped = `UPPER(TRIM(${sheet1Ref}))`;
  for (let i = 0; i < letters.length; i++) {
    stripped = `SUBSTITUTE(${stripped},"${letters[i]}","")`;
  }
  return `AND(LEN(SUBSTITUTE(TRIM(${sheet1Ref})," ",""))>=2,LEN(${stripped})=0)`;
}

function formatHolderNameSentenceCase(rawVal, trimEdges = false) {
  let str = String(rawVal || "");
  if (trimEdges) str = str.trim().replace(/\s+/g, " ");
  if (!str) return "";
  const firstLetterIdx = str.search(/[A-Za-z]/);
  if (firstLetterIdx === -1) return str;
  return (
    str.slice(0, firstLetterIdx) +
    str.charAt(firstLetterIdx).toUpperCase() +
    str.slice(firstLetterIdx + 1).toLowerCase()
  );
}

function evaluateSequentialHolders(rawNames, maxAllowed = 5) {
  const limit = Math.max(1, Math.min(5, parseInt(maxAllowed, 10) || 1));
  const rawSlice = (Array.isArray(rawNames) ? rawNames : []).slice(0, limit).map(v => String(v || ""));
  const actualNames = [];
  let firstBlankIdx = -1;
  let seqError = "";

  for (let i = 0; i < rawSlice.length; i++) {
    const raw = rawSlice[i];
    const val = raw.trim();
    if (!val) {
      if (raw.length > 0) {
        seqError = `Holder ${i + 1} Name cannot contain only spaces. Enter at least 2 letters (letters and spaces only).`;
        if (firstBlankIdx === -1) firstBlankIdx = i;
        break;
      }
      if (firstBlankIdx === -1) firstBlankIdx = i;
    } else {
      if (firstBlankIdx !== -1) {
        seqError = `Holder ${firstBlankIdx + 1} Name must be entered and valid before Holder ${i + 1} Name. You cannot skip a holder field.`;
        break;
      }
      const nameErr = getHolderNameValidationError(i, raw);
      if (nameErr) {
        seqError = nameErr;
        if (firstBlankIdx === -1) firstBlankIdx = i;
        break;
      }
      actualNames.push(formatHolderNameSentenceCase(val, true));
    }
  }
  return { actualNames, seqError, firstBlankIdx };
}

function resolveEffectiveHolders(item = null) {
  const maxAllowed = 5;
  let candidateList = [];

  if (item && Array.isArray(item.holders) && item.holders.some(h => String(h || "").trim() !== "")) {
    candidateList = item.holders;
  } else if (item && item.depositFirstName && String(item.depositFirstName).trim() !== "") {
    candidateList = String(item.depositFirstName).split(/[,&+/]/).map(s => s.trim());
  } else if (Array.isArray(state.jointHolderNames) && state.jointHolderNames.some(h => String(h || "").trim() !== "")) {
    candidateList = state.jointHolderNames;
  } else if (state.customerName && state.customerName.trim() !== "") {
    candidateList = [state.customerName.trim()];
  }

  const { actualNames, seqError } = evaluateSequentialHolders(candidateList, maxAllowed);
  const actualCount = Math.max(1, Math.min(maxAllowed, actualNames.length || 1));
  const isJoint = actualCount > 1;
  const genericHolders = [];
  const actualDisplayNames = [];
  for (let i = 0; i < actualCount; i++) {
    genericHolders.push(`Holder ${i + 1}`);
    actualDisplayNames.push(actualNames[i] || (isJoint ? `Joint Holder ${i + 1}` : "Primary Holder"));
  }
  return {
    actualNames,
    actualCount,
    isJoint,
    genericHolders,
    actualDisplayNames,
    hasExplicitNames: actualNames.length > 0,
    seqError
  };
}

function getPortfolioActualHoldersSummary(useProcessableOnly = false) {
  const maxAllowed = 5;
  let longest = [];
  const processable = getProcessablePortfolio();
  const sourceList = (useProcessableOnly || processable.length > 0) ? processable : (state.portfolio || []);
  for (const item of sourceList) {
    const rowRes = resolveEffectiveHolders(item);
    if (rowRes.hasExplicitNames && rowRes.actualNames.length > longest.length) {
      longest = rowRes.actualNames.slice(0, maxAllowed);
    }
  }
  return longest;
}

function syncAccountHolderUi() {
  // Dynamic holder-name detection replaced Account Mode UI
}

function updateStrategyHints() {
  const hintEl = document.getElementById("splitStrategyHint");
  if (!hintEl) return;
  const activeCount = Math.max(1, getPortfolioActualHoldersSummary().length || 1);
  const isJoint = activeCount > 1;
  const perBankLakhs = activeCount * 5;
  const baseHint = isJoint
    ? `Detected ${activeCount} holders: up to ₹${perBankLakhs}L DICGC-insured per bank (₹5L × ${activeCount}).`
    : t("hintAutoSingle");
  hintEl.textContent = state.riskMode === "high_risk"
    ? `${baseHint} High-Risk, High-Return active: prioritizes top FD rates within dynamic caps and minimum safety floors (uninsured exposure clearly disclosed).`
    : (state.riskMode === "balanced" || state.riskMode === "partial_risk"
      ? `${baseHint} Balanced active: mixes financial strength, DICGC protection, and competitive FD rates (weak/lower-rated banks kept at ₹${perBankLakhs}L insured cap).`
      : baseHint);
}

function updateDobMetrics() {
  const indicator = document.getElementById("ageIndicator");
  if (!state.dob) {
    if (indicator) indicator.style.display = "none";
    return;
  }
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);

  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  if (!indicator) return;
  indicator.style.display = "inline-flex";
  if (age >= 60) {
    indicator.textContent = fmt("ageEligible", { age });
  } else {
    indicator.textContent = fmt("ageResident", { age });
  }
}

function validateAgeCategory() {
  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (!state.dob || state.fdType !== "senior citizen FD") {
    indicator.classList.remove("age-alert-pill");
    updateDobMetrics();
    return;
  }
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);
  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  indicator.style.display = "inline-flex";
  if (age < 60) {
    indicator.classList.add("age-alert-pill");
    indicator.textContent = fmt("ageWarn", { age });
  } else {
    indicator.classList.remove("age-alert-pill");
    updateDobMetrics();
  }
}

function updateCategoryView() {
  const isSenior = state.fdType === "senior citizen FD";
  const dobGroup = document.getElementById("dobFormGroup");
  const dobInput = document.getElementById("customerDob");
  const dobReq = document.getElementById("dobReqAsterisk");
  const ageIndicator = document.getElementById("ageIndicator");

  if (dobGroup) {
    dobGroup.style.opacity = isSenior ? "1" : "0.6";
  }

  if (dobInput) {
    if (!isSenior) {
      state.dob = "";
      dobInput.type = "text";
      dobInput.value = "Not Required";
      dobInput.disabled = true;
      dobInput.setAttribute("aria-disabled", "true");
      dobInput.style.opacity = "0.75";
      dobInput.style.color = "#64748B";
      dobInput.style.fontWeight = "600";
      dobInput.style.backgroundColor = "#E2E8F0";
      dobInput.style.cursor = "not-allowed";
      dobInput.style.pointerEvents = "none";
    } else {
      if (dobInput.value === "Not Required") dobInput.value = "";
      dobInput.type = "date";
      dobInput.placeholder = "YYYY-MM-DD";
      dobInput.setAttribute("max", getYearsAgoLocalIso(60));
      dobInput.onclick = () => {
        try { if (dobInput.showPicker) dobInput.showPicker(); } catch (_) {}
      };
      dobInput.value = state.dob || "";
      dobInput.disabled = false;
      dobInput.setAttribute("aria-disabled", "false");
      dobInput.style.opacity = "1";
      dobInput.style.color = "";
      dobInput.style.fontWeight = "";
      dobInput.style.backgroundColor = "";
      dobInput.style.cursor = "default";
      dobInput.style.pointerEvents = "auto";
    }
    if (dobReq) dobReq.style.display = isSenior ? "inline" : "none";
    if (ageIndicator) {
      if (isSenior && state.dob) {
        ageIndicator.style.display = "inline-flex";
        updateDobMetrics();
      } else {
        ageIndicator.style.display = "none";
      }
    }
  }
}

function updateDynamicPrompt() {
  const promptBox = document.getElementById("dynamicPromptText");
  if (!promptBox) return;

  const activeCategory = state.fdType || "senior citizen FD";
  const activeBanks = getActiveTargetBanks(activeCategory);
  const ranked = activeBanks.slice(0, 5);
  const bankScopeLine = state.bankSelectionMode === "selected"
    ? (state.bankFilterMode === "exclude"
      ? `Selected Banks — Excluded Banks Mode (${getSelectedBankSet().size} excluded; ${activeBanks.length} remaining bank${activeBanks.length === 1 ? "" : "s"} included in FD splitting & concentration)`
      : `Selected Banks — Included Banks Mode (${activeBanks.length} bank${activeBanks.length === 1 ? "" : "s"} selected; unselected banks excluded from FD splitting & concentration)`)
    : "All Banks (All eligible RBI-scheduled banks included in FD splitting & concentration)";
  const detectedHolderCount = Math.max(1, getPortfolioActualHoldersSummary().length || 1);
  promptBox.textContent = `# RBI Optimization Rules (${state.fdType ? state.fdType.toUpperCase() : "SELECT CATEGORY"})
Account Holders: Automatically detected per FD from entered holder names (1 to 5 holders; currently up to ${detectedHolderCount} detected)
Bank Selection Mode: ${bankScopeLine}
Bank Ranking: Eligible banks prioritized strictly by highest FD interest rate (performance), with Financial Strength (CRISIL Rating, CAR %, GNPA %) as tie-breaker.

Top Eligible Banks Right Now:
${ranked.length > 0 ? ranked.map((b, i) => `${i + 1}. ${b.bank} (${(b.rate * 100).toFixed(2)}%)`).join("\n") : (state.bankFilterMode === "exclude" ? "All banks are excluded — uncheck at least 1 bank under Excluded Banks." : "No banks selected yet — select at least 1 bank under Included Banks.")}

Break & Move Rule: Only break existing active FDs when Net Pre-Tax Gain >= ₹1,500 after premature exit penalty.
${state.riskMode === "high_risk"
  ? "Strategy: High-Risk, High-Return (Return Optimisation) — Rate-weighted dynamic allocation across eligible banks with minimum safety floors and exposure limits; uninsured exposure disclosed separately."
  : (state.riskMode === "balanced" || state.riskMode === "partial_risk"
    ? "Strategy: Balanced (Safety & Returns) — Dynamic suitability mix across strength, ratings, DICGC protection, premature penalty, and FD interest rate; weak banks capped within ₹5,00,000 DICGC limit."
    : "Strategy: Safe (Capital Preservation) — Highest priority to financial strength, ratings, and strict ₹5,00,000 DICGC limit per ownership capacity per insured bank.")}`;
}

// ============================================================================
// EXCEL TEMPLATE GENERATION & UPLOAD PARSING
// ============================================================================

async function finalizeExcelTemplateXml(xlsxBuffer, bankCount, holderColsCount = 1, isFresh = false) {
  if (typeof JSZip === "undefined") return xlsxBuffer;
  const zip = await JSZip.loadAsync(xlsxBuffer);

  // Normalize sheetFormatPr dyDescent and pageSetup DPI across worksheets
  const sheet2File = zip.file("xl/worksheets/sheet2.xml");
  if (sheet2File) {
    let xml2 = await sheet2File.async("string");
    xml2 = xml2
      .replace(/x14ac:dyDescent="55"/g, 'x14ac:dyDescent="0.25"')
      .replace(/horizontalDpi="4294967295"/g, 'horizontalDpi="300"')
      .replace(/verticalDpi="4294967295"/g, 'verticalDpi="300"');
    zip.file("xl/worksheets/sheet2.xml", xml2);
  }

  const sheet1File = zip.file("xl/worksheets/sheet1.xml");
  if (!sheet1File) return xlsxBuffer;

  let xml1 = await sheet1File.async("string");
  xml1 = xml1
    .replace(/x14ac:dyDescent="55"/g, 'x14ac:dyDescent="0.25"')
    .replace(/horizontalDpi="4294967295"/g, 'horizontalDpi="300"')
    .replace(/verticalDpi="4294967295"/g, 'verticalDpi="300"');

  const lastBankRow = 1 + bankCount;
  const freqColLetter = isFresh ? "B" : "G";
  const holderColLetters = isFresh ? ["C", "D", "E", "F", "G"] : ["H", "I", "J", "K", "L"];
  const helperColLetters = ["G", "H", "I", "J", "K"];
  const clampedHolders = Math.max(1, Math.min(5, holderColsCount));
  const validations = isFresh
    ? [
        `<dataValidation type="decimal" operator="greaterThan" allowBlank="1" showInputMessage="1" promptTitle="Enter Fresh Investment Amount (INR)" prompt="Enter the fresh investment amount in Indian Rupees (greater than 0)." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Amount" error="Fresh Investment Amount must be greater than 0." sqref="A3:A62">` +
          `<formula1>0</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="list" allowBlank="1" showInputMessage="1" promptTitle="Interest Payout Frequency" prompt="Choose payout interval for the processed new FD." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Payout Frequency" error="Select Monthly, Quarterly, Half-yearly, Annually, or End of the tenure." sqref="${freqColLetter}3:${freqColLetter}62">` +
          `<formula1>&quot;Monthly,Quarterly,Half-yearly,Annually,End of the tenure&quot;</formula1>` +
        `</dataValidation>`
      ]
    : [
        `<dataValidation type="list" allowBlank="1" showInputMessage="1" promptTitle="Select Current RBI Bank" prompt="Choose your existing FD bank from the categorized list of all RBI banks." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Bank Name" error="Please select a valid bank from the dropdown list." sqref="A3:A62">` +
          `<formula1>Bank_Names!$E$2:$E$${lastBankRow}</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="decimal" operator="greaterThan" allowBlank="1" showInputMessage="1" promptTitle="FD Amount (INR)" prompt="Enter deposit principal in Indian Rupees (greater than 0)." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Amount" error="FD Amount must be greater than 0." sqref="B3:B62">` +
          `<formula1>0</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="decimal" operator="between" allowBlank="1" showInputMessage="1" promptTitle="Interest Rate (%)" prompt="Enter annual FD interest rate % (0.01 to 25.00)." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Interest Rate" error="Interest Rate must be between 0.01% and 25.00%." sqref="C3:C62">` +
          `<formula1>0.01</formula1>` +
          `<formula2>25</formula2>` +
        `</dataValidation>`,
        `<dataValidation type="list" allowBlank="1" showInputMessage="1" promptTitle="Interest Frequency" prompt="Choose interest frequency for your existing FD." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Interest Frequency" error="Select Monthly, Quarterly, Half-yearly, Annually, or End of the tenure." sqref="D3:D62">` +
          `<formula1>&quot;Monthly,Quarterly,Half-yearly,Annually,End of the tenure&quot;</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="custom" allowBlank="1" showInputMessage="1" promptTitle="Start Date (DD/MM/YYYY)" prompt="Enter valid Start Date on or before today (DD/MM/YYYY)." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Start Date" error="Start Date must be a valid DD/MM/YYYY date on or before today." sqref="E3:E62">` +
          `<formula1>IF(ISNUMBER(E3),E3,DATE(VALUE(RIGHT(TRIM(E3),4)),VALUE(MID(TRIM(E3),4,2)),VALUE(LEFT(TRIM(E3),2))))&lt;=TODAY()</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="custom" allowBlank="1" showInputMessage="1" promptTitle="Maturity Date (DD/MM/YYYY)" prompt="Enter Maturity Date strictly after Start Date (DD/MM/YYYY)." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Maturity Date" error="Enter Start Date first, and make sure Maturity Date is after Start Date." sqref="F3:F62">` +
          `<formula1>AND(E3&lt;&gt;&quot;&quot;,IF(ISNUMBER(F3),F3,DATE(VALUE(RIGHT(TRIM(F3),4)),VALUE(MID(TRIM(F3),4,2)),VALUE(LEFT(TRIM(F3),2))))&gt;IF(ISNUMBER(E3),E3,DATE(VALUE(RIGHT(TRIM(E3),4)),VALUE(MID(TRIM(E3),4,2)),VALUE(LEFT(TRIM(E3),2)))))</formula1>` +
        `</dataValidation>`,
        `<dataValidation type="list" allowBlank="1" showInputMessage="1" promptTitle="Interest Payout Frequency" prompt="Choose payout interval for the processed new FD." showErrorMessage="1" errorStyle="stop" errorTitle="Invalid Payout Frequency" error="Select Monthly, Quarterly, Half-yearly, Annually, or End of the tenure." sqref="${freqColLetter}3:${freqColLetter}62">` +
          `<formula1>&quot;Monthly,Quarterly,Half-yearly,Annually,End of the tenure&quot;</formula1>` +
        `</dataValidation>`
      ];

  for (let h = 0; h < clampedHolders; h++) {
    const curCol = holderColLetters[h];
    const prereqs = [];
    for (let p = 0; p <= h; p++) {
      prereqs.push(`Bank_Names!${helperColLetters[p]}3`);
    }
    const seqFormula = prereqs.length === 1 ? prereqs[0] : `AND(${prereqs.join(",")})`;
    const title = h === 0
      ? "Holder 1 Name (Required)"
      : `Holder ${h + 1} Name (Sequential)`;
    const prompt = h === 0
      ? "Enter at least 2 letters (A-Z, a-z, and spaces only; no numbers or symbols)."
      : `Enter a valid Holder ${h} Name first. Use at least 2 letters (letters and spaces only; no numbers or symbols).`;
    const errTitle = h === 0 ? "Invalid Holder 1 Name" : `Invalid Holder ${h + 1} Name`;
    const errMsg = h === 0
      ? "Holder 1 Name must contain at least 2 letters (letters and spaces only; no numbers or special characters)."
      : `Enter a valid Holder ${h} Name first, and use at least 2 letters (letters and spaces only; no numbers or special characters).`;
    validations.push(
      `<dataValidation type="custom" allowBlank="1" showInputMessage="1" promptTitle="${title}" prompt="${prompt}" showErrorMessage="1" errorStyle="stop" errorTitle="${errTitle}" error="${errMsg}" sqref="${curCol}3:${curCol}62">` +
        `<formula1>${seqFormula}</formula1>` +
      `</dataValidation>`
    );
  }

  const maxTenureColLetter = isFresh ? "H" : "M";
  validations.push(
    `<dataValidation type="custom" allowBlank="1" showInputMessage="1" promptTitle="Max Tenure (Optional)" prompt="Optional: enter e.g. 2 Years, 18 Months, 500 Days, or a number (<=15 = years, >15 = days). Leave blank for best overall rate." showErrorMessage="0" sqref="${maxTenureColLetter}3:${maxTenureColLetter}62">` +
      `<formula1>LEN(TRIM(${maxTenureColLetter}3))&gt;=0</formula1>` +
    `</dataValidation>`
  );

  const dvXml = `<dataValidations count="${validations.length}">${validations.join("")}</dataValidations>`;
  if (xml1.includes("<dataValidations")) {
    xml1 = xml1.replace(/<dataValidations[\s\S]*?<\/dataValidations>/, dvXml);
  } else if (xml1.includes("<pageMargins")) {
    xml1 = xml1.replace("<pageMargins", `${dvXml}<pageMargins`);
  } else if (xml1.includes("<pageSetup")) {
    xml1 = xml1.replace("<pageSetup", `${dvXml}<pageSetup`);
  } else {
    xml1 = xml1.replace("</worksheet>", `${dvXml}</worksheet>`);
  }

  zip.file("xl/worksheets/sheet1.xml", xml1);
  return await zip.generateAsync({ type: "uint8array" });
}

async function downloadExcelTemplate(modeOverride = null) {
  const isFreshTemplate = (modeOverride || state.inputMode) === "fresh";
  const categorizedAllGroups = getCategorizedAllRbiBanks();
  const categorizedDropdownEntries = [];
  categorizedAllGroups.forEach(group => {
    categorizedDropdownEntries.push(`--- ${group.heading} ---`);
    group.banks.forEach(b => categorizedDropdownEntries.push(b));
  });
  const bankNames = categorizedAllGroups.flatMap(g => g.banks);
  const holderColsCount = 5;

  const headers = isFreshTemplate
    ? ["Enter Fresh Investment Amount (₹)"]
    : [
        "COMPANY NAME",
        "AMOUNT",
        "INT %",
        "Interest Frequency",
        "Start Date (DD/MM/YYYY)",
        "MATURITY DATE (DD/MM/YYYY)"
      ];
  headers.push("Interest Payout Frequency");
  for (let h = 1; h <= holderColsCount; h++) {
    headers.push(`Holder ${h} Name`);
  }
  headers.push("Max Tenure (Optional)");
  const currentColCount = isFreshTemplate ? 1 : 6;
  const templateFileName = isFreshTemplate ? "Fresh_FD_Investment_Template.xlsx" : "FD_Portfolio_Template.xlsx";

  const downloadBlob = (bytes, filename) => {
    const blob = new Blob([bytes], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  if (typeof ExcelJS !== "undefined") {
    try {
      const wb = new ExcelJS.Workbook();
      wb.creator = "B&B Innovators - FD Optimization Program";
      wb.created = new Date();

      const wsPortfolio = wb.addWorksheet("FD_Portfolio", {
        views: [{ state: "frozen", ySplit: 2 }],
        pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, horizontalDpi: 300, verticalDpi: 300 }
      });

      const colSpecs = isFreshTemplate
        ? [{ width: 32, numFmt: "#,##0" }]
        : [
            { width: 32 },
            { width: 18, numFmt: "#,##0" },
            { width: 11, numFmt: "0.00" },
            { width: 22, numFmt: "@" },
            { width: 24, numFmt: "dd/mm/yyyy" },
            { width: 26, numFmt: "dd/mm/yyyy" }
          ];
      colSpecs.push({ width: 26, numFmt: "@" });
      for (let h = 1; h <= holderColsCount; h++) {
        colSpecs.push({ width: 23, numFmt: "@" });
      }
      colSpecs.push({ width: 22, numFmt: "@" });
      wsPortfolio.columns = colSpecs;

      // Row 1: Two Color-Coded Section Banners (Current FD / Fresh FD vs Processed New FD)
      const groupRow = wsPortfolio.getRow(1);
      groupRow.height = 28;
      if (currentColCount > 1) {
        wsPortfolio.mergeCells(1, 1, 1, currentColCount);
      }
      wsPortfolio.mergeCells(1, currentColCount + 1, 1, headers.length);
      for (let c = 1; c <= currentColCount; c++) {
        const cell = groupRow.getCell(c);
        if (c === 1) cell.value = isFreshTemplate ? "FRESH FIXED DEPOSIT" : "CURRENT FD (Existing Deposit Details)";
        cell.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16325C" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = {
          top: { style: "thin", color: { argb: "FF0F172A" } },
          bottom: { style: "thin", color: { argb: "FFFFFFFF" } },
          right: c === currentColCount ? { style: "thick", color: { argb: "FFFFFFFF" } } : { style: "thin", color: { argb: "FF16325C" } }
        };
      }
      for (let c = currentColCount + 1; c <= headers.length; c++) {
        const cell = groupRow.getCell(c);
        if (c === currentColCount + 1) cell.value = "PROCESSED NEW FD (Splitting Logic & Payout)";
        cell.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = {
          top: { style: "thin", color: { argb: "FF0F172A" } },
          bottom: { style: "thin", color: { argb: "FFFFFFFF" } },
          left: c === currentColCount + 1 ? { style: "thick", color: { argb: "FFFFFFFF" } } : { style: "thin", color: { argb: "FF0F766E" } }
        };
      }

      // Row 2: Tall Column Header Row matching each section's color
      const headerRow = wsPortfolio.getRow(2);
      headerRow.height = 42;
      for (let c = 1; c <= headers.length; c++) {
        const isCurrentSection = c <= currentColCount;
        const cell = headerRow.getCell(c);
        cell.value = headers[c - 1];
        cell.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: isCurrentSection ? "FF1E3A8A" : "FF0D9488" }
        };
        cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        cell.border = {
          top: { style: "thin", color: { argb: "FF0F172A" } },
          bottom: { style: "medium", color: { argb: "FF0F172A" } },
          left: { style: c === currentColCount + 1 ? "thick" : "thin", color: { argb: c === currentColCount + 1 ? "FF64748B" : "FF334155" } },
          right: { style: c === currentColCount ? "thick" : "thin", color: { argb: c === currentColCount ? "FF64748B" : "FF334155" } }
        };
      }

      const currentCellBorder = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } }
      };
      const dividerCellBorder = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "medium", color: { argb: "FF64748B" } }
      };
      const currentFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
      const newFdFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0FDFA" } };

      // Pre-format rows 3..62 cleanly (non-overlapping range validations injected in finalizeExcelTemplateXml)
      for (let r = 3; r <= 62; r++) {
        const row = wsPortfolio.getRow(r);
        row.height = 22;

        if (isFreshTemplate) {
          const cAmt = row.getCell(1);
          cAmt.numFmt = "#,##0";
          cAmt.border = dividerCellBorder;
          cAmt.fill = currentFill;
          cAmt.alignment = { horizontal: "right", vertical: "middle" };

          const cFreq = row.getCell(2);
          cFreq.numFmt = "@";
          cFreq.border = currentCellBorder;
          cFreq.fill = newFdFill;
          cFreq.alignment = { vertical: "middle" };

          for (let h = 0; h < holderColsCount; h++) {
            const cHolder = row.getCell(3 + h);
            cHolder.numFmt = "@";
            cHolder.border = currentCellBorder;
            cHolder.fill = newFdFill;
            cHolder.alignment = { vertical: "middle" };
          }
          const cMaxFresh = row.getCell(3 + holderColsCount);
          cMaxFresh.numFmt = "@";
          cMaxFresh.border = currentCellBorder;
          cMaxFresh.fill = newFdFill;
          cMaxFresh.alignment = { horizontal: "center", vertical: "middle" };
          continue;
        }

        const cBank = row.getCell(1);
        cBank.border = currentCellBorder;
        cBank.fill = currentFill;
        cBank.alignment = { vertical: "middle" };

        const cAmt = row.getCell(2);
        cAmt.numFmt = "#,##0";
        cAmt.border = currentCellBorder;
        cAmt.fill = currentFill;
        cAmt.alignment = { horizontal: "right", vertical: "middle" };

        const cRate = row.getCell(3);
        cRate.numFmt = "0.00";
        cRate.border = currentCellBorder;
        cRate.fill = currentFill;
        cRate.alignment = { horizontal: "center", vertical: "middle" };

        const cExistingFreq = row.getCell(4);
        cExistingFreq.numFmt = "@";
        cExistingFreq.border = currentCellBorder;
        cExistingFreq.fill = currentFill;
        cExistingFreq.alignment = { vertical: "middle" };

        const cStart = row.getCell(5);
        cStart.numFmt = "dd/mm/yyyy";
        cStart.border = currentCellBorder;
        cStart.fill = currentFill;
        cStart.alignment = { horizontal: "center", vertical: "middle" };

        const cMat = row.getCell(6);
        cMat.numFmt = "dd/mm/yyyy";
        cMat.border = dividerCellBorder;
        cMat.fill = currentFill;
        cMat.alignment = { horizontal: "center", vertical: "middle" };

        const cFreq = row.getCell(7);
        cFreq.numFmt = "@";
        cFreq.border = currentCellBorder;
        cFreq.fill = newFdFill;
        cFreq.alignment = { vertical: "middle" };

        for (let h = 0; h < holderColsCount; h++) {
          const cHolder = row.getCell(8 + h);
          cHolder.numFmt = "@";
          cHolder.border = currentCellBorder;
          cHolder.fill = newFdFill;
          cHolder.alignment = { vertical: "middle" };
        }
        const cMaxCur = row.getCell(8 + holderColsCount);
        cMaxCur.numFmt = "@";
        cMaxCur.border = currentCellBorder;
        cMaxCur.fill = newFdFill;
        cMaxCur.alignment = { horizontal: "center", vertical: "middle" };
      }

      // Sheet 2: Bank_Names (Instructions & All Categorized RBI-Scheduled Banks lookup table)
      const wsRef = wb.addWorksheet("Bank_Names", {
        pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, horizontalDpi: 300, verticalDpi: 300 }
      });
      wsRef.columns = [
        { header: "Column", width: 28 },
        { header: "Section & How to Fill", width: 52 },
        { header: "Example", width: 24 },
        { header: "", width: 4 },
        { header: "Valid RBI Bank Names (All RBI Banks Categorized)", width: 38 }
      ];
      const refHeaderRow = wsRef.getRow(1);
      refHeaderRow.height = 32;
      for (let c = 1; c <= 5; c++) {
        const cell = refHeaderRow.getCell(c);
        cell.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16325C" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
      }

      const guideRows = isFreshTemplate
        ? [
            ["Enter Fresh Investment Amount (₹)", "[Fresh Fixed Deposit] New investment capital in Indian Rupees (₹)", 500000],
            ["Interest Payout Frequency", "[Processed New FD] Monthly, Quarterly, Half-yearly, Annually, or End of the tenure", "End of the tenure"],
            ["Holder 1 Name", "[Processed New FD — Splitting] Primary / 1st Account Holder (required; min 2 letters, letters & spaces only; no numbers/symbols)", "Rajesh Kumar"]
          ]
        : [
            ["COMPANY NAME", `[Current FD] Select from Dropdown (${bankNames.length} Categorized RBI Banks)`, bankNames[0] || "State Bank of India"],
            ["AMOUNT", "[Current FD] Deposit Principal in Indian Rupees (₹)", 500000],
            ["INT %", "[Current FD] Annual Interest Rate %", 7.25],
            ["Interest Frequency", "[Current FD] Monthly, Quarterly, Half-yearly, Annually, or End of the tenure", "End of the tenure"],
            ["Start Date (DD/MM/YYYY)", "[Current FD] DD/MM/YYYY format (<= Today)", new Date(Date.UTC(2025, 0, 15))],
            ["MATURITY DATE (DD/MM/YYYY)", "[Current FD] DD/MM/YYYY format (> Start Date)", new Date(Date.UTC(2028, 0, 15))],
            ["Interest Payout Frequency", "[Processed New FD] Monthly, Quarterly, Half-yearly, Annually, or End of the tenure", "End of the tenure"],
            ["Holder 1 Name", "[Processed New FD — Splitting] Primary / 1st Account Holder (required; min 2 letters, letters & spaces only; no numbers/symbols)", "Rajesh Kumar"]
          ];
      for (let h = 2; h <= holderColsCount; h++) {
        guideRows.push([`Holder ${h} Name`, `[Processed New FD — Splitting] Joint Holder ${h} (valid Holder ${h - 1} Name required first; min 2 letters, letters & spaces only)`, ""]);
      }
      guideRows.push(["Max Tenure (Optional)", "[Processed New FD — Optional] e.g. 2 Years, 18 Months, or 500 Days. Leave blank to opt for the best split across all tenures.", "2 Years"]);

      const maxRefLen = Math.max(guideRows.length, categorizedDropdownEntries.length);
      for (let i = 0; i < maxRefLen; i++) {
        const g = guideRows[i] || ["", "", ""];
        const bankEntry = i < categorizedDropdownEntries.length ? categorizedDropdownEntries[i] : "";
        const refRow = wsRef.addRow([g[0], g[1], g[2], "", bankEntry]);
        refRow.height = 20;
        if (isFreshTemplate ? i === 0 : i === 1) refRow.getCell(3).numFmt = "#,##0";
        if (!isFreshTemplate && i === 2) refRow.getCell(3).numFmt = "0.00";
        if (!isFreshTemplate && (i === 4 || i === 5)) refRow.getCell(3).numFmt = "dd/mm/yyyy";
        if (bankEntry.startsWith("--- ")) {
          const bankCell = refRow.getCell(5);
          bankCell.font = { bold: true, color: { argb: "FF1E3A8A" } };
          bankCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFF6FF" } };
        }
      }

      // Hidden boolean helper columns (Bank_Names!G:K, rows 3..62) referencing FD_Portfolio holder columns so Excel <dataValidation> formulas stay well under 255 chars
      const holderColLetters = isFreshTemplate ? ["C", "D", "E", "F", "G"] : ["H", "I", "J", "K", "L"];
      wsRef.getRow(1).getCell(7).value = "Helper_Holder1_Valid";
      wsRef.getRow(1).getCell(8).value = "Helper_Holder2_Valid";
      wsRef.getRow(1).getCell(9).value = "Helper_Holder3_Valid";
      wsRef.getRow(1).getCell(10).value = "Helper_Holder4_Valid";
      wsRef.getRow(1).getCell(11).value = "Helper_Holder5_Valid";
      for (let r = 3; r <= 62; r++) {
        const helperRow = wsRef.getRow(r);
        for (let h = 0; h < holderColsCount; h++) {
          const refAddr = `FD_Portfolio!${holderColLetters[h]}${r}`;
          helperRow.getCell(7 + h).value = { formula: buildExcelHolderValidFormula(refAddr) };
        }
      }
      for (let h = 0; h < holderColsCount; h++) {
        wsRef.getColumn(7 + h).hidden = true;
      }

      const rawBuffer = await wb.xlsx.writeBuffer();
      const finalBytes = await finalizeExcelTemplateXml(rawBuffer, categorizedDropdownEntries.length, holderColsCount, isFreshTemplate);
      downloadBlob(finalBytes, templateFileName);

      const statusEl = document.getElementById("fileStatusText");
      if (statusEl) {
        statusEl.textContent = isFreshTemplate
          ? `✅ Downloaded '${templateFileName}' (Fresh Fixed Deposit amount column + Processed New FD payout & ${holderColsCount} holder columns).`
          : `✅ Downloaded '${templateFileName}' (Color-coded Current FD vs Processed New FD, all ${bankNames.length} categorized RBI banks, Interest Payout Frequency dropdown, and ${holderColsCount} holder column${holderColsCount > 1 ? "s" : ""}).`;
      }
      return;
    } catch (excelErr) {
      console.warn("ExcelJS template build failed, falling back to SheetJS:", excelErr);
    }
  }

  if (typeof XLSX === "undefined") {
    alert("Excel library is still loading. Please try again in a moment.");
    return;
  }
  const wsFallback = XLSX.utils.aoa_to_sheet([headers]);
  wsFallback["!rows"] = [{ hpt: 42 }];
  const wbFallback = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wbFallback, wsFallback, "FD_Portfolio");
  XLSX.writeFile(wbFallback, templateFileName);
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
  state.uploadRowErrors = [];
  state.analysisResults = null;
  renderUploadRowErrorBanner([]);
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();

  if (attachedCard) attachedCard.style.display = "none";
  if (dropZone) dropZone.style.display = "flex";
  if (statusEl) statusEl.textContent = t("privacyLine");

  const resultsSection = document.getElementById("resultsSection");
  if (resultsSection) resultsSection.style.display = "none";
}

async function annotateMaturedRowsInExcel(workbook, sheetName, headerRowIdx, maturedSheetRows, todayIso, fileName, fileHandle) {
  if (!maturedSheetRows || maturedSheetRows.length === 0) return { annotated: false, inPlace: false };
  const sheet = workbook.Sheets[sheetName];
  const refRange = sheet["!ref"] ? XLSX.utils.decode_range(sheet["!ref"]) : { s: { r: 0, c: 0 }, e: { r: headerRowIdx, c: 6 } };

  // Locate or append Remark column at the end of existing header row
  let remarkColIdx = -1;
  for (let c = refRange.s.c; c <= refRange.e.c; c++) {
    const hdrCell = sheet[XLSX.utils.encode_cell({ r: headerRowIdx, c })];
    const hdrText = hdrCell && hdrCell.v ? String(hdrCell.v).trim().toLowerCase() : "";
    if (hdrText === "remark" || hdrText.startsWith("remark")) {
      remarkColIdx = c;
      break;
    }
  }
  if (remarkColIdx < 0) {
    remarkColIdx = refRange.e.c + 1;
    refRange.e.c = remarkColIdx;
  }

  const headerAddr = XLSX.utils.encode_cell({ r: headerRowIdx, c: remarkColIdx });
  sheet[headerAddr] = {
    t: "s",
    v: "Remark",
    s: {
      font: { bold: true, color: { rgb: "991B1B" } },
      fill: { fgColor: { rgb: "FEE2E2" } }
    }
  };

  const redUnderlineStyle = {
    font: { color: { rgb: "DC2626" }, underline: true, bold: true },
    fill: { fgColor: { rgb: "FEF2F2" } }
  };

  let maxDataRow = headerRowIdx;
  for (let r = headerRowIdx + 1; r <= refRange.e.r; r++) {
    for (let c = refRange.s.c; c < remarkColIdx; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = sheet[addr];
      if (cell && cell.v !== undefined && cell.v !== null && String(cell.v).trim() !== "") {
        maxDataRow = r;
        break;
      }
    }
  }
  maturedSheetRows.forEach(entry => {
    const r = entry.sheetRowIdx;
    if (r > maxDataRow) maxDataRow = r;
    for (let c = refRange.s.c; c < remarkColIdx; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (sheet[addr]) {
        sheet[addr].s = {
          ...(sheet[addr].s || {}),
          font: { ...((sheet[addr].s && sheet[addr].s.font) || {}), color: { rgb: "DC2626" }, underline: true, bold: true },
          fill: { fgColor: { rgb: "FEF2F2" } }
        };
      }
    }
    const remAddr = XLSX.utils.encode_cell({ r, c: remarkColIdx });
    sheet[remAddr] = {
      t: "s",
      v: `FD is already matured (${entry.maturityDate}) — only for running FDs this program can be used.`,
      s: redUnderlineStyle
    };
  });

  // Final Remark row at the end of the sheet
  const footerRow = maxDataRow + 2;
  refRange.e.r = Math.max(refRange.e.r, footerRow);
  sheet[XLSX.utils.encode_cell({ r: footerRow, c: 0 })] = {
    t: "s",
    v: "REMARK:",
    s: redUnderlineStyle
  };
  sheet[XLSX.utils.encode_cell({ r: footerRow, c: 1 })] = {
    t: "s",
    v: `${maturedSheetRows.length} FD(s) highlighted in red underline above are already matured (Maturity Date <= ${todayIso}). Only for running FDs this FD Optimization Program can be used.`,
    s: redUnderlineStyle
  };
  sheet["!ref"] = XLSX.utils.encode_range(refRange);
  sheet["!cols"] = sheet["!cols"] || [];
  sheet["!cols"][remarkColIdx] = { wch: 52 };

  const outBytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const isXlsxFile = /\.xlsx$/i.test(fileName);

  // Write directly back into the uploaded file if FileSystemFileHandle grant succeeds
  if (fileHandle && isXlsxFile && typeof fileHandle.createWritable === "function") {
    try {
      let perm = typeof fileHandle.queryPermission === "function"
        ? await fileHandle.queryPermission({ mode: "readwrite" })
        : "prompt";
      if (perm !== "granted" && typeof fileHandle.requestPermission === "function") {
        perm = await fileHandle.requestPermission({ mode: "readwrite" });
      }
      if (perm === "granted") {
        const writable = await fileHandle.createWritable();
        await writable.write(new Blob([outBytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
        await writable.close();
        return { annotated: true, inPlace: true, outFileName: fileName };
      }
    } catch (writeErr) {
      console.warn("Direct in-place Excel write declined, downloading marked file:", writeErr);
    }
  }

  // Fallback download of annotated .xlsx file when direct handle overwrite isn't permitted
  const outName = fileName.replace(/\.[^.]+$/, "") + "_Matured_Marked.xlsx";
  const blob = new Blob([outBytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const blobUrl = URL.createObjectURL(blob);
  const dl = document.createElement("a");
  dl.href = blobUrl;
  dl.download = outName;
  document.body.appendChild(dl);
  dl.click();
  document.body.removeChild(dl);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  return { annotated: true, inPlace: false, outFileName: outName };
}

function colIndexToExcelLetter(colIdx) {
  if (colIdx < 0) return "";
  if (typeof XLSX !== "undefined" && XLSX.utils && typeof XLSX.utils.encode_col === "function") {
    return XLSX.utils.encode_col(colIdx);
  }
  let n = colIdx + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function isStrictIsoDate(isoStr) {
  const m = String(isoStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const d = parseInt(m[3], 10);
  if (y < 1950 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function parseStrictUploadDate(val) {
  if (val === null || val === undefined || String(val).trim() === "") {
    return { isEmpty: true, isValid: false, iso: "", rawDisplay: "" };
  }
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return { isEmpty: false, isValid: false, iso: "", rawDisplay: String(val) };
    let y = val.getFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    const iso = `${y}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}`;
    return isStrictIsoDate(iso)
      ? { isEmpty: false, isValid: true, iso, rawDisplay: formatIsoToDdmmyyyy(iso) }
      : { isEmpty: false, isValid: false, iso: "", rawDisplay: String(val) };
  }
  if (typeof val === "number") {
    if (!Number.isFinite(val) || val <= 1000) {
      return { isEmpty: false, isValid: false, iso: "", rawDisplay: String(val) };
    }
    const baseUtc = Date.UTC(1899, 11, 30);
    const dt = new Date(baseUtc + Math.floor(val + 1e-6) * 86400000);
    if (isNaN(dt.getTime())) return { isEmpty: false, isValid: false, iso: "", rawDisplay: String(val) };
    let y = dt.getUTCFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    const iso = `${y}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    return isStrictIsoDate(iso)
      ? { isEmpty: false, isValid: true, iso, rawDisplay: formatIsoToDdmmyyyy(iso) }
      : { isEmpty: false, isValid: false, iso: "", rawDisplay: String(val) };
  }
  const str = String(val).trim();
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(str)) {
    const parts = str.split(/[-/]/);
    let y = parseInt(parts[0], 10);
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    const iso = `${y}-${String(parseInt(parts[1], 10)).padStart(2, "0")}-${String(parseInt(parts[2], 10)).padStart(2, "0")}`;
    return isStrictIsoDate(iso)
      ? { isEmpty: false, isValid: true, iso, rawDisplay: formatIsoToDdmmyyyy(iso) }
      : { isEmpty: false, isValid: false, iso: "", rawDisplay: str };
  }
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2}|\d{4})$/);
  if (dmy) {
    let y = parseInt(dmy[3], 10);
    if (dmy[3].length === 2) y += 2000;
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    const iso = `${y}-${String(parseInt(dmy[2], 10)).padStart(2, "0")}-${String(parseInt(dmy[1], 10)).padStart(2, "0")}`;
    return isStrictIsoDate(iso)
      ? { isEmpty: false, isValid: true, iso, rawDisplay: str }
      : { isEmpty: false, isValid: false, iso: "", rawDisplay: str };
  }
  return { isEmpty: false, isValid: false, iso: "", rawDisplay: str };
}

function splitCsvLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  const s = String(line || "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"') {
      if (inQuotes && s[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function renderUploadRowErrorBanner(errors, validCount = 0, fileName = "") {
  const banner = document.getElementById("uploadRowErrorBanner");
  if (!banner) return;
  const list = Array.isArray(errors) ? errors.filter(Boolean) : [];
  if (list.length === 0) {
    banner.innerHTML = "";
    banner.style.display = "none";
    return;
  }
  const srcLabel = fileName ? ` in '${fileName}'` : "";
  const heading = validCount > 0
    ? `⚠️ Invalid content detected${srcLabel} — excluded invalid row(s) from processing (${validCount} valid row${validCount === 1 ? "" : "s"} kept):`
    : `🚫 Invalid content detected${srcLabel} — no valid FD rows taken for processing:`;
  banner.innerHTML = `
    <div>${escapeHtml(heading)}</div>
    <ul>${list.map(err => `<li>${escapeHtml(err)}</li>`).join("")}</ul>
  `;
  banner.style.display = "block";
}

function validateTabularUploadRow({ sheetRowNumber, rawHeaderNames, rowArr, colMap, todayIso, fileLabel = "Row", isFresh = false }) {
  const getCol = (idx) => (idx >= 0 && idx < rowArr.length && rowArr[idx] !== null && rowArr[idx] !== undefined) ? rowArr[idx] : "";
  const hasAnyCellContent = rowArr.some(cell => String(cell ?? "").trim() !== "");
  if (!hasAnyCellContent) return { skipQuietly: true, valid: false, errors: [] };

  const colRef = (colIdx, fallback) => {
    if (colIdx < 0) return `Column "${fallback}"`;
    const letter = colIndexToExcelLetter(colIdx);
    const hdrText = String((rawHeaderNames && rawHeaderNames[colIdx]) || fallback).trim();
    return `Column ${letter} (${hdrText})`;
  };

  const todayDmy = formatIsoToDdmmyyyy(todayIso);
  const rawBank = isFresh ? "" : String(getCol(colMap.cBank)).trim();
  const rawAmtCell = getCol(colMap.cAmt);
  const rawRateCell = isFresh ? "" : getCol(colMap.cRate);
  const rawStartCell = isFresh ? "" : getCol(colMap.cStart);
  const rawMatCell = isFresh ? "" : getCol(colMap.cMat);
  const rawType = isFresh ? "DEPOSIT" : (String(getCol(colMap.cType) || "DEPOSIT").trim() || "DEPOSIT");
  const rawStatus = isFresh ? "Fresh" : String(getCol(colMap.cStatus) || "").trim();
  const hasHolderCols = colMap.holderCols.some(ci => ci >= 0);

  if (!isFresh) {
    const otherCellsNonEmpty = [
      rawAmtCell,
      rawRateCell,
      rawStartCell,
      rawMatCell,
      hasHolderCols ? colMap.holderCols.map(ci => getCol(ci)).join("") : getCol(colMap.cLegacyHolder)
    ].some(v => String(v ?? "").trim() !== "");

    if (rawBank.startsWith("---") && !otherCellsNonEmpty) {
      return { skipQuietly: true, valid: false, errors: [] };
    }
  }

  const rowErrors = [];

  if (!isFresh && (!rawBank || rawBank.startsWith("---") || /^\d+(\.\d+)?$/.test(rawBank) || rawBank.length < 2)) {
    rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cBank, "Company / Bank Name")}: ${!rawBank ? "Missing Bank Name" : `Invalid Bank Name "${rawBank}"`}.`);
  }

  const rawAmtStr = String(rawAmtCell ?? "").trim();
  const cleanAmtStr = rawAmtStr.replace(/[₹,\s]/g, "");
  const amtNum = /^\-?\d+(\.\d+)?$/.test(cleanAmtStr) ? parseFloat(cleanAmtStr) : NaN;
  const amtColLabel = isFresh ? "Enter Fresh Investment Amount (₹)" : "Amount";
  if (!rawAmtStr) {
    rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cAmt, amtColLabel)}: Missing ${isFresh ? "Fresh Investment Amount" : "FD Amount"} (must be > 0).`);
  } else if (!Number.isFinite(amtNum) || amtNum <= 0) {
    rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cAmt, amtColLabel)}: Invalid ${isFresh ? "Fresh Investment Amount" : "FD Amount"} "${rawAmtStr}" (must be greater than 0).`);
  }

  let rateNum = 0;
  if (!isFresh) {
    const rawRateStr = String(rawRateCell ?? "").trim();
    const cleanRateStr = rawRateStr.replace(/[%\s]/g, "");
    rateNum = /^\-?\d+(\.\d+)?$/.test(cleanRateStr) ? parseFloat(cleanRateStr) : NaN;
    if (!rawRateStr) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cRate, "Int %")}: Missing Interest Rate % (0.01–25).`);
    } else if (!Number.isFinite(rateNum) || rateNum <= 0 || rateNum > 25) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cRate, "Int %")}: Invalid Interest Rate "${rawRateStr}" (must be between 0.01 and 25).`);
    }
  }

  let resolvedExistingFreq = isFresh ? "" : "End of the tenure";
  if (!isFresh && colMap.cExistingFreq >= 0) {
    const rawEf = String(getCol(colMap.cExistingFreq)).trim();
    const normEf = normalizePayoutFrequency(rawEf);
    if (!rawEf) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cExistingFreq, "Interest Frequency")}: Missing Interest Frequency.`);
    } else if (!normEf) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cExistingFreq, "Interest Frequency")}: Invalid Interest Frequency "${rawEf}".`);
    } else {
      resolvedExistingFreq = normEf;
    }
  }

  let parsedStart = { isValid: false, isEmpty: true, iso: "" };
  let parsedMat = { isValid: false, isEmpty: true, iso: "" };
  let isMatured = false;
  if (!isFresh) {
    parsedStart = parseStrictUploadDate(rawStartCell);
    if (parsedStart.isEmpty) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cStart, "Start Date")}: Missing FD Start Date (DD/MM/YYYY).`);
    } else if (!parsedStart.isValid) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cStart, "Start Date")}: Invalid calendar Start Date "${parsedStart.rawDisplay}" (expected DD/MM/YYYY).`);
    } else if (parsedStart.iso > todayIso) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cStart, "Start Date")}: Start Date (${formatIsoToDdmmyyyy(parsedStart.iso)}) cannot be after today (${todayDmy}).`);
    }

    parsedMat = parseStrictUploadDate(rawMatCell);
    if (parsedMat.isEmpty) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cMat, "Maturity Date")}: Missing FD Maturity Date (DD/MM/YYYY).`);
    } else if (!parsedMat.isValid) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cMat, "Maturity Date")}: Invalid calendar Maturity Date "${parsedMat.rawDisplay}" (expected DD/MM/YYYY).`);
    } else {
      if (parsedMat.iso <= todayIso) {
        isMatured = true;
        rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cMat, "Maturity Date")}: FD is already matured (${formatIsoToDdmmyyyy(parsedMat.iso)}) — excluded (only running FDs processed).`);
      }
      if (parsedStart.isValid && parsedMat.iso <= parsedStart.iso) {
        rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cMat, "Maturity Date")}: Maturity Date (${formatIsoToDdmmyyyy(parsedMat.iso)}) must be after Start Date (${formatIsoToDdmmyyyy(parsedStart.iso)}).`);
      }
    }
  }

  let resolvedFreq = "End of the tenure";
  if (colMap.cFreq >= 0) {
    const rawF = String(getCol(colMap.cFreq)).trim();
    const normF = normalizePayoutFrequency(rawF);
    if (!rawF) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cFreq, "Interest Payout Frequency")}: Missing Interest Payout Frequency.`);
    } else if (!normF) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cFreq, "Interest Payout Frequency")}: Invalid Interest Payout Frequency "${rawF}".`);
    } else {
      resolvedFreq = normF;
    }
  }

  let rowHoldersRaw = [];
  if (hasHolderCols) {
    rowHoldersRaw = colMap.holderCols.map(ci => (ci >= 0 ? String(getCol(ci)).trim() : ""));
    if (colMap.holderCols[0] >= 0) {
      const h1Err = getHolderNameValidationError(0, rowHoldersRaw[0]);
      if (h1Err) {
        rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.holderCols[0], "Holder 1 Name")}: ${h1Err}`);
      }
    }
    let gapSeen = false;
    let firstGapColIdx = -1;
    for (let h = 0; h < rowHoldersRaw.length; h++) {
      const val = rowHoldersRaw[h];
      const ci = colMap.holderCols[h];
      if (!val) {
        if (!gapSeen) {
          gapSeen = true;
          firstGapColIdx = ci;
        }
        continue;
      }
      if (gapSeen && h > 0) {
        rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(ci >= 0 ? ci : firstGapColIdx, `Holder ${h + 1} Name`)}: Sequential holders required — fill previous holder name first.`);
      }
      if (h > 0) {
        const hErr = getHolderNameValidationError(h, val);
        if (hErr) {
          rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(ci, `Holder ${h + 1} Name`)}: ${hErr}`);
        }
      }
    }
  } else if (colMap.cLegacyHolder >= 0) {
    const legacyStr = String(getCol(colMap.cLegacyHolder) || "").trim();
    if (!legacyStr) {
      rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cLegacyHolder, "Holder Name")}: Missing Holder Name.`);
    } else {
      rowHoldersRaw = legacyStr.split(/[,&+/]/).map(s => s.trim()).filter(Boolean).slice(0, 5);
      rowHoldersRaw.forEach((hName, hIdx) => {
        const hErr = getHolderNameValidationError(hIdx, hName);
        if (hErr) {
          rowErrors.push(`${fileLabel} #${sheetRowNumber}, ${colRef(colMap.cLegacyHolder, "Holder Name")}: ${hErr}`);
        }
      });
    }
  }

  if (rowErrors.length > 0) {
    return {
      skipQuietly: false,
      valid: false,
      errors: rowErrors,
      isMatured,
      maturedDate: isMatured ? parsedMat.iso : ""
    };
  }

  const cleanRowHolders = rowHoldersRaw.map(v => formatHolderNameSentenceCase(v, true)).filter(Boolean);
  const fallbackName = ((state.jointHolderNames && state.jointHolderNames[0]) || state.customerName || "").trim();
  const rawHolder = cleanRowHolders[0] || fallbackName;
  const resolvedStatus = rawStatus || "On Going";

  const rawMaxTenureCell = colMap.cMaxTenure >= 0 ? getCol(colMap.cMaxTenure) : "";
  const parsedMaxTenure = parseMaxTenureTextToParts(rawMaxTenureCell);

  return {
    skipQuietly: false,
    valid: true,
    errors: [],
    isMatured: false,
    record: {
      rowNumber: sheetRowNumber,
      isFreshDeposit: isFresh,
      companyName: rawBank,
      type: rawType,
      amount: amtNum,
      interestRate: isFresh ? 0 : rateNum,
      startDate: isFresh ? "" : parsedStart.iso,
      maturityDate: isFresh ? "" : parsedMat.iso,
      startDateDisplay: isFresh ? "" : formatIsoToDdmmyyyy(parsedStart.iso),
      maturityDateDisplay: isFresh ? "" : formatIsoToDdmmyyyy(parsedMat.iso),
      maturityStatus: resolvedStatus,
      holders: cleanRowHolders,
      depositFirstName: rawHolder,
      existingInterestFrequency: resolvedExistingFreq,
      payoutFrequency: resolvedFreq,
      maxTenureValue: parsedMaxTenure.value,
      maxTenureUnit: parsedMaxTenure.unit
    }
  };
}

function handleFileUpload(file, fileHandle = null) {
  const status = document.getElementById("fileStatusText");
  if (status) status.textContent = `Reading ${file.name}...`;
  state.uploadRowErrors = [];
  renderUploadRowErrorBanner([]);

  const sizeStr = (file.size / 1024).toFixed(1) + " KB";
  const ext = file.name.split(".").pop().toLowerCase();
  const reader = new FileReader();

  const applyUploadRejectedState = (uploadErrors, summaryMsg, excelAnnotationResult = null) => {
    state.portfolio = [];
    state.uploadRowErrors = uploadErrors;
    state.analysisResults = null;
    const attachedCard = document.getElementById("attachedFileCard");
    const dropZone = document.getElementById("dropZone");
    const resultsSection = document.getElementById("resultsSection");
    if (attachedCard) attachedCard.style.display = "none";
    if (dropZone) dropZone.style.display = "flex";
    if (resultsSection) resultsSection.style.display = "none";
    if (status) status.textContent = summaryMsg;
    renderUploadRowErrorBanner(uploadErrors, 0, file.name);
    renderManualTable();
    updatePortfolioStats();
    validateAllRequired();
    if (excelAnnotationResult && excelAnnotationResult.annotated) {
      const note = excelAnnotationResult.inPlace
        ? `Matured FD(s) have been marked with a red underline and a Remark directly inside '${excelAnnotationResult.outFileName}'. Only running FDs are accepted.`
        : `Matured FD(s) have been marked in '${excelAnnotationResult.outFileName}' (downloaded separately). Only running FDs are accepted.`;
      showShareConfirmModal("⚠️ FD Already Matured", note);
    }
  };

  if (ext === "json") {
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const rawList = Array.isArray(data) ? data : (data.portfolio || []);
        if (!Array.isArray(rawList) || rawList.length === 0) {
          applyUploadRejectedState([`JSON file contains 0 records.`], `⚠️ No FD records found in ${file.name}.`);
          return;
        }
        const todayIso = getTodayLocalIso();
        const validRows = [];
        const jsonErrors = [];
        rawList.forEach((rawItem, idx) => {
          const recNum = idx + 1;
          const issues = getRecordValidationIssues(rawItem, idx, { todayIso, isManual: false, rowLabelPrefix: "JSON Record" });
          if (issues.length > 0) {
            issues.forEach(iss => jsonErrors.push(iss.message));
          } else {
            const normHolders = Array.isArray(rawItem.holders)
              ? rawItem.holders.map(h => formatHolderNameSentenceCase(h, true)).filter(Boolean)
              : (rawItem.depositFirstName ? [formatHolderNameSentenceCase(rawItem.depositFirstName, true)] : []);
            validRows.push({
              ...rawItem,
              rowNumber: rawItem.rowNumber || recNum,
              companyName: String(rawItem.companyName || "").trim(),
              type: String(rawItem.type || "DEPOSIT").trim() || "DEPOSIT",
              amount: parseFloat(rawItem.amount),
              interestRate: parseFloat(rawItem.interestRate),
              startDateDisplay: formatIsoToDdmmyyyy(rawItem.startDate),
              maturityDateDisplay: formatIsoToDdmmyyyy(rawItem.maturityDate),
              maturityStatus: "On Going",
              holders: normHolders,
              depositFirstName: normHolders[0] || formatHolderNameSentenceCase(rawItem.depositFirstName || "", true),
              existingInterestFrequency: normalizePayoutFrequency(rawItem.existingInterestFrequency) || "End of the tenure",
              payoutFrequency: normalizePayoutFrequency(rawItem.payoutFrequency) || "End of the tenure"
            });
          }
        });
        if (validRows.length === 0) {
          applyUploadRejectedState(jsonErrors, `⚠️ No valid running FD rows found in ${file.name}. Fix the errors below and re-upload.`);
          return;
        }
        ingestParsedPortfolio(file.name, sizeStr, validRows, null, jsonErrors);
      } catch (err) {
        applyUploadRejectedState([`JSON parse error: ${err.message}`], `⚠️ Could not parse ${file.name}.`);
      }
    };
    reader.readAsText(file);
  } else if (ext === "csv") {
    reader.onload = (e) => {
      try {
        const csvResult = parseCsvData(e.target.result);
        if (csvResult.parsed.length === 0) {
          applyUploadRejectedState(
            csvResult.rowErrors.length > 0 ? csvResult.rowErrors : ["No valid running FD rows found in the CSV file."],
            `⚠️ No valid running FD rows found in ${file.name}. Fix the errors below and re-upload.`
          );
          return;
        }
        ingestParsedPortfolio(file.name, sizeStr, csvResult.parsed, null, csvResult.rowErrors, Boolean(csvResult.isFresh));
      } catch (err) {
        applyUploadRejectedState([`CSV parse error: ${err.message}`], `⚠️ Could not parse ${file.name}.`);
      }
    };
    reader.readAsText(file);
  } else if (ext === "xlsx" || ext === "xls") {
    if (typeof XLSX === "undefined") {
      applyUploadRejectedState(["Excel parser is still loading. Please try again in a moment."], "⚠️ Excel parser is still loading.");
      return;
    }
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array", cellDates: true, cellStyles: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });

        let headerRowIdx = aoa.findIndex(r =>
          Array.isArray(r) && r.some(cell => /COMPANY NAME|BANK|AMOUNT|MATURITY/i.test(String(cell || "")))
        );
        if (headerRowIdx < 0) headerRowIdx = 0;
        const rawHeaderNames = (aoa[headerRowIdx] || []).map(h => String(h || "").trim());
        const headers = rawHeaderNames.map(h => h.toUpperCase());

        const findCol = (...candidates) => {
          for (const c of candidates) {
            const idx = headers.findIndex(h => h === c || h.includes(c));
            if (idx >= 0) return idx;
          }
          return -1;
        };

        const cBank = findCol("COMPANY NAME", "BANK", "INSTITUTION", "COMPANY");
        const cAmt = findCol("AMOUNT", "PRINCIPAL");
        const cRate = findCol("INT %", "INTEREST RATE", "RATE", "INTEREST");
        const cStart = findCol("START DATE", "START");
        const cMat = findCol("MATURITY DATE", "MATURITY");
        const cType = findCol("TYPE");
        const cStatus = findCol("MATURITY STATUS", "STATUS");
        const cExistingFreq = findCol("INTEREST FREQUENCY", "CURRENT INTEREST FREQUENCY", "EXISTING INTEREST FREQUENCY");
        const cFreq = findCol("INTEREST PAYOUT FREQUENCY", "PAYOUT FREQUENCY", "FREQUENCY");
        const cMaxTenure = findCol("MAX TENURE", "MAXIMUM TENURE", "TENURE CAP");
        const holderCols = [1, 2, 3, 4, 5].map(num =>
          headers.findIndex(h => h === `HOLDER ${num} NAME` || h === `HOLDER ${num}` || h.includes(`HOLDER ${num}`))
        );
        const cLegacyHolder = findCol("DEPOSITOR NAME / JOINT NAME", "DEPOSITOR NAME", "JOINT NAME", "DEPOSIT FIRST NAME", "HOLDER", "NAME");

        const isFreshSheet = cAmt >= 0 && (
          rawHeaderNames.some(h => /FRESH\s*INVESTMENT/i.test(h)) ||
          (cBank < 0 && cRate < 0 && cStart < 0 && cMat < 0)
        );

        const missingCoreHeaders = [];
        if (isFreshSheet) {
          if (cAmt < 0) missingCoreHeaders.push("Enter Fresh Investment Amount (₹)");
        } else {
          if (cBank < 0) missingCoreHeaders.push("COMPANY NAME / BANK");
          if (cAmt < 0) missingCoreHeaders.push("AMOUNT");
          if (cRate < 0) missingCoreHeaders.push("INT %");
          if (cStart < 0) missingCoreHeaders.push("Start Date");
          if (cMat < 0) missingCoreHeaders.push("Maturity Date");
        }
        if (missingCoreHeaders.length > 0) {
          applyUploadRejectedState(
            [`Sheet '${sheetName}' Header Row #${headerRowIdx + 1}: Missing required column header(s): ${missingCoreHeaders.join(", ")}. Please use our downloadable FD Portfolio Template.`],
            `⚠️ Invalid Excel template structure in ${file.name}.`
          );
          return;
        }

        const todayIso = getTodayLocalIso();
        const parsed = [];
        const maturedSheetRows = [];
        const uploadRowErrors = [];

        for (let r = headerRowIdx + 1; r < aoa.length; r++) {
          const rowArr = aoa[r] || [];
          const res = validateTabularUploadRow({
            sheetRowNumber: r + 1,
            rawHeaderNames,
            rowArr,
            colMap: { cBank, cAmt, cRate, cStart, cMat, cType, cStatus, cExistingFreq, cFreq, cMaxTenure, holderCols, cLegacyHolder },
            todayIso,
            fileLabel: "Excel Row",
            isFresh: isFreshSheet
          });
          if (res.skipQuietly) continue;
          if (res.isMatured) {
            maturedSheetRows.push({ sheetRowIdx: r, maturityDate: res.maturedDate });
          }
          if (!res.valid) {
            res.errors.forEach(err => uploadRowErrors.push(err));
            continue;
          }
          parsed.push(res.record);
        }

        let excelAnnotationResult = { annotated: false, inPlace: false };
        if (maturedSheetRows.length > 0) {
          excelAnnotationResult = await annotateMaturedRowsInExcel(
            workbook,
            sheetName,
            headerRowIdx,
            maturedSheetRows,
            todayIso,
            file.name,
            fileHandle
          );
        }

        if (parsed.length === 0) {
          applyUploadRejectedState(
            uploadRowErrors.length > 0 ? uploadRowErrors : [isFreshSheet
              ? "No valid Fresh Fixed Deposit rows found in the uploaded sheet. Enter Fresh Investment Amount (₹) and Holder 1 Name, then re-upload."
              : "No valid running FD rows found in the uploaded sheet. Fill required columns (Bank, Amount, Int %, Dates, Holder 1) and re-upload."],
            `⚠️ No valid ${isFreshSheet ? "Fresh Fixed Deposit" : "running FD"} rows found in ${file.name}. Fix the errors below and re-upload.`,
            excelAnnotationResult
          );
          return;
        }

        ingestParsedPortfolio(file.name, sizeStr, parsed, excelAnnotationResult, uploadRowErrors, isFreshSheet);
      } catch (err) {
        applyUploadRejectedState([`Error reading Excel file: ${err.message}`], `⚠️ Could not parse ${file.name}.`);
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    applyUploadRejectedState(["Unsupported file format. Please upload an .xlsx, .xls, .csv, or .json file."], "⚠️ Unsupported file format.");
  }
}

function ingestParsedPortfolio(fileName, sizeStr, parsed, excelAnnotationResult = null, uploadRowErrors = [], isFreshUpload = false) {
  runTaskWithProgress(`Reading ${fileName}`, [
    { percent: 40, detail: `Validated ${parsed.length} valid holding(s)...` },
    { percent: 100, detail: "Complete!" }
  ], () => {
    if (isFreshUpload) {
      state.inputMode = "fresh";
      const radioFresh = document.getElementById("radioOptionFresh");
      if (radioFresh) radioFresh.checked = true;
      document.getElementById("labelOptionUpload")?.classList.remove("active");
      document.getElementById("labelOptionManual")?.classList.remove("active");
      document.getElementById("labelOptionFresh")?.classList.add("active");
      const up = document.getElementById("uploadTabContent");
      const man = document.getElementById("manualTabContent");
      const noteEl = document.getElementById("manualToolbarNote");
      const freshDlBtn = document.getElementById("btnFreshDownloadTemplate");
      const freshUpBtn = document.getElementById("btnFreshUploadTemplate");
      if (up) up.style.display = "none";
      if (man) man.style.display = "block";
      if (noteEl) noteEl.textContent = "✨ Fresh Fixed Deposit — enter your new investment amount, holder name(s), payout frequency, and optional Max Tenure.";
      if (freshDlBtn) freshDlBtn.style.display = "inline-flex";
      if (freshUpBtn) freshUpBtn.style.display = "inline-flex";
    }
    state.portfolio = parsed;
    state.uploadRowErrors = Array.isArray(uploadRowErrors) ? uploadRowErrors : [];
    renderManualTable();
    updatePortfolioStats();
    if (!isFreshUpload) {
      displayAttachedFile(fileName, sizeStr, state.portfolio.length);
      renderUploadRowErrorBanner(state.uploadRowErrors, state.portfolio.length, fileName);
    }
    if (validateAllRequired(true)) {
      runOptimization();
      if (!isFreshUpload) refreshLivePrematureRatesForPortfolio();
    } else {
      state.analysisResults = null;
      const resultsSection = document.getElementById("resultsSection");
      if (resultsSection) resultsSection.style.display = "none";
    }
    if (excelAnnotationResult && excelAnnotationResult.annotated) {
      const note = excelAnnotationResult.inPlace
        ? `Matured FD row(s) were excluded from processing and marked with a red underline and Remark directly inside '${excelAnnotationResult.outFileName}'.`
        : `Matured FD row(s) were excluded from processing and marked in '${excelAnnotationResult.outFileName}' (downloaded separately).`;
      showShareConfirmModal("⚠️ Matured FD Rows Excluded", note);
    }
  });
}

function normalizeExcelDate(val) {
  const res = parseStrictUploadDate(val);
  return res.isValid ? res.iso : "";
}

function parseCsvData(csvText) {
  const lines = String(csvText || "").split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) {
    return { parsed: [], rowErrors: ["CSV file must contain a header row and at least one FD data row."] };
  }
  const rawHeaderNames = splitCsvLine(lines[0]).map(h => h.replace(/^"|"$/g, "").trim());
  const headers = rawHeaderNames.map(h => h.toUpperCase());

  const findCol = (...candidates) => {
    for (const c of candidates) {
      const idx = headers.findIndex(h => h === c || h.includes(c));
      if (idx >= 0) return idx;
    }
    return -1;
  };

  const cBank = findCol("COMPANY NAME", "BANK", "INSTITUTION", "COMPANY");
  const cAmt = findCol("AMOUNT", "PRINCIPAL");
  const cRate = findCol("INT %", "INTEREST RATE", "RATE", "INTEREST");
  const cStart = findCol("START DATE", "START");
  const cMat = findCol("MATURITY DATE", "MATURITY");
  const cType = findCol("TYPE");
  const cStatus = findCol("MATURITY STATUS", "STATUS");
  const cExistingFreq = findCol("INTEREST FREQUENCY", "CURRENT INTEREST FREQUENCY", "EXISTING INTEREST FREQUENCY");
  const cFreq = findCol("INTEREST PAYOUT FREQUENCY", "PAYOUT FREQUENCY", "FREQUENCY");
  const cMaxTenure = findCol("MAX TENURE", "MAXIMUM TENURE", "TENURE CAP");
  const holderCols = [1, 2, 3, 4, 5].map(num =>
    headers.findIndex(h => h === `HOLDER ${num} NAME` || h === `HOLDER ${num}` || h.includes(`HOLDER ${num}`))
  );
  const cLegacyHolder = findCol("DEPOSITOR NAME / JOINT NAME", "DEPOSITOR NAME", "JOINT NAME", "DEPOSIT FIRST NAME", "HOLDER", "NAME");

  const isFreshCsv = cAmt >= 0 && (
    rawHeaderNames.some(h => /FRESH\s*INVESTMENT/i.test(h)) ||
    (cBank < 0 && cRate < 0 && cStart < 0 && cMat < 0)
  );

  const missingCoreHeaders = [];
  if (isFreshCsv) {
    if (cAmt < 0) missingCoreHeaders.push("Enter Fresh Investment Amount (₹)");
  } else {
    if (cBank < 0) missingCoreHeaders.push("COMPANY NAME / BANK");
    if (cAmt < 0) missingCoreHeaders.push("AMOUNT");
    if (cRate < 0) missingCoreHeaders.push("INT %");
    if (cStart < 0) missingCoreHeaders.push("Start Date");
    if (cMat < 0) missingCoreHeaders.push("Maturity Date");
  }
  if (missingCoreHeaders.length > 0) {
    return {
      parsed: [],
      rowErrors: [`CSV Header Row #1: Missing required column header(s): ${missingCoreHeaders.join(", ")}.`]
    };
  }

  const todayIso = getTodayLocalIso();
  const parsed = [];
  const rowErrors = [];
  for (let i = 1; i < lines.length; i++) {
    const rowArr = splitCsvLine(lines[i]);
    const res = validateTabularUploadRow({
      sheetRowNumber: i + 1,
      rawHeaderNames,
      rowArr,
      colMap: { cBank, cAmt, cRate, cStart, cMat, cType, cStatus, cExistingFreq, cFreq, cMaxTenure, holderCols, cLegacyHolder },
      todayIso,
      fileLabel: "CSV Row",
      isFresh: isFreshCsv
    });
    if (res.skipQuietly) continue;
    if (!res.valid) {
      res.errors.forEach(err => rowErrors.push(err));
      continue;
    }
    parsed.push(res.record);
  }
  state.portfolio = parsed;
  return { parsed, rowErrors, isFresh: isFreshCsv };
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

function formatIsoToDdmmyyyy(val) {
  const str = String(val || "").trim();
  const iso = str.match(/^(\d{4})[-/](\d{2})[-/](\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const dmy = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) return str;
  return str;
}

function parseDdmmyyyyToIso(val) {
  const str = String(val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  let m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2}|\d{4})$/);
  if (!m) {
    m = str.match(/^(\d{2})(\d{2})(\d{2}|\d{4})$/);
  }
  if (!m) return "";
  const day = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  const yearRaw = m[3];
  const year = yearRaw.length === 2 ? parseInt("20" + yearRaw, 10) : parseInt(yearRaw, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) return "";
  const testDate = new Date(year, month - 1, day);
  if (testDate.getFullYear() !== year || testDate.getMonth() !== month - 1 || testDate.getDate() !== day) {
    return "";
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getNextDayIso(isoStr) {
  const m = String(isoStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const dt = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10) + 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function syncPairedDatePicker(textEl, isoVal) {
  const wrap = textEl ? textEl.closest(".manual-date-wrap") : null;
  const picker = wrap ? wrap.querySelector('input[type="date"]') : null;
  if (picker) {
    picker.value = isoVal && /^\d{4}-\d{2}-\d{2}$/.test(isoVal) ? isoVal : "";
  }
}

function syncRowMaturityPickerMin(tr, startIso) {
  if (!tr) return;
  const matPicker = tr.querySelector('input[data-date-picker="maturityDate"]');
  if (!matPicker) return;
  const tomorrowIso = getNextDayIso(getTodayLocalIso());
  const afterStart = startIso ? getNextDayIso(startIso) : "";
  matPicker.min = afterStart && afterStart > tomorrowIso ? afterStart : tomorrowIso;
}

function getManualHolderColCount() {
  return 5;
}

const MANUAL_COLUMN_META = {
  companyName: { colNum: 2, label: "Bank Name" },
  amount: { colNum: 3, label: "Amount (₹)" },
  interestRate: { colNum: 4, label: "Int %" },
  existingInterestFrequency: { colNum: 5, label: "Interest Frequency" },
  startDate: { colNum: 6, label: "FD Start Date" },
  maturityDate: { colNum: 7, label: "FD Maturity Date" },
  holder_0: { colNum: 8, label: "FD Holder's Name (Holder 1)" },
  holder_1: { colNum: 8, label: "FD Holder's Name (Holder 2)" },
  holder_2: { colNum: 8, label: "FD Holder's Name (Holder 3)" },
  holder_3: { colNum: 8, label: "FD Holder's Name (Holder 4)" },
  holder_4: { colNum: 8, label: "FD Holder's Name (Holder 5)" },
  payoutFrequency: { colNum: 9, label: "Interest Payout Frequency" },
  maxTenure: { colNum: 10, label: "Max Tenure (Optional)" }
};

function parseMaxTenureTextToParts(rawVal) {
  const txt = String(rawVal ?? "").trim();
  if (!txt) return { value: "", unit: "years" };
  const m = txt.match(/^(\d+(?:\.\d+)?)\s*(y|yr|yrs|year|years|m|mo|mos|month|months|d|day|days)?$/i);
  if (!m) return { value: "", unit: "years" };
  const num = parseFloat(m[1]);
  if (!Number.isFinite(num) || num <= 0) return { value: "", unit: "years" };
  const rawUnit = (m[2] || "").toLowerCase();
  if (rawUnit.startsWith("d")) return { value: num, unit: "days" };
  if (rawUnit.startsWith("m")) return { value: num, unit: "months" };
  if (rawUnit.startsWith("y")) return { value: num, unit: "years" };
  return { value: num, unit: num > 15 ? "days" : "years" };
}

function getRecordMaxTenureDays(item) {
  if (!item) return null;
  const raw = item.maxTenureValue;
  if (raw === "" || raw === null || raw === undefined) return null;
  const num = parseFloat(raw);
  if (!Number.isFinite(num) || num <= 0) return null;
  const unit = String(item.maxTenureUnit || "years").toLowerCase();
  if (unit === "days") return Math.max(7, Math.round(num));
  if (unit === "months") return Math.max(7, Math.round(num * (365 / 12)));
  return Math.max(7, Math.round(num * 365));
}

function formatMaxTenureShort(item) {
  if (!item) return "";
  const raw = item.maxTenureValue;
  if (raw === "" || raw === null || raw === undefined) return "";
  const num = parseFloat(raw);
  if (!Number.isFinite(num) || num <= 0) return "";
  const unit = String(item.maxTenureUnit || "years").toLowerCase();
  const label = unit === "days" ? (num === 1 ? "Day" : "Days") : (unit === "months" ? (num === 1 ? "Month" : "Months") : (num === 1 ? "Year" : "Years"));
  return `${num} ${label}`;
}

window.handleRowMaxTenureInput = function(idx, el) {
  const item = state.portfolio[idx];
  if (!item || !el) return;
  const raw = String(el.value || "").trim();
  if (raw === "") {
    item.maxTenureValue = "";
  } else {
    const num = parseFloat(raw);
    item.maxTenureValue = Number.isFinite(num) && num > 0 ? num : "";
  }
  syncManualRowFieldBorders(idx);
  validateAllRequired();
};

window.handleRowMaxTenureUnitChange = function(idx, el) {
  const item = state.portfolio[idx];
  if (!item || !el) return;
  item.maxTenureUnit = String(el.value || "years").toLowerCase();
  syncManualRowFieldBorders(idx);
  validateAllRequired();
};

function getManualColumnLabel(fieldKey) {
  if (fieldKey === "amount" && state.inputMode === "fresh") return "Enter Fresh Investment Amount (₹)";
  if (MANUAL_COLUMN_META[fieldKey]) return MANUAL_COLUMN_META[fieldKey].label;
  if (fieldKey && fieldKey.startsWith("holder_")) {
    const hNum = (parseInt(fieldKey.split("_")[1], 10) || 0) + 1;
    return `FD Holder's Name (Holder ${hNum})`;
  }
  return String(fieldKey || "Field");
}

let activeManualNavError = null;
const manualRowSuppressUntil = new Map();
const manualRowDebounceTimers = new Map();

function deferManualRowInlineError(rowIdx, delayMs = 2500) {
  if (typeof rowIdx !== "number" || Number.isNaN(rowIdx) || rowIdx < 0) return;
  const targetTs = Date.now() + Math.max(500, delayMs);
  manualRowSuppressUntil.set(rowIdx, targetTs);
  const existingTimer = manualRowDebounceTimers.get(rowIdx);
  if (existingTimer) clearTimeout(existingTimer);
  const timer = setTimeout(() => {
    manualRowDebounceTimers.delete(rowIdx);
    const deadline = manualRowSuppressUntil.get(rowIdx) || 0;
    if (Date.now() >= deadline) {
      manualRowSuppressUntil.delete(rowIdx);
      syncManualRowInlineErrors();
    }
  }, Math.max(500, delayMs) + 40);
  manualRowDebounceTimers.set(rowIdx, timer);
}

function formatRowIssueSummary(issues, rowNum) {
  const missingCols = issues.filter(i => i.kind === "missing").map(i => `Column "${i.colLabel}"`);
  const invalidDetails = issues.filter(i => i.kind !== "missing").map(i => i.message.replace(new RegExp(`^Row #${rowNum}, `), ""));
  const parts = [];
  if (invalidDetails.length > 0) parts.push(invalidDetails.join("; "));
  if (missingCols.length > 0) parts.push(`Missing ${missingCols.join(", ")}`);
  return parts.join(" | ");
}

function syncManualRowInlineErrors() {
  const todayIso = getTodayLocalIso();
  const list = state.portfolio || [];
  list.forEach((item, idx) => {
    const errTr = document.querySelector(`#manualTableBody tr[data-error-for-row="${idx}"]`);
    if (!errTr) return;
    const box = errTr.querySelector(".manual-row-error-inline");
    if (!box) return;

    const issues = getRecordValidationIssues(item, idx, { todayIso, isManual: true });
    const hasActiveForThisRow = Boolean(activeManualNavError && activeManualNavError.rowIdx === idx && activeManualNavError.message);
    const isDeferred = !hasActiveForThisRow && (manualRowSuppressUntil.get(idx) || 0) > Date.now();

    if ((issues.length === 0 && !hasActiveForThisRow) || isDeferred) {
      box.innerHTML = "";
      errTr.style.display = "none";
      return;
    }

    const rowNum = idx + 1;
    let html = "";
    if (hasActiveForThisRow) {
      html += `<div>${escapeHtml(activeManualNavError.message)}</div>`;
    }
    if (issues.length > 0) {
      const detail = formatRowIssueSummary(issues, rowNum);
      html += `<div${hasActiveForThisRow ? ' style="margin-top: 3px;"' : ""}>⚠️ Row #${rowNum} is incomplete/invalid (excluded from FDs Entered &amp; processing): ${escapeHtml(detail)}</div>`;
    }
    box.innerHTML = html;
    errTr.style.display = "table-row";
  });
}

function renderManualNavErrorBanner(_excludedRowSummaries = []) {
  // Keep detailed incomplete-row errors right below each offending row itself cleanly
  syncManualRowInlineErrors();
  const banner = document.getElementById("manualTabNavError");
  if (!banner) return;
  const hasUnboundActive = Boolean(activeManualNavError && activeManualNavError.message && (activeManualNavError.rowIdx === undefined || activeManualNavError.rowIdx === null || activeManualNavError.rowIdx < 0));
  if (hasUnboundActive) {
    banner.textContent = activeManualNavError.message;
    banner.style.display = "block";
  } else {
    banner.innerHTML = "";
    banner.style.display = "none";
  }
}

function showManualTabError(msg, el = null) {
  const rowTr = el ? el.closest("tr[data-row-idx]") : null;
  const parsedRowIdx = rowTr ? parseInt(rowTr.getAttribute("data-row-idx"), 10) : -1;
  if (!Number.isNaN(parsedRowIdx) && parsedRowIdx >= 0) {
    manualRowSuppressUntil.delete(parsedRowIdx);
  }
  activeManualNavError = {
    message: msg,
    rowIdx: Number.isNaN(parsedRowIdx) ? -1 : parsedRowIdx,
    fieldKey: el ? (el.getAttribute("data-field") || "") : ""
  };
  document.querySelectorAll("#manualEntryTable .input-tab-invalid").forEach(node => {
    node.classList.remove("input-tab-invalid");
  });
  if (el) {
    el.classList.add("input-tab-invalid");
    el.focus();
  }
  renderManualNavErrorBanner([]);
}

function clearManualTabError(el = null, deferMs = 2500) {
  activeManualNavError = null;
  if (el) {
    el.classList.remove("input-tab-invalid");
    const rowTr = el.closest ? el.closest("tr[data-row-idx]") : null;
    const rIdx = rowTr ? parseInt(rowTr.getAttribute("data-row-idx"), 10) : -1;
    if (!Number.isNaN(rIdx) && rIdx >= 0 && deferMs > 0) {
      deferManualRowInlineError(rIdx, deferMs);
    }
  }
  const banner = document.getElementById("manualTabNavError");
  if (banner) {
    banner.innerHTML = "";
    banner.style.display = "none";
  }
}

function getManualFieldValidState(idx, fieldKey, item = state.portfolio[idx]) {
  if (!item) return false;
  const isFresh = Boolean(item.isFreshDeposit) || state.inputMode === "fresh";
  const todayIso = getTodayLocalIso();

  if (fieldKey === "companyName") {
    return isFresh ? true : Boolean(String(item.companyName || "").trim());
  }
  if (fieldKey === "amount") {
    const num = Number(item.amount);
    return item.amount !== "" && item.amount !== null && item.amount !== undefined && Number.isFinite(num) && num > 0;
  }
  if (fieldKey === "interestRate") {
    if (isFresh) return true;
    const rate = Number(item.interestRate);
    return item.interestRate !== "" && item.interestRate !== null && item.interestRate !== undefined && Number.isFinite(rate) && rate > 0 && rate <= 25;
  }
  if (fieldKey === "existingInterestFrequency") {
    return isFresh ? true : Boolean(normalizePayoutFrequency(item.existingInterestFrequency));
  }
  if (fieldKey === "startDate") {
    if (isFresh) return true;
    const iso = String(item.startDate || "").trim();
    const disp = item.startDateDisplay !== undefined ? String(item.startDateDisplay).trim() : formatIsoToDdmmyyyy(iso);
    if (!iso || !isStrictIsoDate(iso) || iso > todayIso) return false;
    if (disp && parseDdmmyyyyToIso(disp) !== iso) return false;
    return true;
  }
  if (fieldKey === "maturityDate") {
    if (isFresh) return true;
    const iso = String(item.maturityDate || "").trim();
    const disp = item.maturityDateDisplay !== undefined ? String(item.maturityDateDisplay).trim() : formatIsoToDdmmyyyy(iso);
    if (!iso || !isStrictIsoDate(iso) || iso <= todayIso) return false;
    if (disp && parseDdmmyyyyToIso(disp) !== iso) return false;
    const startIso = String(item.startDate || "").trim();
    if (startIso && isStrictIsoDate(startIso) && iso <= startIso) return false;
    return true;
  }
  if (fieldKey && fieldKey.startsWith("holder_")) {
    const hIdx = parseInt(fieldKey.split("_")[1], 10);
    if (Number.isNaN(hIdx)) return false;
    const holders = Array.isArray(item.holders)
      ? item.holders
      : (item.depositFirstName ? [String(item.depositFirstName).trim()] : [""]);
    for (let p = 0; p < hIdx; p++) {
      if (!isValidHolderName(holders[p])) return false;
    }
    return isValidHolderName(holders[hIdx]);
  }
  if (fieldKey === "payoutFrequency") {
    return Boolean(normalizePayoutFrequency(item.payoutFrequency));
  }
  if (fieldKey === "maxTenure") {
    return true; // Optional field
  }
  return false;
}

function syncManualRowFieldBorders(idx) {
  const tr = document.querySelector(`#manualTableBody tr[data-row-idx="${idx}"]`);
  const item = state.portfolio[idx];
  if (!tr || !item) return;
  tr.querySelectorAll("[data-field]").forEach(ctrl => {
    const fieldKey = ctrl.getAttribute("data-field");
    if (!fieldKey) return;
    const isOk = getManualFieldValidState(idx, fieldKey, item);
    ctrl.classList.toggle("manual-field-valid", isOk);
    ctrl.classList.toggle("manual-field-pending", !isOk);
    const dateWrap = ctrl.closest(".manual-date-wrap");
    if (dateWrap) {
      dateWrap.classList.toggle("is-valid", isOk);
      dateWrap.classList.toggle("is-pending", !isOk);
    }
  });
}

function getRecordValidationIssues(item, idx, options = {}) {
  const rowNum = (item && item.rowNumber && options.useItemRowNumber) ? item.rowNumber : (idx + 1);
  const rowPrefix = options.rowLabelPrefix || "Row";
  const todayIso = options.todayIso || getTodayLocalIso();
  const todayDmy = formatIsoToDdmmyyyy(todayIso);
  const issues = [];

  if (!item || typeof item !== "object") {
    issues.push({
      rowNum,
      fieldKey: "companyName",
      colLabel: "Row Data",
      kind: "invalid",
      message: `${rowPrefix} #${rowNum}: Invalid empty record.`
    });
    return issues;
  }

  const colTxt = (fieldKey) => `Column "${getManualColumnLabel(fieldKey)}"`;
  const isFresh = Boolean(item.isFreshDeposit) || state.inputMode === "fresh";

  if (!isFresh) {
    const company = String(item.companyName || "").trim();
    if (!company) {
      issues.push({
        rowNum,
        fieldKey: "companyName",
        colLabel: getManualColumnLabel("companyName"),
        kind: "missing",
        message: `${rowPrefix} #${rowNum}, ${colTxt("companyName")}: Select or enter a Bank Name.`
      });
    }
  }

  const amtNum = Number(item.amount);
  if (item.amount === "" || item.amount === null || item.amount === undefined) {
    issues.push({
      rowNum,
      fieldKey: "amount",
      colLabel: getManualColumnLabel("amount"),
      kind: "missing",
      message: `${rowPrefix} #${rowNum}, ${colTxt("amount")}: Enter ${isFresh ? "Fresh Investment Amount" : "FD Amount"} (₹ greater than 0).`
    });
  } else if (!Number.isFinite(amtNum) || amtNum <= 0) {
    issues.push({
      rowNum,
      fieldKey: "amount",
      colLabel: getManualColumnLabel("amount"),
      kind: "invalid",
      message: `${rowPrefix} #${rowNum}, ${colTxt("amount")}: ${isFresh ? "Fresh Investment Amount" : "FD Amount"} must be greater than 0.`
    });
  }

  if (!isFresh) {
    const rateNum = Number(item.interestRate);
    if (item.interestRate === "" || item.interestRate === null || item.interestRate === undefined) {
      issues.push({
        rowNum,
        fieldKey: "interestRate",
        colLabel: getManualColumnLabel("interestRate"),
        kind: "missing",
        message: `${rowPrefix} #${rowNum}, ${colTxt("interestRate")}: Enter Interest Rate % (0.01–25).`
      });
    } else if (!Number.isFinite(rateNum) || rateNum <= 0 || rateNum > 25) {
      issues.push({
        rowNum,
        fieldKey: "interestRate",
        colLabel: getManualColumnLabel("interestRate"),
        kind: "invalid",
        message: `${rowPrefix} #${rowNum}, ${colTxt("interestRate")}: Interest Rate % must be between 0.01 and 25.`
      });
    }

    if (!normalizePayoutFrequency(item.existingInterestFrequency)) {
      issues.push({
        rowNum,
        fieldKey: "existingInterestFrequency",
        colLabel: getManualColumnLabel("existingInterestFrequency"),
        kind: "missing",
        message: `${rowPrefix} #${rowNum}, ${colTxt("existingInterestFrequency")}: Select Interest Frequency.`
      });
    }

    const startIso = String(item.startDate || "").trim();
    const startDisp = item.startDateDisplay !== undefined ? String(item.startDateDisplay).trim() : "";
    if (!startIso && !startDisp) {
      issues.push({
        rowNum,
        fieldKey: "startDate",
        colLabel: getManualColumnLabel("startDate"),
        kind: "missing",
        message: `${rowPrefix} #${rowNum}, ${colTxt("startDate")}: Enter valid FD Start Date (DD/MM/YYYY).`
      });
    } else if (!isStrictIsoDate(startIso) || (startDisp && parseDdmmyyyyToIso(startDisp) !== startIso)) {
      issues.push({
        rowNum,
        fieldKey: "startDate",
        colLabel: getManualColumnLabel("startDate"),
        kind: "invalid",
        message: `${rowPrefix} #${rowNum}, ${colTxt("startDate")}: Invalid calendar Start Date (expected DD/MM/YYYY).`
      });
    } else if (startIso > todayIso) {
      issues.push({
        rowNum,
        fieldKey: "startDate",
        colLabel: getManualColumnLabel("startDate"),
        kind: "invalid",
        message: `${rowPrefix} #${rowNum}, ${colTxt("startDate")}: Start Date cannot be after today (${todayDmy}).`
      });
    }

    const matIso = String(item.maturityDate || "").trim();
    const matDisp = item.maturityDateDisplay !== undefined ? String(item.maturityDateDisplay).trim() : "";
    if (!matIso && !matDisp) {
      issues.push({
        rowNum,
        fieldKey: "maturityDate",
        colLabel: getManualColumnLabel("maturityDate"),
        kind: "missing",
        message: `${rowPrefix} #${rowNum}, ${colTxt("maturityDate")}: Enter valid FD Maturity Date (DD/MM/YYYY).`
      });
    } else if (!isStrictIsoDate(matIso) || (matDisp && parseDdmmyyyyToIso(matDisp) !== matIso)) {
      issues.push({
        rowNum,
        fieldKey: "maturityDate",
        colLabel: getManualColumnLabel("maturityDate"),
        kind: "invalid",
        message: `${rowPrefix} #${rowNum}, ${colTxt("maturityDate")}: Invalid calendar Maturity Date (expected DD/MM/YYYY).`
      });
    } else {
      if (matIso <= todayIso) {
        issues.push({
          rowNum,
          fieldKey: "maturityDate",
          colLabel: getManualColumnLabel("maturityDate"),
          kind: "invalid",
          message: `${rowPrefix} #${rowNum}, ${colTxt("maturityDate")}: FD is already matured (${formatIsoToDdmmyyyy(matIso)}) — only running FDs are processed.`
        });
      }
      if (isStrictIsoDate(startIso) && matIso <= startIso) {
        issues.push({
          rowNum,
          fieldKey: "maturityDate",
          colLabel: getManualColumnLabel("maturityDate"),
          kind: "invalid",
          message: `${rowPrefix} #${rowNum}, ${colTxt("maturityDate")}: Maturity Date must be after Start Date.`
        });
      }
    }
  }

  const holderMax = getManualHolderColCount();
  const rowHolders = Array.isArray(item.holders)
    ? item.holders
    : (item.depositFirstName ? [String(item.depositFirstName).trim()] : []);
  const h1Err = getHolderNameValidationError(0, rowHolders[0] || "");
  if (h1Err) {
    const h1Missing = !String(rowHolders[0] || "").trim();
    issues.push({
      rowNum,
      fieldKey: "holder_0",
      colLabel: getManualColumnLabel("holder_0"),
      kind: h1Missing ? "missing" : "invalid",
      message: `${rowPrefix} #${rowNum}, ${colTxt("holder_0")}: ${h1Err}`
    });
  }
  const seqCheck = evaluateSequentialHolders(rowHolders, holderMax);
  if (seqCheck.seqError && String(rowHolders[0] || "").trim() !== "") {
    const badHIdx = Math.max(0, seqCheck.firstBlankIdx >= 0 ? seqCheck.firstBlankIdx : 1);
    issues.push({
      rowNum,
      fieldKey: `holder_${badHIdx}`,
      colLabel: getManualColumnLabel(`holder_${badHIdx}`),
      kind: "invalid",
      message: `${rowPrefix} #${rowNum}, ${colTxt(`holder_${badHIdx}`)}: ${seqCheck.seqError}`
    });
  }
  for (let h = 1; h < Math.min(rowHolders.length, holderMax); h++) {
    const hv = String(rowHolders[h] || "").trim();
    if (!hv) continue;
    const hErr = getHolderNameValidationError(h, hv);
    if (hErr) {
      issues.push({
        rowNum,
        fieldKey: `holder_${h}`,
        colLabel: getManualColumnLabel(`holder_${h}`),
        kind: "invalid",
        message: `${rowPrefix} #${rowNum}, ${colTxt(`holder_${h}`)}: ${hErr}`
      });
    }
  }

  if (!normalizePayoutFrequency(item.payoutFrequency)) {
    issues.push({
      rowNum,
      fieldKey: "payoutFrequency",
      colLabel: getManualColumnLabel("payoutFrequency"),
      kind: "missing",
      message: `${rowPrefix} #${rowNum}, ${colTxt("payoutFrequency")}: Select Interest Payout Frequency.`
    });
  }

  return issues;
}

function getManualRowErrorSummaries() {
  const todayIso = getTodayLocalIso();
  const summaries = [];
  (state.portfolio || []).forEach((item, idx) => {
    const issues = getRecordValidationIssues(item, idx, { todayIso, isManual: true });
    if (issues.length === 0) return;
    const rowNum = idx + 1;
    const missingCols = issues.filter(i => i.kind === "missing").map(i => `Column "${i.colLabel}"`);
    const invalidDetails = issues.filter(i => i.kind !== "missing").map(i => i.message.replace(new RegExp(`^Row #${rowNum}, `), ""));
    const parts = [];
    if (invalidDetails.length > 0) parts.push(invalidDetails.join("; "));
    if (missingCols.length > 0) parts.push(`Missing ${missingCols.join(", ")}`);
    summaries.push(`Row #${rowNum} — ${parts.join(" | ")}`);
  });
  return summaries;
}

function isProcessableRecord(item, idx = 0, todayIso = getTodayLocalIso()) {
  if (!item || typeof item !== "object") return false;
  return getRecordValidationIssues(item, idx, { todayIso, isManual: state.inputMode === "manual" || state.inputMode === "fresh" }).length === 0;
}

function getProcessablePortfolio() {
  const todayIso = getTodayLocalIso();
  return (state.portfolio || []).filter((item, idx) => isProcessableRecord(item, idx, todayIso));
}

function validateManualFieldValue(idx, fieldKey, rawVal, item = state.portfolio[idx]) {
  const rowNum = idx + 1;
  const colLabel = getManualColumnLabel(fieldKey);
  const loc = `⚠️ Row #${rowNum}, Column "${colLabel}"`;
  const todayIso = getTodayLocalIso();
  const todayDmy = formatIsoToDdmmyyyy(todayIso);
  const valStr = String(rawVal ?? "").trim();

  if (fieldKey === "companyName") {
    if (!valStr) {
      return `${loc}: Select a Bank Name before moving on.`;
    }
  } else if (fieldKey === "amount") {
    const cleanNum = parseFloat(valStr.replace(/[₹,\s]/g, "")) || 0;
    if (!valStr || cleanNum <= 0) {
      return `${loc}: Enter a valid ${state.inputMode === "fresh" ? "Fresh Investment Amount" : "FD Amount"} (₹ greater than 0) before moving on.`;
    }
  } else if (fieldKey === "interestRate") {
    const rateNum = parseFloat(valStr);
    if (!valStr || isNaN(rateNum) || rateNum <= 0 || rateNum > 25) {
      return `${loc}: Enter a valid Interest Rate % (0.01–25) before moving on.`;
    }
  } else if (fieldKey === "existingInterestFrequency") {
    if (!normalizePayoutFrequency(valStr)) {
      return `${loc}: Select an Interest Frequency for the existing FD before moving on.`;
    }
  } else if (fieldKey === "startDate") {
    const iso = parseDdmmyyyyToIso(valStr) || (/^\d{4}-\d{2}-\d{2}$/.test(valStr) ? valStr : "");
    if (!valStr || !iso || !isStrictIsoDate(iso)) {
      return `${loc}: Enter a valid FD Start Date (DD/MM/YYYY) before moving on.`;
    }
    if (iso > todayIso) {
      return `${loc}: Start Date must be on or before today (${todayDmy}) before moving on.`;
    }
  } else if (fieldKey === "maturityDate") {
    const iso = parseDdmmyyyyToIso(valStr) || (/^\d{4}-\d{2}-\d{2}$/.test(valStr) ? valStr : "");
    if (!valStr || !iso || !isStrictIsoDate(iso)) {
      return `${loc}: Enter a valid FD Maturity Date (DD/MM/YYYY) before moving on.`;
    }
    if (iso <= todayIso) {
      return `${loc}: FD Maturity Date must be after today (${todayDmy}) — only running FDs are accepted.`;
    }
    const startIso = item && item.startDate ? item.startDate : "";
    if (startIso && new Date(iso) <= new Date(startIso)) {
      return `${loc}: Maturity Date must be strictly after Start Date before moving on.`;
    }
  } else if (fieldKey && fieldKey.startsWith("holder_")) {
    const hIdx = parseInt(fieldKey.split("_")[1], 10);
    if (!Number.isNaN(hIdx)) {
      const holders = item && Array.isArray(item.holders) ? item.holders : [];
      if (hIdx > 0 && valStr !== "") {
        for (let p = 0; p < hIdx; p++) {
          if (!isValidHolderName(holders[p])) {
            return `⚠️ Row #${rowNum}, Column "${getManualColumnLabel(`holder_${p}`)}": Enter a valid Holder ${p + 1} Name (min 2 letters; letters and spaces only) before Holder ${hIdx + 1} Name.`;
          }
        }
      }
      const nameErr = getHolderNameValidationError(hIdx, rawVal);
      if (nameErr && (hIdx === 0 || rawVal !== "")) {
        return `${loc}: ${nameErr}`;
      }
    }
  } else if (fieldKey === "payoutFrequency") {
    if (!normalizePayoutFrequency(valStr)) {
      return `${loc}: Select an Interest Payout Frequency before moving on.`;
    }
  }
  return "";
}

function getFirstManualRowError(idx) {
  const item = state.portfolio[idx];
  if (!item) return null;
  const startRaw = item.startDateDisplay || item.startDate || "";
  const matRaw = item.maturityDateDisplay || item.maturityDate || "";
  const holders = Array.isArray(item.holders)
    ? item.holders
    : (item.depositFirstName ? [String(item.depositFirstName).trim()] : []);

  const isFresh = Boolean(item && item.isFreshDeposit) || state.inputMode === "fresh";
  const checks = isFresh
    ? [
        ["amount", item.amount],
        ["holder_0", holders[0] || item.depositFirstName || ""],
        ["payoutFrequency", item.payoutFrequency || ""]
      ]
    : [
        ["companyName", item.companyName],
        ["amount", item.amount],
        ["interestRate", item.interestRate],
        ["existingInterestFrequency", item.existingInterestFrequency || ""],
        ["startDate", startRaw],
        ["maturityDate", matRaw],
        ["holder_0", holders[0] || item.depositFirstName || ""],
        ["payoutFrequency", item.payoutFrequency || ""]
      ];

  for (const [fieldKey, val] of checks) {
    const msg = validateManualFieldValue(idx, fieldKey, val, item);
    if (msg) {
      return { fieldKey, message: msg.replace("before moving on.", "before adding a new row.") };
    }
  }

  const seq = evaluateSequentialHolders(holders, getManualHolderColCount());
  if (seq.seqError) {
    const fk = `holder_${Math.max(0, seq.firstBlankIdx)}`;
    return {
      fieldKey: fk,
      message: `⚠️ Row #${idx + 1}, Column "${getManualColumnLabel(fk)}": ${seq.seqError}`
    };
  }
  return null;
}

window.scrollAndFocusHolderAccount = function(tr, opts = {}) {
  if (!tr) return;
  const holderInput = tr.querySelector('input[data-field="holder_0"], input[data-holder-idx="0"]');
  if (!holderInput) return;
  const shouldFocus = opts.focus !== false && !holderInput.disabled;
  const focusDelay = opts.fromPicker ? 180 : 120;
  const holderTd = holderInput.closest("td") || holderInput;
  const scrollWrap = tr.closest(".table-responsive");

  const runScroll = () => {
    if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
      const maxLeft = Math.max(0, scrollWrap.scrollWidth - scrollWrap.clientWidth);
      const wrapRect = scrollWrap.getBoundingClientRect();
      const cellRect = holderTd.getBoundingClientRect();
      const computedLeft = scrollWrap.scrollLeft + (cellRect.left - wrapRect.left) - 16;
      const targetLeft = Math.min(maxLeft, Math.max(0, Math.round(computedLeft)));
      const beforeLeft = scrollWrap.scrollLeft;
      if (Math.abs(targetLeft - beforeLeft) > 4) {
        try {
          scrollWrap.scrollTo({ left: targetLeft, behavior: "smooth" });
        } catch (_) {
          scrollWrap.scrollLeft = targetLeft;
        }
        setTimeout(() => {
          if (Math.abs(scrollWrap.scrollLeft - beforeLeft) < 2 && Math.abs(targetLeft - beforeLeft) > 8) {
            scrollWrap.scrollLeft = targetLeft;
          }
        }, 320);
      }
    } else if (typeof holderTd.scrollIntoView === "function") {
      holderTd.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "end" });
    }
  };

  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => requestAnimationFrame(runScroll));
  } else {
    runScroll();
  }

  if (shouldFocus) {
    setTimeout(() => {
      try {
        holderInput.focus({ preventScroll: true });
      } catch (_) {
        holderInput.focus();
      }
    }, focusDelay);
  }
};

window.handleManualCellKeydown = function(ev, idx, fieldKey, el) {
  if (!ev) return;
  if (ev.key === "Enter" && (fieldKey === "startDate" || fieldKey === "maturityDate")) {
    window.handleMaskedDateBlur(idx, fieldKey, el);
    const tr = el ? el.closest("tr") : null;
    const item = state.portfolio[idx];
    if (fieldKey === "startDate" && item && item.startDate && el && !el.classList.contains("input-date-error")) {
      const matInput = tr ? tr.querySelector('input[data-field="maturityDate"]') : null;
      if (matInput) matInput.focus();
    } else if (fieldKey === "maturityDate" && item && item.maturityDate && el && !el.classList.contains("input-date-error")) {
      window.scrollAndFocusHolderAccount(tr);
    }
    return;
  }
  if (ev.key !== "Tab" || ev.shiftKey) return;
  const item = state.portfolio[idx];
  if (!item) return;
  if (fieldKey === "startDate" || fieldKey === "maturityDate") {
    window.handleMaskedDateBlur(idx, fieldKey, el);
  }
  const msg = validateManualFieldValue(idx, fieldKey, el.value, item);
  if (msg) {
    ev.preventDefault();
    showManualTabError(msg, el);
    return;
  }
  clearManualTabError(el);
  if (fieldKey === "maturityDate") {
    ev.preventDefault();
    window.scrollAndFocusHolderAccount(el ? el.closest("tr") : null);
  }
};

function getRowAllHoldersValid(holders) {
  if (!Array.isArray(holders) || holders.length === 0) return false;
  for (let i = 0; i < holders.length; i++) {
    if (!isValidHolderName(holders[i])) return false;
  }
  return true;
}

window.handleRowHolderInput = function(idx, holderIdx, el) {
  const item = state.portfolio[idx];
  if (!item) return;
  if (!Array.isArray(item.holders)) item.holders = [""];
  const rawVal = String(el.value || "");
  const val = formatHolderNameSentenceCase(rawVal, false);
  if (val !== rawVal) {
    const selStart = el.selectionStart;
    const selEnd = el.selectionEnd;
    el.value = val;
    if (typeof selStart === "number" && typeof selEnd === "number") {
      try { el.setSelectionRange(selStart, selEnd); } catch (_) {}
    }
  }

  if (holderIdx > 0 && val.trim() !== "") {
    for (let p = 0; p < holderIdx; p++) {
      if (!isValidHolderName(item.holders[p])) {
        el.value = "";
        item.holders[holderIdx] = "";
        syncManualRowFieldBorders(idx);
        showManualTabError(`⚠️ Row #${idx + 1}, Column "${getManualColumnLabel(`holder_${p}`)}": Enter a valid Holder ${p + 1} Name (min 2 letters; letters and spaces only) before Holder ${holderIdx + 1} Name.`, el);
        return;
      }
    }
  }

  item.holders[holderIdx] = val;
  if (holderIdx === 0) item.depositFirstName = formatHolderNameSentenceCase(val, true);

  const trimmed = val.trim();
  const hasBadChars = trimmed.length > 0 && !/^[A-Za-z ]+$/.test(trimmed);
  const spaceOnly = val.length > 0 && trimmed.length === 0;
  if (hasBadChars || spaceOnly) {
    const errMsg = getHolderNameValidationError(holderIdx, val);
    showManualTabError(`⚠️ Row #${idx + 1}, Column "${getManualColumnLabel(`holder_${holderIdx}`)}": ${errMsg}`, el);
  } else {
    clearManualTabError(el);
  }

  // Sync sequential lock states & "+ Add Holder" button in-place without losing focus
  const tr = el.closest("tr");
  if (tr) {
    const holderCount = item.holders.length;
    for (let h = 1; h < holderCount; h++) {
      const nextInp = tr.querySelector(`input[data-holder-idx="${h}"]`);
      if (!nextInp) continue;
      let prevAllValid = true;
      for (let p = 0; p < h; p++) {
        if (!isValidHolderName(item.holders[p])) {
          prevAllValid = false;
          break;
        }
      }
      const nextVal = String(item.holders[h] || "");
      const locked = !prevAllValid && nextVal.trim() === "";
      nextInp.disabled = locked;
      nextInp.classList.toggle("holder-locked-input", locked);
      nextInp.placeholder = locked ? `Valid Holder ${h} first (min 2 letters)` : `Holder ${h + 1} name (min 2 letters)`;
    }
    const addBtn = tr.querySelector(".btn-add-holder");
    if (addBtn) {
      const canAdd = holderCount < 5 && getRowAllHoldersValid(item.holders);
      addBtn.disabled = !canAdd;
      addBtn.title = canAdd
        ? `Add Holder ${holderCount + 1}`
        : `Enter a valid Holder ${holderCount} Name first (min 2 letters; letters and spaces only)`;
    }
  }

  syncManualRowFieldBorders(idx);
  updateStrategyHints();
  updatePortfolioStats();
  validateAllRequired();
};

window.handleRowHolderBlur = function(idx, holderIdx, el) {
  const item = state.portfolio[idx];
  if (!item || !Array.isArray(item.holders)) return;
  const cleaned = formatHolderNameSentenceCase(el.value, true);
  if (el.value !== cleaned) el.value = cleaned;
  item.holders[holderIdx] = cleaned;
  if (holderIdx === 0) item.depositFirstName = cleaned;
  const errMsg = getHolderNameValidationError(holderIdx, cleaned);
  if (errMsg && (cleaned.length > 0 || holderIdx === 0)) {
    el.classList.add("input-tab-invalid");
  } else {
    el.classList.remove("input-tab-invalid");
  }
  syncManualRowFieldBorders(idx);
  updatePortfolioStats();
  validateAllRequired();
};

window.handleAddRowHolder = function(idx) {
  const item = state.portfolio[idx];
  if (!item) return;
  if (!Array.isArray(item.holders) || item.holders.length === 0) {
    item.holders = item.depositFirstName ? [String(item.depositFirstName).trim()] : [""];
  }
  if (item.holders.length >= 5) return;
  const lastIdx = item.holders.length - 1;
  if (!getRowAllHoldersValid(item.holders)) {
    const tr = document.querySelector(`#manualTableBody tr[data-row-idx="${idx}"]`);
    const lastInp = tr ? tr.querySelector(`input[data-holder-idx="${lastIdx}"]`) : null;
    const err = getHolderNameValidationError(lastIdx, item.holders[lastIdx]) || `Enter a valid Holder ${lastIdx + 1} Name (min 2 letters; letters and spaces only) first.`;
    showManualTabError(`⚠️ Row #${idx + 1}: ${err}`, lastInp);
    if (lastInp) lastInp.focus();
    return;
  }
  item.holders.push("");
  renderManualTable();
  const newTr = document.querySelector(`#manualTableBody tr[data-row-idx="${idx}"]`);
  const newInp = newTr ? newTr.querySelector(`input[data-holder-idx="${item.holders.length - 1}"]`) : null;
  if (newInp) newInp.focus();
};

window.handleRemoveRowHolder = function(idx, holderIdx) {
  const item = state.portfolio[idx];
  if (!item || !Array.isArray(item.holders) || holderIdx <= 0) return;
  item.holders.splice(holderIdx, 1);
  if (item.holders.length === 0) item.holders = [""];
  item.depositFirstName = String(item.holders[0] || "").trim();
  renderManualTable();
  updateStrategyHints();
  updatePortfolioStats();
  validateAllRequired();
};

function renderManualTable() {
  const thead = document.getElementById("manualTableHead");
  const tbody = document.getElementById("manualTableBody");
  if (!tbody) return;

  const isFreshMode = state.inputMode === "fresh";
  if (thead) {
    if (isFreshMode) {
      thead.innerHTML = `
        <tr>
          <th rowspan="2" style="width: 40px;">#</th>
          <th colspan="1" class="th-group-current th-group-divider">Fresh Fixed Deposit (New Capital)</th>
          <th colspan="3" class="th-group-new">Processed New FD (Splitting Logic &amp; Payout)</th>
          <th rowspan="2" style="width: 45px;"></th>
        </tr>
        <tr>
          <th class="th-sub-current th-group-divider" style="min-width: 245px; width: 265px;">Enter Fresh Investment Amount (₹)<span class="th-subhint">(new funds available to invest)</span></th>
          <th class="holder-col-th th-sub-new" style="min-width: 245px; width: 265px;">Holder Names (1–5) <span class="req">*</span><span class="th-subhint">(min 2 letters; click + Add Holder)</span></th>
          <th class="th-sub-new" style="min-width: 195px; width: 205px;">Interest Payout Frequency <span class="req">*</span></th>
          <th class="th-sub-new" style="min-width: 175px; width: 185px;">Max Tenure (Optional)<span class="th-subhint">(leave blank for best split)</span></th>
        </tr>
      `;
    } else {
      thead.innerHTML = `
        <tr>
          <th rowspan="2" style="width: 40px;">#</th>
          <th colspan="6" class="th-group-current th-group-divider">Current FD (Existing Deposit Details)</th>
          <th colspan="3" class="th-group-new">Processed New FD (Splitting Logic &amp; Payout)</th>
          <th rowspan="2" style="width: 45px;"></th>
        </tr>
        <tr>
          <th class="th-sub-current" style="min-width: 225px; width: 235px;" data-i18n="thBank">Bank Name<span class="th-subhint">(where you currently hold your FD)</span></th>
          <th class="th-sub-current" style="min-width: 185px; width: 195px;" data-i18n="thAmount">Amount (₹)<span class="th-subhint">(how much FD you are holding)</span></th>
          <th class="th-sub-current" style="min-width: 145px; width: 155px;" data-i18n="thInt">Int %<span class="th-subhint">(annual FD rate %)</span></th>
          <th class="th-sub-current" style="min-width: 195px; width: 205px;">Interest Frequency <span class="req">*</span></th>
          <th class="th-sub-current" style="min-width: 170px; width: 175px;" data-i18n="thStart">FD Start Date</th>
          <th class="th-sub-current th-group-divider" style="min-width: 170px; width: 175px;" data-i18n="thMat">FD Maturity Date</th>
          <th class="holder-col-th th-sub-new" style="min-width: 245px; width: 265px;">Holder Names (1–5) <span class="req">*</span><span class="th-subhint">(min 2 letters; click + Add Holder)</span></th>
          <th class="th-sub-new" style="min-width: 195px; width: 205px;">Interest Payout Frequency <span class="req">*</span></th>
          <th class="th-sub-new" style="min-width: 175px; width: 185px;">Max Tenure (Optional)<span class="th-subhint">(leave blank for best split)</span></th>
        </tr>
      `;
    }
  }

  tbody.innerHTML = "";
  const totalCols = isFreshMode ? 6 : 11;

  if (!state.portfolio || state.portfolio.length === 0) {
    const emptyTr = document.createElement("tr");
    emptyTr.innerHTML = `<td colspan="${totalCols}" style="text-align: center; padding: 22px 16px; color: #475569; font-weight: 600;">${isFreshMode
      ? "No fresh investment amounts added yet. Click <strong>➕ Add New Row</strong> above to enter your fresh investment amount."
      : "No FDs added yet. Click <strong>➕ Add New Row</strong> above to add your first FD."}</td>`;
    tbody.appendChild(emptyTr);
    validateAllRequired();
    return;
  }

  const todayIso = getTodayLocalIso();
  const tomorrowIso = getNextDayIso(todayIso);
  const todayDmy = formatIsoToDdmmyyyy(todayIso);
  state.portfolio.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.setAttribute("data-row-idx", String(index));

    const amtVal = (item.amount !== undefined && item.amount !== null && item.amount !== "") ? item.amount : "";
    const amtFormatted = amtVal !== "" ? formatIndianComma(amtVal) : "";
    const intVal = (item.interestRate !== undefined && item.interestRate !== null && item.interestRate !== "") ? item.interestRate : "";
    const startDisplay = item.startDateDisplay !== undefined ? item.startDateDisplay : formatIsoToDdmmyyyy(item.startDate || "");
    const matDisplay = item.maturityDateDisplay !== undefined ? item.maturityDateDisplay : formatIsoToDdmmyyyy(item.maturityDate || "");
    const startIso = item.startDate && /^\d{4}-\d{2}-\d{2}$/.test(item.startDate) ? item.startDate : "";
    const matIso = item.maturityDate && /^\d{4}-\d{2}-\d{2}$/.test(item.maturityDate) ? item.maturityDate : "";
    const startNextIso = startIso ? getNextDayIso(startIso) : "";
    const matMinIso = startNextIso && startNextIso > tomorrowIso ? startNextIso : tomorrowIso;

    const hasInvalidStartFormat = Boolean(startDisplay && (startDisplay.length === 10 || startDisplay.length === 8) && !parseDdmmyyyyToIso(startDisplay));
    const hasFutureStartDate = Boolean(item.startDate && item.startDate > todayIso);
    const hasStartError = hasInvalidStartFormat || hasFutureStartDate;

    const hasInvalidMatFormat = Boolean(matDisplay && (matDisplay.length === 10 || matDisplay.length === 8) && !parseDdmmyyyyToIso(matDisplay));
    const hasPastOrTodayMaturity = Boolean(item.maturityDate && item.maturityDate <= todayIso);
    const hasDateMismatch = Boolean(item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate));
    const hasMatError = hasInvalidMatFormat || hasPastOrTodayMaturity || hasDateMismatch;

    let startErrHtml = "";
    if (hasInvalidStartFormat) startErrHtml = `<div class="date-error-msg">⚠️ Invalid calendar date (DD/MM/YYYY)</div>`;
    else if (hasFutureStartDate) startErrHtml = `<div class="date-error-msg">⚠️ Must be &le; Today (${todayDmy})</div>`;

    let matErrHtml = "";
    if (hasInvalidMatFormat) matErrHtml = `<div class="date-error-msg">⚠️ Invalid calendar date (DD/MM/YYYY)</div>`;
    else if (hasDateMismatch) matErrHtml = `<div class="date-error-msg">⚠️ Must be after Start Date</div>`;
    else if (hasPastOrTodayMaturity) matErrHtml = `<div class="date-error-msg">⚠️ FD is already matured (must be &gt; Today)</div>`;

    if (!Array.isArray(item.holders) || item.holders.length === 0) {
      item.holders = item.depositFirstName ? [String(item.depositFirstName).trim()] : [""];
    }
    if (item.holders.length > 5) item.holders = item.holders.slice(0, 5);
    let holderStackItemsHtml = "";
    for (let h = 0; h < item.holders.length; h++) {
      const hVal = formatHolderNameSentenceCase(String(item.holders[h] || ""), false);
      if (item.holders[h] !== hVal) item.holders[h] = hVal;
      let prevAllValid = true;
      for (let p = 0; p < h; p++) {
        if (!isValidHolderName(item.holders[p])) {
          prevAllValid = false;
          break;
        }
      }
      const isLocked = h > 0 && !prevAllValid && hVal.trim() === "";
      const placeholder = h === 0
        ? "Holder 1 full name (min 2 letters)"
        : (isLocked ? `Valid Holder ${h} first (min 2 letters)` : `Holder ${h + 1} name (min 2 letters)`);
      const removeBtnHtml = h > 0
        ? `<button type="button" class="holder-stack-remove" title="Remove Holder ${h + 1}" onclick="handleRemoveRowHolder(${index}, ${h})">×</button>`
        : "";
      holderStackItemsHtml += `
        <div class="holder-stack-item">
          <span class="holder-stack-badge">H${h + 1}</span>
          <input type="text"
            class="data-table-input manual-cell-input holder-stack-input ${isLocked ? "holder-locked-input" : ""}"
            data-field="holder_${h}"
            data-holder-idx="${h}"
            placeholder="${placeholder}"
            value="${escapeHtml(hVal)}"
            ${isLocked ? "disabled" : ""}
            oninput="handleRowHolderInput(${index}, ${h}, this)"
            onblur="handleRowHolderBlur(${index}, ${h}, this)"
            onkeydown="handleManualCellKeydown(event, ${index}, 'holder_${h}', this)">
          ${removeBtnHtml}
        </div>
      `;
    }
    const canAddNextHolder = item.holders.length < 5 && getRowAllHoldersValid(item.holders);
    const addHolderBtnHtml = item.holders.length < 5
      ? `<button type="button" class="btn-add-holder" ${canAddNextHolder ? "" : "disabled"} title="${canAddNextHolder ? `Add Holder ${item.holders.length + 1}` : `Enter a valid Holder ${item.holders.length} Name first (min 2 letters; letters and spaces only)`}" onclick="handleAddRowHolder(${index})">+ Add Holder</button>`
      : `<div style="font-size:10.5px; color:#64748B; font-weight:600;">Max 5 holders reached</div>`;
    const holderCellsHtml = `
      <td class="td-new-fd">
        <div class="holder-stack-list">
          ${holderStackItemsHtml}
          ${addHolderBtnHtml}
        </div>
      </td>
    `;

    const maxTenureVal = (item.maxTenureValue !== undefined && item.maxTenureValue !== null && item.maxTenureValue !== "") ? item.maxTenureValue : "";
    const maxTenureUnit = String(item.maxTenureUnit || "years").toLowerCase();
    const maxTenureCellHtml = `
      <td class="td-new-fd">
        <div class="max-tenure-wrap">
          <input type="number" min="1" step="1"
            class="data-table-input manual-cell-input max-tenure-val-input"
            data-field="maxTenure"
            placeholder="Any"
            value="${escapeHtml(String(maxTenureVal))}"
            oninput="handleRowMaxTenureInput(${index}, this)">
          <select class="form-select-table max-tenure-unit-select"
            aria-label="Max tenure unit"
            onchange="handleRowMaxTenureUnitChange(${index}, this)">
            <option value="years"${maxTenureUnit === "years" ? " selected" : ""}>Years</option>
            <option value="months"${maxTenureUnit === "months" ? " selected" : ""}>Months</option>
            <option value="days"${maxTenureUnit === "days" ? " selected" : ""}>Days</option>
          </select>
        </div>
        <div class="max-tenure-hint">Blank = best split</div>
      </td>
    `;

    const bankDisplayText = item.companyName ? item.companyName : "-- Select Bank --";
    if (isFreshMode) {
      tr.innerHTML = `
        <td style="text-align: center; font-weight: 700; color: #64748B;">${index + 1}</td>
        <td class="td-current-fd td-group-divider">
          <div class="currency-input-wrap">
            <span class="currency-symbol-prefix">₹</span>
            <input type="text" inputmode="numeric" class="data-table-input manual-cell-input amount-input-field"
              data-field="amount"
              placeholder="e.g. 10,00,000"
              value="${amtFormatted}"
              onfocus="handleInputAutoSelect(this)"
              onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
              oninput="clearManualTabError(this); handleRowAmountInput(${index}, this)"
              onblur="this.dataset.selected=''; handleRowAmountBlur(${index}, this)"
              onkeydown="handleManualCellKeydown(event, ${index}, 'amount', this)">
          </div>
          <div class="indian-currency-subtext">${amtVal ? `₹ ${formatIndianLakhs(amtVal)}` : ""}</div>
        </td>
        ${holderCellsHtml}
        <td class="td-new-fd">
          <select class="form-select-table manual-cell-input"
            data-field="payoutFrequency"
            onchange="clearManualTabError(this); updateRowField(${index}, 'payoutFrequency', this.value)"
            onkeydown="handleManualCellKeydown(event, ${index}, 'payoutFrequency', this)">
            ${getPayoutFrequencyOptions(item.payoutFrequency)}
          </select>
        </td>
        ${maxTenureCellHtml}
        <td style="text-align: center;"><button type="button" class="btn-del-row" onclick="deleteRow(${index})" title="Delete Row">&times;</button></td>
      `;
      tbody.appendChild(tr);
      const errTr = document.createElement("tr");
      errTr.className = "manual-row-error-tr";
      errTr.setAttribute("data-error-for-row", String(index));
      errTr.style.display = "none";
      errTr.innerHTML = `<td colspan="${totalCols}" class="manual-row-error-td"><div class="manual-row-error-inline" role="alert"></div></td>`;
      tbody.appendChild(errTr);
      syncManualRowFieldBorders(index);
      return;
    }
    tr.innerHTML = `
      <td style="text-align: center; font-weight: 700; color: #64748B;">${index + 1}</td>
      <td class="td-current-fd">
        <div class="row-bank-combobox">
          <button type="button"
            class="row-bank-trigger manual-cell-input${item.companyName ? "" : " is-placeholder"}"
            data-field="companyName"
            data-value="${escapeHtml(item.companyName || "")}"
            aria-haspopup="listbox"
            aria-expanded="false"
            onfocus="handleRowBankFocus(${index}, this)"
            onclick="openRowBankMenu(${index}, this, '', true)"
            onkeydown="handleRowBankTriggerKeydown(event, ${index}, this)">
            <span class="row-bank-trigger-text">${escapeHtml(bankDisplayText)}</span>
            <span aria-hidden="true">▾</span>
          </button>
        </div>
      </td>
      <td class="td-current-fd">
        <div class="currency-input-wrap">
          <span class="currency-symbol-prefix">₹</span>
          <input type="text" inputmode="numeric" class="data-table-input manual-cell-input amount-input-field"
            data-field="amount"
            placeholder="e.g. 5,00,000"
            value="${amtFormatted}"
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="clearManualTabError(this); handleRowAmountInput(${index}, this)"
            onblur="this.dataset.selected=''; handleRowAmountBlur(${index}, this)"
            onkeydown="handleManualCellKeydown(event, ${index}, 'amount', this)">
        </div>
        <div class="indian-currency-subtext">${amtVal ? `₹ ${formatIndianLakhs(amtVal)}` : ""}</div>
      </td>
      <td class="td-current-fd">
        <div class="percent-input-wrap">
          <input type="number" step="0.05" min="0" max="25" class="data-table-input manual-cell-input interest-input-field"
            data-field="interestRate"
            placeholder="e.g. 7.50"
            value="${intVal}"
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="clearManualTabError(this); updateRowField(${index}, 'interestRate', this.value === '' ? '' : (parseFloat(this.value)||0))"
            onblur="this.dataset.selected='';"
            onkeydown="handleManualCellKeydown(event, ${index}, 'interestRate', this)">
          <span class="percent-symbol-suffix">%</span>
        </div>
      </td>
      <td class="td-current-fd">
        <select class="form-select-table manual-cell-input"
          data-field="existingInterestFrequency"
          onchange="clearManualTabError(this); updateRowField(${index}, 'existingInterestFrequency', this.value)"
          onkeydown="handleManualCellKeydown(event, ${index}, 'existingInterestFrequency', this)">
          ${getPayoutFrequencyOptions(item.existingInterestFrequency)}
        </select>
      </td>
      <td class="td-current-fd">
        <div class="manual-date-wrap">
          <input type="text" inputmode="numeric" maxlength="10"
            class="data-table-input manual-cell-input manual-date-text-input ${hasStartError ? "input-date-error" : ""}"
            data-field="startDate"
            placeholder="DD/MM/YYYY"
            value="${escapeHtml(startDisplay)}"
            oninput="clearManualTabError(this); handleMaskedDateInput(${index}, 'startDate', this, event)"
            onblur="handleMaskedDateBlur(${index}, 'startDate', this)"
            onkeydown="handleManualCellKeydown(event, ${index}, 'startDate', this)">
          <div class="manual-date-picker-wrap" title="Choose FD Start Date from calendar">
            <span class="manual-date-picker-icon" aria-hidden="true">📅</span>
            <input type="date" class="manual-date-picker" data-date-picker="startDate" tabindex="-1"
              value="${escapeHtml(startIso)}" max="${escapeHtml(todayIso)}"
              aria-label="Pick FD Start Date"
              onclick="openNativeDatePicker(this)"
              onchange="handleNativeDatePick(${index}, 'startDate', this)">
          </div>
        </div>
        <div class="date-err-slot">${startErrHtml}</div>
      </td>
      <td class="td-current-fd td-group-divider">
        <div class="manual-date-wrap">
          <input type="text" inputmode="numeric" maxlength="10"
            class="data-table-input manual-cell-input manual-date-text-input ${hasMatError ? "input-date-error" : ""}"
            data-field="maturityDate"
            placeholder="DD/MM/YYYY"
            value="${escapeHtml(matDisplay)}"
            oninput="clearManualTabError(this); handleMaskedDateInput(${index}, 'maturityDate', this, event)"
            onblur="handleMaskedDateBlur(${index}, 'maturityDate', this, event)"
            onkeydown="handleManualCellKeydown(event, ${index}, 'maturityDate', this)">
          <div class="manual-date-picker-wrap" title="Choose FD Maturity Date from calendar">
            <span class="manual-date-picker-icon" aria-hidden="true">📅</span>
            <input type="date" class="manual-date-picker" data-date-picker="maturityDate" tabindex="-1"
              value="${escapeHtml(matIso)}" min="${escapeHtml(matMinIso)}"
              aria-label="Pick FD Maturity Date"
              onclick="openNativeDatePicker(this)"
              onchange="handleNativeDatePick(${index}, 'maturityDate', this)">
          </div>
        </div>
        <div class="date-err-slot">${matErrHtml}</div>
      </td>
      ${holderCellsHtml}
      <td class="td-new-fd">
        <select class="form-select-table manual-cell-input"
          data-field="payoutFrequency"
          onchange="clearManualTabError(this); updateRowField(${index}, 'payoutFrequency', this.value)"
          onkeydown="handleManualCellKeydown(event, ${index}, 'payoutFrequency', this)">
          ${getPayoutFrequencyOptions(item.payoutFrequency)}
        </select>
      </td>
      ${maxTenureCellHtml}
      <td style="text-align: center;"><button type="button" class="btn-del-row" onclick="deleteRow(${index})" title="Delete Row">&times;</button></td>
    `;
    tbody.appendChild(tr);
    const errTr = document.createElement("tr");
    errTr.className = "manual-row-error-tr";
    errTr.setAttribute("data-error-for-row", String(index));
    errTr.style.display = "none";
    errTr.innerHTML = `<td colspan="${totalCols}" class="manual-row-error-td"><div class="manual-row-error-inline" role="alert"></div></td>`;
    tbody.appendChild(errTr);
    syncManualRowFieldBorders(index);
  });

  syncManualRowInlineErrors();
  validateAllRequired();
}

window.openNativeDatePicker = function(pickerEl) {
  if (!pickerEl || typeof pickerEl.showPicker !== "function") return;
  try {
    pickerEl.showPicker();
  } catch (_) {}
};

window.handleNativeDatePick = function(idx, field, pickerEl) {
  const item = state.portfolio[idx];
  if (!item || !pickerEl) return;
  const iso = String(pickerEl.value || "").trim();
  const wrap = pickerEl.closest(".manual-date-wrap");
  const textEl = wrap ? wrap.querySelector('input[type="text"]') : null;
  const rawKey = field === "startDate" ? "startDateDisplay" : "maturityDateDisplay";
  const dmy = iso ? formatIsoToDdmmyyyy(iso) : "";
  item[field] = iso;
  item[rawKey] = dmy;
  if (textEl) {
    clearManualTabError(textEl);
    textEl.value = dmy;
  }

  const todayIso = getTodayLocalIso();
  const todayDmy = formatIsoToDdmmyyyy(todayIso);
  let errHtml = "";
  let hasErr = false;
  if (field === "startDate") {
    const future = Boolean(iso && iso > todayIso);
    hasErr = future;
    if (future) errHtml = `<div class="date-error-msg">⚠️ Must be &le; Today (${todayDmy})</div>`;
    syncRowMaturityPickerMin(pickerEl.closest("tr"), iso);
  } else {
    if (iso) {
      item.maturityStatus = iso <= todayIso ? "Matured" : "On Going";
      if (iso <= todayIso) {
        showShareConfirmModal(
          "⚠️ FD Already Matured",
          "FD is already matured. Only for running FDs this program can be used — please enter a Maturity Date after today's date."
        );
      }
    }
    const matured = Boolean(iso && iso <= todayIso);
    const mismatch = Boolean(item.startDate && iso && new Date(iso) <= new Date(item.startDate));
    hasErr = matured || mismatch;
    if (mismatch) errHtml = `<div class="date-error-msg">⚠️ Must be after Start Date</div>`;
    else if (matured) errHtml = `<div class="date-error-msg">⚠️ FD is already matured (must be &gt; Today)</div>`;
  }

  if (textEl) textEl.classList.toggle("input-date-error", hasErr);
  const td = pickerEl.closest("td");
  const slot = td ? td.querySelector(".date-err-slot") : null;
  if (slot) slot.innerHTML = errHtml;
  syncManualRowFieldBorders(idx);
  updatePortfolioStats();
  validateAllRequired();
  if (field === "startDate" && iso && !hasErr) {
    const tr = pickerEl.closest("tr");
    const matInput = tr ? tr.querySelector('input[data-field="maturityDate"]') : null;
    if (matInput) matInput.focus();
  } else if (field === "maturityDate" && iso && !hasErr) {
    window.scrollAndFocusHolderAccount(pickerEl.closest("tr"), { fromPicker: true });
  }
};

window.handleMaskedDateInput = function(idx, field, el, ev) {
  const isDelete = Boolean(ev && ev.inputType && ev.inputType.startsWith("delete"));
  const rawStr = String(el.value || "").replace(/-/g, "/");
  let formatted = "";

  // Support explicit '/' (or '-') keystrokes cleanly (e.g., typing "5/" -> "05/", "05/1/" -> "05/01/")
  if (!isDelete && (rawStr.endsWith("/") || (ev && (ev.data === "/" || ev.data === "-")))) {
    const slashParts = rawStr.split("/");
    if (slashParts.length === 2 && /^\d{1,2}$/.test(slashParts[0])) {
      formatted = `${slashParts[0].padStart(2, "0")}/`;
    } else if (slashParts.length >= 3 && /^\d{1,2}$/.test(slashParts[0]) && /^\d{1,2}$/.test(slashParts[1])) {
      const yr = (slashParts[2] || "").replace(/\D/g, "").slice(0, 4);
      formatted = `${slashParts[0].padStart(2, "0")}/${slashParts[1].padStart(2, "0")}/${yr}`;
    } else if (/^\d{2}\/$/.test(rawStr) || /^\d{2}\/\d{2}\/$/.test(rawStr)) {
      formatted = rawStr;
    }
  }

  if (!formatted) {
    let digits = rawStr.replace(/\D/g, "").slice(0, 8);
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length === 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}${isDelete ? "" : "/"}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    } else if (digits.length === 2) {
      formatted = `${digits}${isDelete ? "" : "/"}`;
    } else {
      formatted = digits;
    }
  }

  if (el.value !== formatted) {
    el.value = formatted;
  }

  const item = state.portfolio[idx];
  if (!item) return;
  const rawKey = field === "startDate" ? "startDateDisplay" : "maturityDateDisplay";
  item[rawKey] = formatted;
  const td = el.closest("td");
  const tr = el.closest("tr");

  if (formatted.length === 10) {
    const iso = parseDdmmyyyyToIso(formatted);
    item[field] = iso;
    syncPairedDatePicker(el, iso);
    if (field === "startDate") syncRowMaturityPickerMin(tr, iso);
    const todayIso = getTodayLocalIso();
    if (field === "startDate" && iso && iso <= todayIso) {
      el.classList.remove("input-date-error");
      const slot = td ? td.querySelector(".date-err-slot") : null;
      if (slot) slot.innerHTML = "";
      syncManualRowFieldBorders(idx);
      updatePortfolioStats();
      validateAllRequired();
      const matInput = tr ? tr.querySelector('input[data-field="maturityDate"]') : null;
      if (matInput) {
        matInput.focus();
      }
      return;
    }
    if (field === "maturityDate" && iso) {
      item.maturityStatus = iso <= todayIso ? "Matured" : "On Going";
      const mismatch = Boolean(item.startDate && new Date(iso) <= new Date(item.startDate));
      const matured = iso <= todayIso;
      if (matured) {
        showShareConfirmModal(
          "⚠️ FD Already Matured",
          "FD is already matured. Only for running FDs this program can be used — please enter a Maturity Date after today's date."
        );
      }
      if (!matured && !mismatch) {
        el.classList.remove("input-date-error");
        const slot = td ? td.querySelector(".date-err-slot") : null;
        if (slot) slot.innerHTML = "";
        syncManualRowFieldBorders(idx);
        updatePortfolioStats();
        validateAllRequired();
        const editingMiddle = typeof el.selectionStart === "number" && el.selectionStart < formatted.length;
        if (!editingMiddle) {
          window.scrollAndFocusHolderAccount(tr);
        }
        return;
      }
    }
    syncManualRowFieldBorders(idx);
    updatePortfolioStats();
    validateAllRequired();
  } else if (formatted.length === 8) {
    // Allow 2-digit year entry silently (expanded visibly to 20YY on blur / Enter)
    const iso = parseDdmmyyyyToIso(formatted);
    item[field] = iso;
    syncPairedDatePicker(el, iso);
    if (field === "startDate") syncRowMaturityPickerMin(tr, iso);
    syncManualRowFieldBorders(idx);
    validateAllRequired();
  } else {
    item[field] = "";
    syncPairedDatePicker(el, "");
    if (field === "startDate") syncRowMaturityPickerMin(tr, "");
    syncManualRowFieldBorders(idx);
    validateAllRequired();
  }
};

window.handleMaskedDateBlur = function(idx, field, el, ev = null) {
  const item = state.portfolio[idx];
  if (!item) return;
  const prevIso = item[field] || "";
  const rawKey = field === "startDate" ? "startDateDisplay" : "maturityDateDisplay";
  const val = String(el.value || "").trim();
  const iso = parseDdmmyyyyToIso(val);
  const td = el.closest("td");
  const tr = el.closest("tr");
  const todayIso = getTodayLocalIso();
  const todayDmy = formatIsoToDdmmyyyy(todayIso);

  if (iso) {
    const fullDmy = formatIsoToDdmmyyyy(iso);
    item[field] = iso;
    item[rawKey] = fullDmy;
    if (el.value !== fullDmy) {
      el.value = fullDmy;
    }
    syncPairedDatePicker(el, iso);
    if (field === "startDate") {
      syncRowMaturityPickerMin(tr, iso);
    } else if (field === "maturityDate") {
      item.maturityStatus = iso <= todayIso ? "Matured" : "On Going";
      if (val.length < 10 && iso <= todayIso) {
        showShareConfirmModal(
          "⚠️ FD Already Matured",
          "FD is already matured. Only for running FDs this program can be used — please enter a Maturity Date after today's date."
        );
      }
    }
  } else {
    if (!val || val.length === 10 || val.length === 8) {
      item[field] = "";
      syncPairedDatePicker(el, "");
      if (field === "startDate") syncRowMaturityPickerMin(tr, "");
    }
  }

  let errHtml = "";
  let hasErr = false;
  if (field === "startDate") {
    const badFmt = Boolean(val && (val.length === 10 || val.length === 8) && !iso);
    const future = Boolean(item.startDate && item.startDate > todayIso);
    hasErr = badFmt || future;
    if (badFmt) errHtml = `<div class="date-error-msg">⚠️ Invalid calendar date (DD/MM/YYYY)</div>`;
    else if (future) errHtml = `<div class="date-error-msg">⚠️ Must be &le; Today (${todayDmy})</div>`;
  } else {
    const badFmt = Boolean(val && (val.length === 10 || val.length === 8) && !iso);
    const matured = Boolean(item.maturityDate && item.maturityDate <= todayIso);
    const mismatch = Boolean(item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate));
    hasErr = badFmt || matured || mismatch;
    if (badFmt) errHtml = `<div class="date-error-msg">⚠️ Invalid calendar date (DD/MM/YYYY)</div>`;
    else if (mismatch) errHtml = `<div class="date-error-msg">⚠️ Must be after Start Date</div>`;
    else if (matured) errHtml = `<div class="date-error-msg">⚠️ FD is already matured (must be &gt; Today)</div>`;
  }
  el.classList.toggle("input-date-error", hasErr);
  const slot = td ? td.querySelector(".date-err-slot") : null;
  if (slot) slot.innerHTML = errHtml;
  syncManualRowFieldBorders(idx);
  updatePortfolioStats();
  validateAllRequired();
  if (ev && field === "maturityDate" && iso && !hasErr && (val.length === 8 || iso !== prevIso)) {
    const nextFocused = ev.relatedTarget || null;
    window.scrollAndFocusHolderAccount(tr, { focus: !nextFocused });
  }
};

window.handleInputAutoSelect = function(el) {
  setTimeout(() => {
    if (document.activeElement === el) el.select();
  }, 20);
};

window.handleRowAmountInput = function(idx, el) {
  deferManualRowInlineError(idx, 2500);
  const raw = el.value.replace(/[^0-9.]/g, "");
  const num = raw === "" ? "" : (parseFloat(raw) || 0);
  if (state.portfolio[idx]) state.portfolio[idx].amount = num;
  const td = el.closest("td");
  const sub = td ? td.querySelector(".indian-currency-subtext") : null;
  if (sub) sub.textContent = num ? `₹ ${formatIndianLakhs(num)}` : "";
  syncManualRowFieldBorders(idx);
  updatePortfolioStats();
  validateAllRequired();
};

window.handleRowAmountBlur = function(idx, el) {
  if (state.portfolio[idx] && state.portfolio[idx].amount !== "") {
    el.value = formatIndianComma(state.portfolio[idx].amount);
  }
  const td = el.closest("td");
  const sub = td ? td.querySelector(".indian-currency-subtext") : null;
  if (sub) sub.textContent = state.portfolio[idx] && state.portfolio[idx].amount ? `₹ ${formatIndianLakhs(state.portfolio[idx].amount)}` : "";
  syncManualRowFieldBorders(idx);
};

window.updateRowField = function(idx, field, val) {
  deferManualRowInlineError(idx, 2500);
  if (state.portfolio[idx]) {
    state.portfolio[idx][field] = val;
    const todayIso = getTodayLocalIso();
    let showMaturedPopup = false;
    if (field === "maturityDate" && val) {
      const mat = new Date(val);
      const exec = new Date(state.executionDate);
      state.portfolio[idx].maturityStatus = (mat <= exec) ? "Matured" : "On Going";
      if (val <= todayIso) showMaturedPopup = true;
    }
    if (field === "startDate" || field === "maturityDate") renderManualTable();
    else syncManualRowFieldBorders(idx);
    updatePortfolioStats();
    validateAllRequired();
    if (showMaturedPopup) {
      showShareConfirmModal(
        "⚠️ FD Already Matured",
        "FD is already matured. Only for running FDs this program can be used — please enter a Maturity Date after today's date."
      );
    }
  }
};

window.deleteRow = function(idx) {
  state.portfolio.splice(idx, 1);
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();
};

function getStep1ValidationErrors() {
  const errors = [];

  if (!state.fdType) {
    errors.push(t("errSelectCategory"));
  }

  return errors;
}

function setSection2Enabled(enabled, step1Errors) {
  const gateBanner = document.getElementById("step2GateBanner");
  const contentBody = document.getElementById("step2ContentBody");

  if (gateBanner) {
    if (!enabled && step1Errors && step1Errors.length > 0) {
      gateBanner.style.display = "block";
      gateBanner.innerHTML = `
        <div class="step-gate-banner-title">${escapeHtml(t("gateCompleteSec1Title"))}</div>
        <ul>${step1Errors.map(err => `<li>${escapeHtml(err)}</li>`).join("")}</ul>
      `;
    } else {
      gateBanner.style.display = "none";
      gateBanner.innerHTML = "";
    }
  }

  if (contentBody) {
    contentBody.classList.toggle("step-body-locked", !enabled);
    contentBody.setAttribute("aria-disabled", enabled ? "false" : "true");
    contentBody.querySelectorAll("input, select, button").forEach(ctrl => {
      if (!enabled) {
        if (!ctrl.disabled) {
          ctrl.dataset.lockedByGate = "1";
          ctrl.disabled = true;
        }
      } else if (ctrl.dataset.lockedByGate === "1") {
        ctrl.disabled = false;
        delete ctrl.dataset.lockedByGate;
      }
    });
  }
}

function validateAllRequired(skipAutoSync = false) {
  const step1Errors = getStep1ValidationErrors();
  const step1Valid = step1Errors.length === 0;
  setSection2Enabled(step1Valid, step1Errors);

  const errors = [...step1Errors];
  const statusBox = document.getElementById("validationStatusBox");
  const execBtn = document.getElementById("btnExecuteOptimization");
  if (!execBtn) return false;

  const todayIso = getTodayLocalIso();
  const processable = getProcessablePortfolio();
  let excludedWarnings = [];

  if (step1Valid) {
    if (state.bankSelectionMode === "selected") {
      if (state.bankFilterMode === "exclude") {
        if (getActiveTargetBanks(state.fdType || "senior citizen FD").length === 0) {
          errors.push("All banks are excluded. Uncheck at least 1 bank under 'Selected Banks' -> 'Excluded Banks' in Step 3, or switch to 'All Banks'.");
        }
      } else if (getSelectedBankSet().size === 0) {
        errors.push("Select at least 1 bank under 'Selected Banks' -> 'Included Banks' in Step 3, or switch to 'All Banks'.");
      }
    }
    if (!state.inputMode) {
      errors.push("Choose 'Upload Excel File', 'Enter Directly In-App', or 'Fresh Fixed Deposit' in Section 2.");
    } else if (state.inputMode === "upload") {
      renderUploadRowErrorBanner(state.uploadRowErrors, processable.length);
      if (state.uploadRowErrors && state.uploadRowErrors.length > 0) {
        excludedWarnings = [...state.uploadRowErrors];
      }
      if (!state.portfolio || state.portfolio.length === 0 || processable.length === 0) {
        if (excludedWarnings.length > 0) {
          excludedWarnings.forEach(msg => errors.push(msg));
        } else if (state.portfolio && state.portfolio.length > 0) {
          state.portfolio.forEach((item, idx) => {
            getRecordValidationIssues(item, idx, { todayIso, isManual: false, useItemRowNumber: true })
              .forEach(iss => errors.push(iss.message));
          });
        } else {
          errors.push("Upload your filled Excel file (.xlsx / .csv), or switch to Enter Directly In-App in Section 2.");
        }
      }
    } else {
      const manualSummaries = getManualRowErrorSummaries();
      renderManualNavErrorBanner(manualSummaries);
      if (!state.portfolio || state.portfolio.length === 0) {
        errors.push(state.inputMode === "fresh"
          ? "Add at least one Fresh Fixed Deposit row in Section 2 (click '➕ Add New Row')."
          : "Add at least one Fixed Deposit row in Section 2 (click '➕ Add New Row').");
      } else if (processable.length === 0) {
        errors.push(state.inputMode === "fresh"
          ? "Complete the fresh investment amount, holder name, and payout frequency in at least one row above."
          : "Complete all required fields in at least one FD row above (missing/invalid details are shown directly below each row).");
      } else if (manualSummaries.length > 0) {
        excludedWarnings = manualSummaries;
      }
    }
  } else {
    renderManualNavErrorBanner([]);
  }

  const isValid = errors.length === 0;
  execBtn.disabled = !isValid;
  execBtn.style.opacity = isValid ? "1" : "0.52";
  execBtn.style.cursor = isValid ? "pointer" : "not-allowed";
  execBtn.style.filter = isValid ? "none" : "grayscale(25%)";

  if (statusBox) {
    if (isValid) {
      const readyText = excludedWarnings.length > 0
        ? (state.inputMode === "manual"
          ? `Ready — Processing ${processable.length} complete valid FD${processable.length === 1 ? "" : "s"} (incomplete row(s) flagged below each row are excluded).`
          : `Ready — Processing ${processable.length} complete valid FD${processable.length === 1 ? "" : "s"} (${excludedWarnings.length} invalid/incomplete row warning(s) excluded below).`)
        : t("readyBanner");
      const warnHtml = (excludedWarnings.length > 0 && state.inputMode === "upload")
        ? `
          <div class="val-banner-warn">
            <div style="font-weight: 800; margin-bottom: 4px;">⚠️ Excluded incomplete/invalid row(s) — NOT included in processing:</div>
            <ul>${excludedWarnings.map(w => `<li>${escapeHtml(w)}</li>`).join("")}</ul>
          </div>
        `
        : "";
      statusBox.innerHTML = `
        <div class="val-banner-ok" style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 14px; padding: 10px 18px; color: #065F46; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
          <span>✅</span>
          <span>${escapeHtml(readyText)}</span>
        </div>
        ${warnHtml}
      `;
    } else {
      statusBox.innerHTML = `
        <div class="val-banner-err" style="background: #FEF2F2; border: 1.5px solid #FCA5A5; border-radius: 14px; padding: 12px 18px; color: #991B1B; font-size: 13px;">
          <div style="font-weight: 800; margin-bottom: 4px;">⚠️ ${escapeHtml(t("completeBefore"))}</div>
          <ul style="margin: 0; padding-left: 20px; font-weight: 600; line-height: 1.5;">
            ${errors.map(err => `<li>${escapeHtml(err)}</li>`).join("")}
          </ul>
        </div>
      `;
    }
  }

  if (!skipAutoSync) {
    if (isValid) {
      runOptimization();
      scheduleLivePrematureRateRefresh();
    } else {
      state.analysisResults = null;
      const resultsSection = document.getElementById("resultsSection");
      if (resultsSection) resultsSection.style.display = "none";
    }
  }

  return isValid;
}

function updatePortfolioStats() {
  let activeDeposits = 0;
  let totalAmt = 0;
  let maturedItems = 0;
  const todayIso = getTodayLocalIso();
  const execDate = new Date(todayIso);
  const processable = getProcessablePortfolio();

  processable.forEach(item => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (isDeposit) {
      activeDeposits++;
      totalAmt += item.amount || 0;
    }
  });

  (state.portfolio || []).forEach(item => {
    if (item && item.maturityDate) {
      const mat = new Date(item.maturityDate);
      if ((!Number.isNaN(mat.getTime()) && mat <= execDate) || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
        maturedItems++;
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
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
    // Within each bank (ranked by highest rate), always prefer Single first, then Joint only after Single is full
    rankedBanks.forEach(b => {
      slots.push({ bankObj: b, mode: "Single", labelBank: b.bank });
      slots.push({ bankObj: b, mode: "Joint", labelBank: `${b.bank} (Joint)` });
    });
  } else {
    // Single mode: Strictly 1 Single slot per distinct RBI bank across all active banks
    rankedBanks.forEach(b => slots.push({ bankObj: b, mode: "Single", labelBank: b.bank }));
  }
  return slots;
}

function getBankTierRule(bankObj, riskMode = state.riskMode) {
  const cat = String((bankObj && bankObj.category) || "").toLowerCase();
  const name = String((bankObj && (bankObj.bank || bankObj.name)) || "").toLowerCase();
  const isSfb = cat.includes("small finance") || name.includes("small finance");
  const isPublic = cat.includes("public sector");
  const strength = getBankStrengthInfo(bankObj);
  const modeKey = (riskMode === "high_risk") ? "high_risk" : ((riskMode === "balanced" || riskMode === "partial_risk") ? "balanced" : "safe");

  // Enforce strict ₹5L DICGC insurance limit for Safe mode AND for any bank with poor rating/performance
  if (modeKey === "safe" || strength.isPoorBank) {
    return {
      tier: isSfb ? "sfb" : (isPublic ? "public" : "private"),
      riskAllowance: 0,
      isUnlimited: false,
      cappedByPoorQuality: modeKey !== "safe" && strength.isPoorBank,
      strength
    };
  }
  const scale = modeKey === "high_risk" ? 2.0 : 1.0;
  const isVeryStrongSfb = isSfb && strength.ratingScore >= 85 && strength.car >= 18.0 && strength.gnpa <= 3.0 && strength.strengthScore >= 79;
  const isVeryStrongPrivate = !isSfb && !isPublic && strength.ratingScore >= 85 && strength.car >= 16.0 && strength.gnpa <= 2.5 && strength.strengthScore >= 82;
  if (isSfb) {
    // Strength-tiered SFB caps (Safe & poor/A-tier SFBs stay strictly ₹5L DICGC above):
    // - Balanced: Very Strong SFB (AA/AA+, CAR ≥ 18%, GNPA ≤ 3%, strength ≥ 79 — AU, Equitas, Ujjivan)
    //   = ₹2.5L extra (₹7.5L max total P+I); Other Strong SFB (Jana, Utkarsh) = ₹2L extra (₹7L max total P+I).
    // - High-Risk: all Strong SFBs = ₹5L extra (₹10L max total P+I).
    const sfbAllowance = modeKey === "high_risk"
      ? 500000
      : (isVeryStrongSfb ? 250000 : 200000);
    return { tier: "sfb", riskAllowance: sfbAllowance, isVeryStrong: isVeryStrongSfb, isUnlimited: false, cappedByPoorQuality: false, strength };
  }
  // Never give any single bank Infinity/unlimited capacity — prevents dumping an entire ₹19 Cr FD into 1 bank!
  if (isPublic) {
    return { tier: "public", riskAllowance: modeKey === "high_risk" ? 2000000 : 1250000, isUnlimited: false, cappedByPoorQuality: false, strength };
  }
  // Very strong Private (CRISIL AA/AA+/AAA, CAR ≥ 16%, GNPA ≤ 2.5%, strength ≥ 82 — TMB, Kotak, HDFC, ICICI, Axis):
  // Balanced: ₹7L extra (₹12L max total P+I); High-Risk: ₹10L extra (₹15L max total P+I). Other strong Private stay ₹4L / ₹8L extra.
  const pvtAllowance = isVeryStrongPrivate
    ? (modeKey === "high_risk" ? 1000000 : 700000)
    : Math.round(400000 * scale);
  return { tier: "private", riskAllowance: pvtAllowance, isVeryStrong: isVeryStrongPrivate, isUnlimited: false, cappedByPoorQuality: false, strength };
}

function getSafestPublicOrNonSfbBank(rankedBanks) {
  const strongPublic = rankedBanks.filter(b => getBankTierRule(b, "partial_risk").tier === "public" && !getBankStrengthInfo(b).isPoorBank);
  const publicBanks = rankedBanks.filter(b => getBankTierRule(b, "partial_risk").tier === "public");
  const strongNonSfb = rankedBanks.filter(b => getBankTierRule(b, "partial_risk").tier !== "sfb" && !getBankStrengthInfo(b).isPoorBank);
  const candidates = strongPublic.length > 0
    ? strongPublic
    : (publicBanks.length > 0 ? publicBanks : strongNonSfb);
  const pool = candidates.length > 0 ? candidates : rankedBanks;
  return pool.slice().sort((a, b) => {
    if (Math.abs(b.rate - a.rate) > 1e-6) return b.rate - a.rate;
    return b.strengthScore - a.strengthScore;
  })[0];
}

function normalizeDicgcHolderToken(name) {
  return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function getDicgcCapacityKeyForOrderedNames(orderedNames, isJoint) {
  const cleaned = (Array.isArray(orderedNames) ? orderedNames : [])
    .map(normalizeDicgcHolderToken)
    .filter(Boolean);
  if (cleaned.length === 0) return "single:primary holder";
  if (!isJoint || cleaned.length === 1) return `single:${cleaned[0]}`;
  return `joint:${cleaned.join(">")}`;
}

function buildDistinctDicgcCapacities(actualDisplayNames) {
  const names = (Array.isArray(actualDisplayNames) ? actualDisplayNames : [])
    .map(n => String(n || "").trim())
    .filter(Boolean);
  if (names.length <= 1) {
    const singleName = names[0] || "Primary Holder";
    return [{ orderedNames: [singleName], key: getDicgcCapacityKeyForOrderedNames([singleName], false), isJoint: false }];
  }
  // Under DICGC right-and-capacity rules, deposits held jointly with a DIFFERENT first holder
  // constitute distinct insured capacities (e.g., A & B vs B & A are separate ₹5L caps).
  const seenKeys = new Set();
  const capacities = [];
  for (let i = 0; i < names.length; i++) {
    const ordered = [names[i], ...names.slice(0, i), ...names.slice(i + 1)];
    const key = getDicgcCapacityKeyForOrderedNames(ordered, true);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      capacities.push({ orderedNames: ordered, key, isJoint: true });
    }
  }
  return capacities;
}

function getAccruedInterestExposureFraction(payoutFreq, tenureDays) {
  const f = String(payoutFreq || "End of the tenure").toLowerCase();
  const days = Math.max(1, Number(tenureDays) || 365);
  if (f.includes("month")) return Math.min(1, 31 / days);
  if (f.includes("quarter")) return Math.min(1, 92 / days);
  if (f.includes("half") || f.includes("semi")) return Math.min(1, 183 / days);
  if (f.includes("annual") || f.includes("year")) return Math.min(1, 365 / days);
  return 1;
}

function estimateExistingAccruedInterestAtRisk(amount, interestRatePct, payoutFreq, elapsedDays) {
  const amt = Number(amount) || 0;
  const r = (Number(interestRatePct) || 0) / 100;
  const elapsed = Math.max(0, Number(elapsedDays) || 0);
  if (amt <= 0 || r <= 0 || elapsed <= 0) return 0;
  const freq = normalizePayoutFrequency(payoutFreq) || "End of the tenure";
  const elapsedYrs = elapsed / 365;
  if (freq === "End of the tenure") {
    const accrued = amt * (Math.pow(1 + r / 4, 4 * elapsedYrs) - 1);
    return Math.max(0, Math.min(amt * 2, Math.round(accrued)));
  }
  const cycleDays = freq === "Monthly" ? 31 : (freq === "Quarterly" ? 92 : (freq === "Half-yearly" ? 183 : 365));
  const atRiskDays = Math.min(elapsed, cycleDays);
  const { effectiveAnnualRate } = getEffectiveFrequencyMultiplierAndRate(r, freq, Math.max(cycleDays, elapsed));
  return Math.max(0, Math.round(amt * effectiveAnnualRate * (atRiskDays / 365)));
}

function detectProtectedSovereignOrLockInScheme(item) {
  const text = [
    item && item.companyName,
    item && item.type,
    item && item.maturityStatus,
    item && item.notes,
    item && item.scheme
  ].filter(Boolean).join(" ").toLowerCase();
  if (/\bscss\b|senior\s*citizens?\s*savings/i.test(text)) {
    return { isScss: true, schemeLabel: "SCSS", verifyReason: "Verify before closing — Senior Citizens Savings Scheme (SCSS) carries premature exit penalties & sovereign backing; do NOT break without confirming loss." };
  }
  if (/\bppf\b|public\s*provident/i.test(text)) {
    return { isScss: false, schemeLabel: "PPF", verifyReason: "Protected sovereign PPF account (15-yr lock-in, EEE tax-free). Do NOT break or shift into a taxable FD." };
  }
  if (/\bnsc\b|national\s*savings\s*cert/i.test(text)) {
    return { isScss: false, schemeLabel: "NSC", verifyReason: "Protected sovereign NSC (5-yr lock-in, Section 80C). Verify lock-in & exit rules before closing." };
  }
  if (/\bkvp\b|kisan\s*vikas/i.test(text)) {
    return { isScss: false, schemeLabel: "KVP", verifyReason: "Protected sovereign Kisan Vikas Patra (KVP) with 2.5-yr lock-in. Confirm premature withdrawal eligibility first." };
  }
  if (/tax[-\s]*saver\s*fd|5[-\s]*(?:yr|year)\s*tax|80c\s*fd/i.test(text)) {
    return { isScss: false, schemeLabel: "Tax Saver FD", verifyReason: "5-Year Tax-Saver FD (statutory Section 80C lock-in). Premature withdrawal is normally disallowed." };
  }
  return null;
}

function getDynamicDicgcSplit(
  amount,
  rankedBanks,
  holdersInput,
  _legacyAccountMode = null,
  bankSplitLimit = state.bankSplitLimit,
  dicgcUsed = null,
  commitAllocation = false,
  payoutOptions = null
) {
  const DICGC_CAP = 500000;
  const resolved = (holdersInput && typeof holdersInput === "object" && Array.isArray(holdersInput.genericHolders))
    ? holdersInput
    : resolveEffectiveHolders(typeof holdersInput === "string" ? { depositFirstName: holdersInput } : null);

  const payoutFreq = normalizePayoutFrequency(payoutOptions && payoutOptions.payoutFrequency) || "End of the tenure";
  const horizonDays = Math.max(1, (payoutOptions && payoutOptions.horizonDays) || 365);
  const evalDays = Math.max(1, (payoutOptions && payoutOptions.evalDays) || horizonDays);
  const usePerBankHorizon = Boolean(payoutOptions && payoutOptions.usePerBankHorizon);
  const hasMaxCapOpt = Boolean(payoutOptions && payoutOptions.hasMaxCap);
  const getEffectiveBankDays = (bankObj) => {
    if (!usePerBankHorizon) return horizonDays;
    const md = bankObj && Number(bankObj.matchedDays);
    if (Number.isFinite(md) && md >= 7) {
      const capped = hasMaxCapOpt ? Math.min(md, horizonDays) : md;
      return state.fdType === "NRI FD" ? Math.max(365, capped) : capped;
    }
    return horizonDays;
  };
  const dicgcFallbackPool = (payoutOptions && Array.isArray(payoutOptions.dicgcFallbackPool))
    ? payoutOptions.dicgcFallbackPool
    : [];
  const rawModeArg = (payoutOptions && payoutOptions.riskMode) ? payoutOptions.riskMode : state.riskMode;
  const effectiveRiskMode = (rawModeArg === "high_risk")
    ? "high_risk"
    : ((rawModeArg === "balanced" || rawModeArg === "partial_risk") ? "balanced" : "safe");

  const isJointMode = resolved.actualCount > 1;
  const actualNames = resolved.actualDisplayNames.slice(0, resolved.actualCount);
  const capacities = buildDistinctDicgcCapacities(actualNames);
  const slotCount = capacities.length;
  const genericSlots = capacities.map(c => c.key); // True DICGC depositor-order capacity keys (e.g. single:ramesh, joint:a>b, joint:b>a)
  const usedTracker = dicgcUsed || {};
  const localDelta = {};
  const excludeBankNamesSet = (payoutOptions && payoutOptions.excludeBankNamesSet instanceof Set)
    ? payoutOptions.excludeBankNamesSet
    : null;
  const freshBanksPool = excludeBankNamesSet
    ? rankedBanks.filter(b => !excludeBankNamesSet.has(getCanonicalBankKey(b.bank)))
    : rankedBanks;
  const fallbackReusedBanksPool = excludeBankNamesSet
    ? rankedBanks.filter(b => excludeBankNamesSet.has(getCanonicalBankKey(b.bank)))
    : [];
  const usedReusedBankFlag = { reused: false };
  const sfbShareLimit = (effectiveRiskMode === "high_risk")
    ? 0.85
    : (effectiveRiskMode === "balanced" ? 0.60 : 0.40);
  const nonSfbExistsInPool = rankedBanks.some(b => getBankTierRule(b, effectiveRiskMode).tier !== "sfb");
  const SPLIT_ROUND_UNIT = 5000;
  const sfbBudgetForFd = (nonSfbExistsInPool && amount >= 10000)
    ? Math.floor((amount * sfbShareLimit) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
    : amount;
  let sfbUsedThisFd = 0;

  const getSafeInterestFactor = (bankObj) => {
    const rate = bankObj ? Number(bankObj.rate) || 0 : 0;
    if (rate <= 0) return 1;
    const bankDays = getEffectiveBankDays(bankObj);
    const { effectiveAnnualRate, compoundFactor } = getEffectiveFrequencyMultiplierAndRate(rate, payoutFreq, bankDays);
    const totalFactor = compoundFactor > 1
      ? compoundFactor
      : 1 + Math.max(0, effectiveAnnualRate) * (bankDays / 365);
    const exposureFraction = getAccruedInterestExposureFraction(payoutFreq, bankDays);
    const f = 1 + Math.max(0, totalFactor - 1) * exposureFraction;
    return Number.isFinite(f) && f > 1 ? f : 1;
  };

  const getUsed = (bankName, genericSlot) => {
    const key = `${genericSlot}::${bankName}`;
    return (usedTracker[key] || 0) + (localDelta[key] || 0);
  };

  const getRawSafePrincipalAvail = (bankName, genericSlot, bankObj = null) => {
    const used = getUsed(bankName, genericSlot);
    const factor = getSafeInterestFactor(bankObj);
    return Math.max(0, (DICGC_CAP - 0.5 - used) / factor);
  };

  // True remaining insured principal headroom: (5,00,000 - existing P+I) / interestFactor, floored to ₹5,000 when >= ₹5,000
  const getInsuredAvail = (bankName, genericSlot, bankObj = null) => {
    const rawSafePrincipal = getRawSafePrincipalAvail(bankName, genericSlot, bankObj);
    return rawSafePrincipal >= SPLIT_ROUND_UNIT
      ? Math.floor(rawSafePrincipal / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
      : Math.floor(rawSafePrincipal);
  };

  const getBankTotalUsed = (bankName) => {
    return genericSlots.reduce((sum, slot) => sum + getUsed(bankName, slot), 0);
  };

  const getBankTotalInsuredAvail = (bankObj) => {
    let totalInsuredRoom = 0;
    for (let sIdx = 0; sIdx < slotCount; sIdx++) {
      totalInsuredRoom += getInsuredAvail(bankObj.bank, genericSlots[sIdx], bankObj);
    }
    return totalInsuredRoom;
  };

  const getBankRemainingRoom = (bankObj) => {
    const rule = getBankTierRule(bankObj, effectiveRiskMode);
    if (rule.isUnlimited) return Infinity;
    const insuredRoom = getBankTotalInsuredAvail(bankObj);
    if (rule.riskAllowance <= 0) return insuredRoom;
    const existingOverDicgc = Math.max(0, getBankTotalUsed(bankObj.bank) - DICGC_CAP * slotCount);
    const factor = getSafeInterestFactor(bankObj);
    const riskRoom = Math.floor(Math.max(0, (rule.riskAllowance - existingOverDicgc) / factor) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT;
    return insuredRoom + riskRoom;
  };

  const getOrderedHoldersForSlot = (slotIdx) => {
    const cap = capacities[slotIdx];
    if (cap && Array.isArray(cap.orderedNames)) return cap.orderedNames;
    return actualNames.slice(0, 1);
  };

  const formatOrderedHoldersText = (slotIdx) => {
    const ordered = getOrderedHoldersForSlot(slotIdx).filter(Boolean);
    if (ordered.length <= 1) return ordered[0] || "";
    if (ordered.length === 2) return `${ordered[0]} & ${ordered[1]}`;
    return `${ordered.slice(0, -1).join(", ")} & ${ordered[ordered.length - 1]}`;
  };

  const formatSlotBankLabel = (bankName, slotIdx) => {
    if (!isJointMode || slotCount === 1) {
      return bankName;
    }
    const orderedLabel = formatOrderedHoldersText(slotIdx);
    return orderedLabel ? `${bankName} (Joint: ${orderedLabel})` : `${bankName} (Joint)`;
  };

  let uninsuredAmount = 0;
  const allocations = [];
  const computeAllocEvalInterest = (amtVal, rateVal, daysOverride = null) => {
    const useDays = typeof daysOverride === "number" && Number.isFinite(daysOverride) && daysOverride > 0 ? daysOverride : evalDays;
    const { effectiveAnnualRate, compoundFactor } = getEffectiveFrequencyMultiplierAndRate(rateVal, payoutFreq, useDays);
    return compoundFactor > 1
      ? amtVal * (compoundFactor - 1)
      : amtVal * effectiveAnnualRate * (useDays / 365);
  };

  const applyAllocationAndExposure = (bankObj, slotIdx, val) => {
    if (val <= 0) return 0;
    const baseBank = bankObj.bank;
    const rate = bankObj.rate;
    const tenure = bankObj.tenure;
    const bankLabel = formatSlotBankLabel(baseBank, slotIdx);
    const genericKey = genericSlots[slotIdx];
    const orderedNamesText = formatOrderedHoldersText(slotIdx);
    const bankDays = getEffectiveBankDays(bankObj);
    const allocEvalDays = usePerBankHorizon ? bankDays : evalDays;
    const { effectiveAnnualRate } = getEffectiveFrequencyMultiplierAndRate(rate, payoutFreq, bankDays);

    const factor = getSafeInterestFactor(bankObj);
    const exposedAddition = Math.round(val * factor);
    const accruedAddition = Math.max(0, exposedAddition - val);
    const key = `${genericKey}::${baseBank}`;
    const prev = Math.round(getUsed(baseBank, genericKey));
    const next = prev + exposedAddition;
    const addedUninsured = Math.max(0, next - DICGC_CAP) - Math.max(0, prev - DICGC_CAP);
    const addedInsured = Math.max(0, exposedAddition - addedUninsured);

    uninsuredAmount += addedUninsured;
    if (commitAllocation) {
      usedTracker[key] = Math.round(usedTracker[key] || 0) + exposedAddition;
    } else {
      localDelta[key] = (localDelta[key] || 0) + exposedAddition;
    }

    let entry = allocations.find(a => a.baseBank === baseBank && a.holderGenericKey === genericKey);
    if (entry) {
      entry.amount += val;
      entry.accruedInterestAtRisk = (entry.accruedInterestAtRisk || 0) + accruedAddition;
      entry.insuredAmount = (entry.insuredAmount || 0) + addedInsured;
      entry.uninsuredAmount = (entry.uninsuredAmount || 0) + addedUninsured;
      entry.slotUsedAfter = next;
    } else {
      entry = {
        bank: bankLabel,
        baseBank,
        rate,
        effectiveRate: effectiveAnnualRate,
        payoutFrequency: payoutFreq,
        tenure,
        evalDays: allocEvalDays,
        bookingHorizonDays: bankDays,
        amount: val,
        accruedInterestAtRisk: accruedAddition,
        insuredAmount: addedInsured,
        uninsuredAmount: addedUninsured,
        expectedInterest: 0,
        maturityValue: val,
        dicgcCapForSlot: DICGC_CAP,
        slotUsedAfter: next,
        insuranceUtilizationPct: Math.min(100, (Math.min(DICGC_CAP, next) / DICGC_CAP) * 100),
        holderName: orderedNamesText,
        holderGenericKey: genericKey,
        capacity: orderedNamesText ? `${orderedNamesText}${isJointMode ? " (Joint)" : ""}` : genericKey
      };
      allocations.push(entry);
    }
    entry.expectedInterest = Math.round(computeAllocEvalInterest(entry.amount, entry.rate, entry.evalDays));
    entry.maturityValue = entry.amount + entry.expectedInterest;
    entry.insuranceUtilizationPct = Math.min(100, (Math.min(DICGC_CAP, entry.slotUsedAfter) / DICGC_CAP) * 100);
    return val;
  };

  // Allocates up to `maxTake` inside one bank: fills DICGC insured cap per active holder slot (Holder 1..K) adjusted for Interest Payout Frequency, then eligible risk buffer
  const allocateIntoBank = (b, maxTake, ignoreCap = false, ignoreSfbCap = false) => {
    const isSfbBank = getBankTierRule(b, effectiveRiskMode).tier === "sfb";
    const room = ignoreCap ? Infinity : getBankRemainingRoom(b);
    const sfbRoom = (!ignoreSfbCap && isSfbBank && nonSfbExistsInPool) ? Math.max(0, sfbBudgetForFd - sfbUsedThisFd) : Infinity;
    let budget = Math.min(maxTake, room, sfbRoom);
    if (budget <= 0) return 0;
    let took = 0;

    for (let sIdx = 0; sIdx < slotCount && budget > 0; sIdx++) {
      const slotKey = genericSlots[sIdx];
      const exactAvail = getRawSafePrincipalAvail(b.bank, slotKey, b);
      const flooredAvail = getInsuredAvail(b.bank, slotKey, b);
      // Skip tiny < ₹5,000 scraps on nearly-full retained slots unless caller's remaining demand itself < ₹5,000
      if (!ignoreCap && maxTake >= SPLIT_ROUND_UNIT && flooredAvail < SPLIT_ROUND_UNIT) continue;
      // Take full remaining budget when it fits cleanly inside exact DICGC+interest headroom; otherwise fill floored ₹5,000 cap
      const fitsCompletely = (!isSfbBank || ignoreSfbCap || !nonSfbExistsInPool || budget <= sfbRoom) && budget <= exactAvail;
      const take = fitsCompletely
        ? budget
        : (maxTake >= SPLIT_ROUND_UNIT ? Math.min(budget, flooredAvail) : Math.min(budget, Math.floor(exactAvail)));
      if (take > 0) {
        applyAllocationAndExposure(b, sIdx, take);
        budget -= take;
        took += take;
      }
    }

    if (budget > 0) {
      // Allocate any Partial Risk / PSU overflow into the least-used generic slot (keeping ₹5,000 multiples when demand >= ₹5,000)
      const ovTake = (!ignoreCap && maxTake >= SPLIT_ROUND_UNIT)
        ? Math.floor(budget / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT
        : budget;
      if (ovTake > 0) {
        let bestIdx = 0;
        let minUsed = getUsed(b.bank, genericSlots[0]);
        for (let sIdx = 1; sIdx < slotCount; sIdx++) {
          const u = getUsed(b.bank, genericSlots[sIdx]);
          if (u < minUsed) {
            minUsed = u;
            bestIdx = sIdx;
          }
        }
        applyAllocationAndExposure(b, bestIdx, ovTake);
        took += ovTake;
      }
    }
    if (isSfbBank && took > 0) sfbUsedThisFd += took;
    if (excludeBankNamesSet && took > 0 && excludeBankNamesSet.has(getCanonicalBankKey(b.bank))) {
      usedReusedBankFlag.reused = true;
    }
    return took;
  };

  // Helper: distribute overflow in clean ₹5,000 multiples while respecting true ₹3 Cr retail principal ceiling per bank
  const RETAIL_CAP_PRINCIPAL = 30000000;
  const getBankPrincipalAllocated = (bankName) => allocations
    .filter(a => a.baseBank === bankName)
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const distributeOverflowCleanly = (targets, remAmount) => {
    if (!targets.length || remAmount <= 0) return;
    let left = Math.round(remAmount);

    // Phase 1: Fill minimum number of target banks strictly within (₹3 Cr - alreadyAllocated) retail principal headroom
    const withRoom = targets.map(ob => ({
      bankObj: ob,
      room: Math.max(0, Math.floor((RETAIL_CAP_PRINCIPAL - getBankPrincipalAllocated(ob.bank)) / SPLIT_ROUND_UNIT) * SPLIT_ROUND_UNIT)
    })).filter(x => x.room > 0);

    if (withRoom.length > 0) {
      let chosenCount = 0;
      let capSum = 0;
      const minPreferred = withRoom.length >= 2 && left > 5000000 ? 2 : 1;
      for (let i = 0; i < withRoom.length; i++) {
        chosenCount++;
        capSum += withRoom[i].room;
        if (chosenCount >= minPreferred && capSum >= left) break;
      }
      const selected = withRoom.slice(0, chosenCount);
      const assigned = new Map();
      selected.forEach(s => assigned.set(s.bankObj.bank, 0));

      // Water-fill evenly in ₹5,000 units respecting each bank's remaining ₹3 Cr retail headroom
      let poolUnits = Math.floor(left / SPLIT_ROUND_UNIT);
      while (poolUnits > 0) {
        const open = selected.filter(s => (s.room - assigned.get(s.bankObj.bank)) >= SPLIT_ROUND_UNIT);
        if (open.length === 0) break;
        const share = Math.max(1, Math.floor(poolUnits / open.length));
        let moved = 0;
        for (const s of open) {
          if (poolUnits <= 0) break;
          const availUnits = Math.floor((s.room - assigned.get(s.bankObj.bank)) / SPLIT_ROUND_UNIT);
          const addUnits = Math.min(poolUnits, share, availUnits);
          if (addUnits > 0) {
            assigned.set(s.bankObj.bank, assigned.get(s.bankObj.bank) + addUnits * SPLIT_ROUND_UNIT);
            poolUnits -= addUnits;
            moved += addUnits;
          }
        }
        if (moved === 0) break;
      }

      selected.forEach(s => {
        const amtTake = assigned.get(s.bankObj.bank) || 0;
        if (amtTake > 0) {
          allocateIntoBank(s.bankObj, amtTake, true, true);
          left -= amtTake;
        }
      });

      // Place any sub-₹5,000 tail into the first bank with remaining retail headroom
      if (left > 0 && left < SPLIT_ROUND_UNIT) {
        const tailTarget = selected.find(s => (RETAIL_CAP_PRINCIPAL - getBankPrincipalAllocated(s.bankObj.bank)) >= left);
        if (tailTarget) {
          allocateIntoBank(tailTarget.bankObj, left, true, true);
          left = 0;
        }
      }
    }

    // Phase 2: Only if ALL targets across the entire pool hit ₹3 Cr retail ceiling, spread excess evenly
    if (left > 0) {
      const totalUnits = Math.floor(left / SPLIT_ROUND_UNIT);
      const baseUnits = Math.floor(totalUnits / targets.length);
      let extraUnits = totalUnits - baseUnits * targets.length;
      const subUnitTail = left - totalUnits * SPLIT_ROUND_UNIT;
      targets.forEach((ob, idx) => {
        let take = (baseUnits + (extraUnits > 0 ? 1 : 0)) * SPLIT_ROUND_UNIT;
        if (extraUnits > 0) extraUnits--;
        if (idx === targets.length - 1 && subUnitTail > 0) take += subUnitTail;
        if (take > 0) allocateIntoBank(ob, take, true, true);
      });
    }
  };

  let remaining = amount;
  // Strictly prefer banks NOT already used by previous FDs (FD1 Bank A -> FD2 skips Bank A)
  const primaryRanked = freshBanksPool.length > 0 ? freshBanksPool : rankedBanks;
  if (freshBanksPool.length === 0 && fallbackReusedBanksPool.length > 0) {
    usedReusedBankFlag.reused = true;
  }

  if (bankSplitLimit === "auto") {
    const insuredWindow = DICGC_CAP * slotCount;
    if (remaining <= insuredWindow) {
      const wholeSfbSafe = primaryRanked.find(b => getBankRemainingRoom(b) >= remaining && (effectiveRiskMode === "high_risk" || getBankTierRule(b, effectiveRiskMode).tier !== "sfb" || !nonSfbExistsInPool || sfbBudgetForFd >= remaining));
      const wholeAny = wholeSfbSafe || primaryRanked.find(b => getBankRemainingRoom(b) >= remaining);
      if (wholeAny) {
        const took = allocateIntoBank(wholeAny, remaining, false, wholeAny !== wholeSfbSafe || effectiveRiskMode === "high_risk");
        remaining -= took;
      }
    }

    // Pass 1 (all strategies): fill strictly ≤ ₹5L DICGC insured headroom across eligible strong banks FIRST
    // before adding any riskAllowance above ₹5L or touching weaker banks.
    // Safe enforces 40% SFB cap and Balanced enforces 60% SFB cap in Pass 1; High-Risk fills top-paying banks first (no SFB cap while DICGC headroom exists).
    const fillDicgcOnlyPass = (pool, sfbCapActive) => {
      for (let i = 0; i < pool.length && remaining > 0; i++) {
        const b = pool[i];
        const isSfbBank = getBankTierRule(b, effectiveRiskMode).tier === "sfb";
        let sfbRoomLeft = sfbCapActive && isSfbBank ? Math.max(0, sfbBudgetForFd - sfbUsedThisFd) : Infinity;
        if (sfbRoomLeft <= 0) continue;
        let tookBank = 0;
        for (let sIdx = 0; sIdx < slotCount && remaining > 0 && sfbRoomLeft > 0; sIdx++) {
          const slotKey = genericSlots[sIdx];
          const exactAvail = getRawSafePrincipalAvail(b.bank, slotKey, b);
          const flooredAvail = getInsuredAvail(b.bank, slotKey, b);
          const capBudget = Math.min(remaining, sfbRoomLeft);
          if (capBudget >= SPLIT_ROUND_UNIT && flooredAvail < SPLIT_ROUND_UNIT) continue;
          const take = capBudget <= exactAvail
            ? capBudget
            : (capBudget >= SPLIT_ROUND_UNIT ? Math.min(capBudget, flooredAvail) : Math.min(capBudget, Math.floor(exactAvail)));
          if (take > 0) {
            applyAllocationAndExposure(b, sIdx, take);
            remaining -= take;
            sfbRoomLeft -= take;
            tookBank += take;
          }
        }
        if (tookBank > 0 && isSfbBank) {
          sfbUsedThisFd += tookBank;
        }
        if (excludeBankNamesSet && tookBank > 0 && excludeBankNamesSet.has(getCanonicalBankKey(b.bank))) {
          usedReusedBankFlag.reused = true;
        }
      }
    };

    if (remaining > 0 && effectiveRiskMode === "safe") {
      const enforceSfbInPass1 = nonSfbExistsInPool;
      // Pass 1a (Safe only): strong banks ≤ ₹5L DICGC (respecting Safe 40% SFB cap)
      fillDicgcOnlyPass(primaryRanked, enforceSfbInPass1);
      // Pass 1b (Safe only): if non-SFB strong banks filled up, relax SFB cap (still strictly ≤ ₹5L DICGC)
      if (remaining > 0 && enforceSfbInPass1) {
        fillDicgcOnlyPass(primaryRanked, false);
      }
      // Pass D (Safe only): tap remaining scoped RBI banks strictly ≤ ₹5L DICGC before any overflow
      if (remaining > 0 && dicgcFallbackPool.length > 0) {
        const alreadyInPrimary = new Set(rankedBanks.map(b => getCanonicalBankKey(b.bank)));
        const extraDicgcBanks = dicgcFallbackPool.filter(b => !alreadyInPrimary.has(getCanonicalBankKey(b.bank)));
        fillDicgcOnlyPass(extraDicgcBanks, false);
      }
    }

    // Pass A (Balanced & High-Risk fill tier caps immediately; Safe already filled DICGC-only above):
    // Respects SFB sector share cap (60% Balanced / 85% High-Risk) and every bank's strength-tiered cap.
    for (let i = 0; i < primaryRanked.length && remaining > 0; i++) {
      const b = primaryRanked[i];
      const took = allocateIntoBank(b, remaining);
      remaining -= took;
    }

    // Pass B: Relax SFB sector cap before expanding into fallback/overflow banks (tier caps still enforced)
    if (remaining > 0 && nonSfbExistsInPool) {
      for (let i = 0; i < primaryRanked.length && remaining > 0; i++) {
        const b = primaryRanked[i];
        const took = allocateIntoBank(b, remaining, false, true);
        remaining -= took;
      }
    }

    // Pass D (Balanced & High-Risk): if primary strong banks filled their tier caps, tap remaining
    // scoped RBI banks strictly up to ₹5L DICGC before reusing touched banks or overflowing.
    if (remaining > 0 && effectiveRiskMode !== "safe" && dicgcFallbackPool.length > 0) {
      const alreadyInPrimary = new Set(rankedBanks.map(b => getCanonicalBankKey(b.bank)));
      const extraDicgcBanks = dicgcFallbackPool.filter(b => !alreadyInPrimary.has(getCanonicalBankKey(b.bank)));
      fillDicgcOnlyPass(extraDicgcBanks, false);
    }

    // Pass C: Fallback to any previously touched banks with remaining room
    if (remaining > 0 && fallbackReusedBanksPool.length > 0) {
      for (let i = 0; i < fallbackReusedBanksPool.length && remaining > 0; i++) {
        const b = fallbackReusedBanksPool[i];
        const took = allocateIntoBank(b, remaining, false, true);
        remaining -= took;
      }
    }

    if (remaining > 0) {
      // Strategy-aware overflow ordering (strictly respects ₹3 Cr retail principal ceiling per bank):
      // - Safe: strongest Public Sector banks (strengthScore DESC, rate DESC)
      // - Balanced: strong Non-SFB banks (PSU + strong Private) by compositeScore DESC, keeping Strong SFBs capped at ₹7L
      // - High-Risk: strong Non-SFB banks (PSU + strong Private) by rate DESC, keeping Strong SFBs capped at ₹10L
      const sortOverflowPool = (list) => {
        const copy = list.slice();
        if (effectiveRiskMode === "high_risk") {
          return copy.sort((a, b) => (b.rate - a.rate) || (b.strengthScore - a.strengthScore));
        }
        if (effectiveRiskMode === "balanced") {
          return copy.sort((a, b) => ((b.compositeScore || 0) - (a.compositeScore || 0)) || (b.rate - a.rate) || (b.strengthScore - a.strengthScore));
        }
        return copy.sort((a, b) => (b.strengthScore - a.strengthScore) || (b.rate - a.rate));
      };
      const buildOverflowTargets = (pool) => {
        const strongPublic = pool.filter(b => getBankTierRule(b, effectiveRiskMode).tier === "public" && !getBankStrengthInfo(b).isPoorBank);
        const strongNonSfb = pool.filter(b => getBankTierRule(b, effectiveRiskMode).tier !== "sfb" && !getBankStrengthInfo(b).isPoorBank);
        const strongAll = pool.filter(b => !getBankStrengthInfo(b).isPoorBank);
        let chosen;
        if (effectiveRiskMode === "safe") {
          chosen = strongPublic.length >= 2
            ? strongPublic
            : (strongNonSfb.length >= 2 ? strongNonSfb : (strongAll.length >= 1 ? strongAll : pool));
        } else {
          chosen = strongNonSfb.length >= 2
            ? strongNonSfb
            : (strongPublic.length >= 2 ? strongPublic : (strongAll.length >= 1 ? strongAll : pool));
        }
        return sortOverflowPool(chosen);
      };
      const ovPool = primaryRanked.length >= 1 ? primaryRanked : rankedBanks;
      const ovTargets = buildOverflowTargets(ovPool);
      const restNonPoor = sortOverflowPool(ovPool.filter(b => !ovTargets.includes(b) && !getBankStrengthInfo(b).isPoorBank));
      const restPoor = sortOverflowPool(ovPool.filter(b => !ovTargets.includes(b) && getBankStrengthInfo(b).isPoorBank));
      distributeOverflowCleanly([...ovTargets, ...restNonPoor, ...restPoor], remaining);
      remaining = 0;
    }
  } else {
    const requestedN = Math.min(rankedBanks.length, Math.max(1, parseInt(bankSplitLimit, 10) || 1));
    const openFresh = primaryRanked.filter(b => getBankRemainingRoom(b) > 0);
    const chosenBanks = openFresh.slice(0, requestedN);
    if (chosenBanks.length < requestedN) {
      const openReused = fallbackReusedBanksPool.filter(b => getBankRemainingRoom(b) > 0 && !chosenBanks.includes(b));
      const psuFill = rankedBanks.filter(b => getBankTierRule(b, effectiveRiskMode).tier === "public" && !chosenBanks.includes(b) && !openReused.includes(b));
      const restFill = rankedBanks.filter(b => !chosenBanks.includes(b) && !openReused.includes(b) && !psuFill.includes(b));
      chosenBanks.push(...openReused, ...psuFill, ...restFill);
      chosenBanks.length = Math.min(requestedN, chosenBanks.length);
    }

    const useRound5kSplit = amount >= 10000;
    const totalUnits = useRound5kSplit ? Math.floor(Math.round(amount) / SPLIT_ROUND_UNIT) : Math.round(amount);
    const baseUnits = Math.floor(totalUnits / chosenBanks.length);
    let remUnits = totalUnits - baseUnits * chosenBanks.length;
    const tailRupees = useRound5kSplit ? (Math.round(amount) - totalUnits * SPLIT_ROUND_UNIT) : 0;
    let overflowTotal = 0;

    for (let i = 0; i < chosenBanks.length; i++) {
      const b = chosenBanks[i];
      let bankShare = (baseUnits + (remUnits > 0 ? 1 : 0)) * (useRound5kSplit ? SPLIT_ROUND_UNIT : 1);
      if (remUnits > 0) remUnits--;
      if (i === chosenBanks.length - 1 && tailRupees > 0) bankShare += tailRupees;
      const took = allocateIntoBank(b, bankShare, false, true);
      if (bankShare > took) {
        overflowTotal += (bankShare - took);
      }
    }

    if (overflowTotal > 0) {
      for (let i = 0; i < primaryRanked.length && overflowTotal > 0; i++) {
        const b = primaryRanked[i];
        const took = allocateIntoBank(b, overflowTotal, false, true);
        overflowTotal -= took;
      }
      if (overflowTotal > 0 && fallbackReusedBanksPool.length > 0) {
        for (let i = 0; i < fallbackReusedBanksPool.length && overflowTotal > 0; i++) {
          const b = fallbackReusedBanksPool[i];
          const took = allocateIntoBank(b, overflowTotal, false, true);
          overflowTotal -= took;
        }
      }
      if (overflowTotal > 0) {
        const strongNonSfb = rankedBanks.filter(b => getBankTierRule(b, effectiveRiskMode).tier !== "sfb" && !getBankStrengthInfo(b).isPoorBank)
          .sort((a, b) => b.strengthScore - a.strengthScore || b.rate - a.rate);
        const ovTargets = strongNonSfb.length >= 2 ? strongNonSfb : rankedBanks;
        const extraTargets = rankedBanks.filter(b => !ovTargets.includes(b));
        distributeOverflowCleanly([...ovTargets, ...extraTargets], overflowTotal);
        overflowTotal = 0;
      }
    }
  }

  const weightedRate = allocations.reduce((sum, a) => sum + (a.rate * a.amount), 0) / amount;
  const weightedEffectiveRate = allocations.reduce((sum, a) => sum + ((a.effectiveRate || a.rate) * a.amount), 0) / amount;
  const splitDescriptions = allocations.map(a => `${a.bank} (${formatInr(a.amount)})`);
  const uniqueTenures = allocations
    .map(a => (a.tenure || "").trim())
    .filter((v, i, self) => v && self.indexOf(v) === i)
    .slice(0, 3)
    .join(" / ");

  return {
    bank: splitDescriptions.join(" + "),
    rate: weightedRate,
    effectiveRate: weightedEffectiveRate,
    payoutFrequency: payoutFreq,
    tenure: uniqueTenures || "666 Days",
    allocations,
    split: true,
    uninsuredAmount,
    reusedBankFromEarlierFd: usedReusedBankFlag.reused,
    actualHolderCount: slotCount,
    actualHolderNames: actualNames
  };
}

// ============================================================================
// QUANTITATIVE OPTIMIZATION ENGINE & LIVE PREMATURE RATE LOOKUP
// ============================================================================

let livePrematureRefreshTimer = null;

function getPrematureRateCacheKey(bankName, elapsedDays, execDate = state.executionDate, fdType = state.fdType) {
  return `${execDate || getTodayLocalIso()}|${fdType || "senior citizen FD"}|${String(bankName || "").trim().toLowerCase()}|${Math.max(1, Math.round(Number(elapsedDays) || 1))}`;
}

function resolveApplicablePrematureRate(companyName, elapsedDays, fdType, contractedRatePct) {
  const bankObj = findRbiBankRecord(companyName);
  const execDate = state.executionDate || getTodayLocalIso();
  const cacheKey = getPrematureRateCacheKey(companyName, elapsedDays, execDate, fdType);
  const liveResult = (state.livePrematureRatesCache && state.livePrematureRatesCache[cacheKey]) || null;
  const contractedDec = (Number(contractedRatePct) || 0) / 100;

  if (typeof TenureSlabUtils !== "undefined" && TenureSlabUtils && typeof TenureSlabUtils.resolvePrematureRateDetails === "function") {
    return TenureSlabUtils.resolvePrematureRateDetails({
      bankObj,
      elapsedDays,
      fdType,
      contractedRate: contractedDec,
      liveResult
    });
  }

  return {
    cardRateForElapsed: contractedDec,
    appliedBaseRate: contractedDec,
    wasCappedByContracted: false,
    forfeitsElapsedInterest: (fdType === "NRI FD" && elapsedDays < 365) || elapsedDays < 7,
    slabLabel: `${elapsedDays}d`,
    source: "Contracted Baseline",
    sourceUrl: ""
  };
}

function buildPortfolioPrematureQueries() {
  state.executionDate = getTodayLocalIso();
  const execDate = new Date(state.executionDate);
  const seen = new Map();

  getProcessablePortfolio().forEach(item => {
    const isDeposit = item && item.type && item.type.toUpperCase() === "DEPOSIT";
    if (!isDeposit || !item.amount || item.amount <= 0 || !item.companyName || !item.startDate || !item.maturityDate) return;
    const startDate = new Date(item.startDate);
    const matDate = new Date(item.maturityDate);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(matDate.getTime()) || matDate <= execDate) return;

    const elapsedDays = Math.max(1, Math.round((execDate - startDate) / 86400000));
    const cacheKey = getPrematureRateCacheKey(item.companyName, elapsedDays, state.executionDate, state.fdType);
    if (!seen.has(cacheKey)) {
      seen.set(cacheKey, {
        key: cacheKey,
        bankName: String(item.companyName).trim(),
        elapsedDays,
        contractedRate: (Number(item.interestRate) || 0) / 100
      });
    }
  });

  return [...seen.values()];
}

function scheduleLivePrematureRateRefresh() {
  if (livePrematureRefreshTimer) clearTimeout(livePrematureRefreshTimer);
  livePrematureRefreshTimer = setTimeout(() => {
    refreshLivePrematureRatesForPortfolio();
  }, 650);
}

function setExtractionProgressUi(visible, percent = 0, title = "", detail = "") {
  const slots = [
    {
      box: document.getElementById("reportExtractionProgressBox"),
      titleEl: document.getElementById("reportExtractionProgressTitle"),
      pctEl: document.getElementById("reportExtractionProgressPercent"),
      lineEl: document.getElementById("reportExtractionProgressLine"),
      detailEl: document.getElementById("reportExtractionProgressDetail")
    },
    {
      box: document.getElementById("globalProgressContainer"),
      titleEl: document.getElementById("globalProgressTitle"),
      pctEl: document.getElementById("globalProgressPercent"),
      lineEl: document.getElementById("globalProgressBarLine"),
      detailEl: document.getElementById("globalProgressDetail")
    }
  ];

  slots.forEach(slot => {
    if (!slot.box) return;
    slot.box.style.display = visible ? "block" : "none";
    if (!visible) return;
    if (slot.titleEl && title) slot.titleEl.textContent = title;
    if (slot.pctEl) slot.pctEl.textContent = `${percent}%`;
    if (slot.lineEl) slot.lineEl.style.width = `${percent}%`;
    if (slot.detailEl && detail) slot.detailEl.textContent = detail;
  });
}

let inFlightLivePrematurePromise = null;

async function refreshLivePrematureRatesForPortfolio(options = {}) {
  const queries = buildPortfolioPrematureQueries();
  if (queries.length === 0) return;

  const missing = options.force
    ? queries
    : queries.filter(q => !state.livePrematureRatesCache[q.key]);

  if (missing.length === 0) return;
  if (inFlightLivePrematurePromise) return inFlightLivePrematurePromise;

  const dateDisplay = formatIsoToDdmmyyyy(state.executionDate);
  const bankNamesPreview = [...new Set(missing.map(m => m.bankName))].slice(0, 3).join(", ");
  const bankCount = new Set(missing.map(m => m.bankName.toLowerCase())).size;
  const titleTxt = `Extracting ${dateDisplay} Premature FD Rates (${bankCount} Portfolio Bank${bankCount === 1 ? "" : "s"})...`;

  state.livePrematureSyncState = {
    status: "loading",
    message: `Checking live ${dateDisplay} premature slab rates for ${missing.length} portfolio FD lookup(s)...`
  };

  setExtractionProgressUi(
    true,
    18,
    titleTxt,
    `Querying bank website slabs for ${bankNamesPreview}${bankCount > 3 ? ", ..." : ""}...`
  );
  if (options.showProgress) {
    const progressEl = document.getElementById("reportExtractionProgressBox");
    if (progressEl) progressEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  let progressStepTimer = null;
  progressStepTimer = setTimeout(() => {
    setExtractionProgressUi(true, 48, titleTxt, "Checking official bank rate tables & empirical curve fallbacks...");
    progressStepTimer = setTimeout(() => {
      setExtractionProgressUi(true, 76, titleTxt, "Matching elapsed FD tenure slabs & premature penalties...");
    }, 1400);
  }, 650);

  inFlightLivePrematurePromise = (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch("/api/premature-rates", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          execDate: state.executionDate,
          fdType: state.fdType || "senior citizen FD",
          banks: missing
        })
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload = await res.json();
      if (payload && payload.results && typeof payload.results === "object") {
        let liveHits = 0;
        let fallbackHits = 0;
        Object.entries(payload.results).forEach(([k, val]) => {
          if (val && typeof val === "object") {
            state.livePrematureRatesCache[k] = val;
            if (String(val.source || "").includes("Estimated")) fallbackHits++;
            else liveHits++;
          }
        });
        state.livePrematureSyncState = {
          status: fallbackHits > 0 && liveHits === 0 ? "fallback" : "verified",
          message: fallbackHits > 0
            ? `Exact-day premature rates loaded (${liveHits} live/synced bank slab, ${fallbackHits} RBI tenure-curve fallback).`
            : `Verified live/daily bank tenure slabs as of ${dateDisplay} for ${liveHits} portfolio bank lookup(s).`
        };
      }
    } catch (err) {
      state.livePrematureSyncState = {
        status: "fallback",
        message: `Using synced RBI bank tenure slabs & calibrated RBI curve fallback (${err && err.name === "AbortError" ? "live request timed out" : "offline/static mode"}).`
      };
    } finally {
      clearTimeout(timer);
      if (progressStepTimer) clearTimeout(progressStepTimer);
      setExtractionProgressUi(true, 100, "Exact-Day Rate Extraction Complete", state.livePrematureSyncState.message || "Ready!");
      await new Promise(resolve => setTimeout(resolve, 260));
      setExtractionProgressUi(false);
      inFlightLivePrematurePromise = null;
    }

    if (validateAllRequired(true)) {
      runOptimization();
    }
  })();

  return inFlightLivePrematurePromise;
}

function seedExistingDepositDicgcExposure(bankName, amount, rawHolderInfo, _legacyAccountMode, dicgcUsed, interestOpts = null) {
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0 || !bankName) {
    return { key: "", canonBankName: "", amount: 0, accrued: 0, exposedTotal: 0, prev: 0, next: 0, uninsuredDelta: 0 };
  }
  const rec = findRbiBankRecord(stripJointSuffix(bankName));
  const canonBankName = (rec && rec.name) ? rec.name : stripJointSuffix(bankName);
  const displayNames = (rawHolderInfo && Array.isArray(rawHolderInfo.actualDisplayNames) && rawHolderInfo.actualDisplayNames.length > 0)
    ? rawHolderInfo.actualDisplayNames
    : ((rawHolderInfo && Array.isArray(rawHolderInfo.actualNames) && rawHolderInfo.actualNames.length > 0) ? rawHolderInfo.actualNames : ["Primary Holder"]);
  const isJoint = Boolean(rawHolderInfo && rawHolderInfo.actualCount > 1 && displayNames.length > 1);
  const primaryCapKey = getDicgcCapacityKeyForOrderedNames(displayNames, isJoint);
  const key = `${primaryCapKey}::${canonBankName}`;
  let accrued = 0;
  if (interestOpts && typeof interestOpts === "object") {
    let elapsed = Number(interestOpts.elapsedDays) || 0;
    if (elapsed <= 0 && interestOpts.startDate && interestOpts.execDate) {
      const sD = interestOpts.startDate instanceof Date ? interestOpts.startDate : new Date(interestOpts.startDate);
      const eD = interestOpts.execDate instanceof Date ? interestOpts.execDate : new Date(interestOpts.execDate);
      if (!Number.isNaN(sD.getTime()) && !Number.isNaN(eD.getTime()) && eD > sD) {
        elapsed = Math.round((eD - sD) / 86400000);
      }
    }
    accrued = Math.round(estimateExistingAccruedInterestAtRisk(
      amt,
      interestOpts.interestRatePct,
      interestOpts.payoutFrequency,
      elapsed
    ));
  }
  const exposedTotal = amt + accrued;
  const prev = Math.round(dicgcUsed[key] || 0);
  const next = prev + exposedTotal;
  const uninsuredDelta = Math.max(0, next - 500000) - Math.max(0, prev - 500000);
  dicgcUsed[key] = next;
  return { key, canonBankName, amount: amt, accrued, exposedTotal, prev, next, uninsuredDelta };
}

function getUniqueRatesFlag(allocations) {
  if (!Array.isArray(allocations) || allocations.length <= 1) return false;
  const rates = new Set(allocations.map(a => Math.round((Number(a.rate) || 0) * 10000)));
  return rates.size > 1;
}

function computePortfolioOptimizationPlan(riskModeOverride = state.riskMode) {
  const execIso = state.executionDate || getTodayLocalIso();
  const execDate = new Date(execIso);
  const rawMode = riskModeOverride || state.riskMode || "safe";
  const effectiveMode = (rawMode === "high_risk")
    ? "high_risk"
    : ((rawMode === "balanced" || rawMode === "partial_risk") ? "balanced" : "safe");
  const rankedBanks = getActiveTargetBanks(state.fdType, null, effectiveMode);
  if (!rankedBanks || rankedBanks.length === 0) return null;

  const sec1Matured = [];
  const sec2BreakMove = [];
  const sec3Verify = [];
  const sec4Retain = [];
  const dicgcUsed = {}; // Tracks cumulative ₹ (principal + accrued interest at risk) per (RealHolderOrderKey::Bank)
  const usedBanksAcrossFds = null; // Pack FDs into fewest top banks until each bank's DICGC/tier headroom is exhausted

  let totalReallocatedPrincipal = 0;
  let totalNetGain = 0;
  let reallocatedUninsured = 0;
  let retainedUninsured = 0;

  const maturedQueue = [];
  const activeEvalQueue = [];

  // Pass 1: Classify only complete & valid deposits (incomplete/invalid rows are strictly excluded)
  getProcessablePortfolio().forEach((item, index) => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (!isDeposit || !item.amount || item.amount <= 0) {
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        retainedUninsuredAmount: 0,
        retainedAccruedRisk: 0,
        reason: "Non-deposit holding (Account/Bond/Demat/Locker)"
      });
      return;
    }

    const rawHolderInfo = resolveEffectiveHolders(item);

    // Fresh Fixed Deposit: treat full amount directly as new capital with zero existing-FD assumptions
    if (item.isFreshDeposit) {
      const itemPayoutFreq = normalizePayoutFrequency(item.payoutFrequency) || "End of the tenure";
      maturedQueue.push({ item, index, matDate: null, rawHolderInfo, itemPayoutFreq, isFreshDeposit: true });
      return;
    }

    // Check Special Sovereign / Statutory Lock-In Schemes (SCSS across any bank/amount, PPF, NSC, KVP, 5-Yr Tax Saver FD)
    const upperBank = (item.companyName || "").toUpperCase();
    const isLegacySbiScss = state.fdType === "senior citizen FD" && item.amount === 3000000 && Math.abs(item.interestRate - 8.2) < 0.001 && (upperBank.includes("SBI") || upperBank.includes("STATE BANK OF INDIA"));
    const detectedScheme = isLegacySbiScss ? { isScss: true, schemeLabel: "SCSS", verifyReason: "" } : detectProtectedSovereignOrLockInScheme(item);
    if (detectedScheme) {
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        startDate: item.startDate,
        execDate,
        payoutFrequency: item.payoutFrequency
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec3Verify.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        holderName: rawHolderInfo.actualNames.join(", "),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + "*",
        currentRate: item.interestRate,
        isScss: detectedScheme.isScss,
        schemeLabel: detectedScheme.schemeLabel,
        verifyReason: detectedScheme.verifyReason || "",
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued
      });
      return;
    }

    if (item.maturityStatus && item.maturityStatus.toLowerCase().includes("locker")) {
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        startDate: item.startDate,
        execDate,
        payoutFrequency: item.payoutFrequency
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: "Mandatory bank locker security deposit - excluded from breaking"
      });
      return;
    }

    const startDate = item.startDate ? new Date(item.startDate) : null;
    const matDate = item.maturityDate ? new Date(item.maturityDate) : null;

    if (!matDate) {
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        startDate: item.startDate,
        execDate,
        payoutFrequency: item.payoutFrequency
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: "Missing maturity date"
      });
      return;
    }

    const itemPayoutFreq = normalizePayoutFrequency(item.payoutFrequency) || "End of the tenure";

    if (matDate <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
      maturedQueue.push({ item, index, matDate, rawHolderInfo, itemPayoutFreq });
      return;
    }

    if (!startDate) {
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed);
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: "Missing start date"
      });
      return;
    }

    const elapsedDays = Math.max(1, Math.round((execDate - startDate) / 86400000));
    const remainingDays = Math.max(1, Math.round((matDate - execDate) / 86400000));
    const originalTenureDays = Math.max(1, Math.round((matDate - startDate) / 86400000));

    if (remainingDays <= 15) {
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        elapsedDays,
        payoutFrequency: itemPayoutFreq
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        elapsedDays,
        remainingDays,
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: `Matures naturally in ${remainingDays} days; hold to maturity with 0% penalty`
      });
      return;
    }

    let penaltyRate = getPrematurePenaltyRate(
      item.companyName,
      item.amount,
      elapsedDays,
      originalTenureDays,
      state.fdType
    );

    const contractedRateDec = (Number(item.interestRate) || 0) / 100;
    const rateDetails = resolveApplicablePrematureRate(
      item.companyName,
      elapsedDays,
      state.fdType,
      item.interestRate
    );

    const forfeitsElapsedInterest =
      Boolean(rateDetails.forfeitsElapsedInterest) ||
      (state.fdType === "NRI FD" && elapsedDays < 365) ||
      elapsedDays < 7;

    let appliedBaseRate = rateDetails.appliedBaseRate;
    let effectiveBreakRate;
    let rateDowngradeCost;
    let penaltyCost;
    let totalBreakCost;

    if (forfeitsElapsedInterest) {
      appliedBaseRate = 0;
      effectiveBreakRate = 0;
      penaltyRate = contractedRateDec;
      rateDowngradeCost = item.amount * contractedRateDec * (elapsedDays / 365);
      penaltyCost = 0;
      totalBreakCost = rateDowngradeCost;
    } else {
      effectiveBreakRate = Math.max(0, appliedBaseRate - penaltyRate);
      rateDowngradeCost = item.amount * Math.max(0, contractedRateDec - appliedBaseRate) * (elapsedDays / 365);
      penaltyCost = item.amount * Math.min(appliedBaseRate, penaltyRate) * (elapsedDays / 365);
      totalBreakCost = rateDowngradeCost + penaltyCost;
    }
    // Compounded status-quo remaining interest matching item payout frequency
    const sqEff = getEffectiveFrequencyMultiplierAndRate(contractedRateDec, itemPayoutFreq, remainingDays);
    const statusQuoRemainingInterest = sqEff.compoundFactor > 1
      ? item.amount * (sqEff.compoundFactor - 1)
      : item.amount * sqEff.effectiveAnnualRate * (remainingDays / 365);

    // Enforce statutory 365-day minimum tenure for new NRE (NRI FD) bookings & match tenure-slab rates to this FD's horizon (or optional Max Tenure cap)
    const itemMaxTenureDays = getRecordMaxTenureDays(item);
    const bookingHorizonDays = itemMaxTenureDays !== null
      ? (state.fdType === "NRI FD" ? Math.max(365, Math.min(remainingDays, itemMaxTenureDays)) : Math.min(remainingDays, itemMaxTenureDays))
      : (state.fdType === "NRI FD" ? Math.max(365, remainingDays) : remainingDays);
    const breakTargetBanks = getActiveTargetBanks(
      state.fdType,
      bookingHorizonDays,
      effectiveMode,
      itemMaxTenureDays !== null ? "within_max" : null
    );
    const breakAllScopedDicgc = getActiveTargetBanks(
      state.fdType,
      bookingHorizonDays,
      effectiveMode,
      itemMaxTenureDays !== null ? "within_max" : null,
      true
    );
    const breakHurdle = computeBreakHurdle(item.amount);

    const prelimPlan = getDynamicDicgcSplit(
      item.amount,
      breakTargetBanks,
      rawHolderInfo,
      null,
      state.bankSplitLimit,
      dicgcUsed,
      false,
      { payoutFrequency: itemPayoutFreq, horizonDays: bookingHorizonDays, evalDays: remainingDays, riskMode: effectiveMode, excludeBankNamesSet: usedBanksAcrossFds, dicgcFallbackPool: breakAllScopedDicgc }
    );
    const prelimNewInterest = item.amount * (prelimPlan.effectiveRate || prelimPlan.rate) * (remainingDays / 365);
    const prelimGain = prelimNewInterest - statusQuoRemainingInterest - totalBreakCost;

    if (prelimGain < breakHurdle) {
      const cardPct = (rateDetails.cardRateForElapsed * 100).toFixed(2);
      const breakPct = (effectiveBreakRate * 100).toFixed(2);
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        elapsedDays,
        payoutFrequency: itemPayoutFreq
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        elapsedDays,
        remainingDays,
        applicableCardRate: rateDetails.cardRateForElapsed,
        appliedBaseRate,
        effectiveBreakRate,
        applicableSlabLabel: rateDetails.slabLabel,
        applicableRateSource: rateDetails.source,
        wasCappedByContracted: rateDetails.wasCappedByContracted,
        penaltyRate,
        penaltyCost,
        rateDowngradeCost,
        totalBreakCost,
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: prelimGain < 0
          ? `Break loss (-${formatInr(Math.abs(prelimGain))}) exceeds yield benefit (${elapsedDays}d applicable ${cardPct}% − ${(penaltyRate * 100).toFixed(1)}% pen = ${breakPct}% break rate; cost ${formatInr(totalBreakCost)})`
          : `Net gain (+${formatInr(prelimGain)}) below ${formatInr(breakHurdle)} hurdle after ${elapsedDays}d applicable ${cardPct}% rate & break cost ${formatInr(totalBreakCost)}`
      });
      return;
    }

    activeEvalQueue.push({
      item,
      index,
      rawHolderInfo,
      itemPayoutFreq,
      elapsedDays,
      remainingDays,
      bookingHorizonDays,
      breakHurdle,
      penaltyRate,
      rateDetails,
      appliedBaseRate,
      effectiveBreakRate,
      rateDowngradeCost,
      penaltyCost,
      totalBreakCost,
      statusQuoRemainingInterest,
      breakTargetBanks,
      breakAllScopedDicgc,
      prelimGain
    });
  });

  // Pass 2a: Allocate Overdue / Matured FDs & Fresh Fixed Deposits (0% exit penalty)
  // If Max Tenure is entered, keep split within that tenure; if left blank, opt for the best split across all tenures.
  maturedQueue.forEach(({ item, index, matDate, rawHolderInfo, itemPayoutFreq, isFreshDeposit = false }) => {
    const rawHolderName = rawHolderInfo.actualNames.join(", ");
    const itemMaxTenureDays = getRecordMaxTenureDays(item);
    const itemMaxTenureLabel = formatMaxTenureShort(item);
    const hasMaxCap = itemMaxTenureDays !== null;
    const targetDays = hasMaxCap
      ? (state.fdType === "NRI FD" ? Math.max(365, itemMaxTenureDays) : itemMaxTenureDays)
      : 666;
    const maturedTargetBanks = getActiveTargetBanks(
      state.fdType,
      hasMaxCap ? targetDays : null,
      effectiveMode,
      hasMaxCap ? "within_max" : "best_overall"
    );
    const maturedAllScopedDicgc = getActiveTargetBanks(
      state.fdType,
      hasMaxCap ? targetDays : null,
      effectiveMode,
      hasMaxCap ? "within_max" : "best_overall",
      true
    );
    const splitPlan = getDynamicDicgcSplit(
      item.amount,
      maturedTargetBanks.length > 0 ? maturedTargetBanks : rankedBanks,
      rawHolderInfo,
      null,
      state.bankSplitLimit,
      dicgcUsed,
      true,
      {
        payoutFrequency: itemPayoutFreq,
        horizonDays: targetDays,
        evalDays: targetDays,
        riskMode: effectiveMode,
        excludeBankNamesSet: usedBanksAcrossFds,
        usePerBankHorizon: true,
        hasMaxCap,
        dicgcFallbackPool: maturedAllScopedDicgc
      }
    );
    (splitPlan.allocations || []).forEach(a => {
      if (usedBanksAcrossFds && a && a.baseBank) usedBanksAcrossFds.add(getCanonicalBankKey(a.baseBank));
    });
    const targetRate = splitPlan.rate;
    const effectiveTargetRate = splitPlan.effectiveRate || targetRate;
    const allocList = splitPlan.allocations || [];
    const totalEarn = allocList.length > 0
      ? allocList.reduce((sum, a) => sum + (Number(a.expectedInterest) || 0), 0)
      : item.amount * effectiveTargetRate * (targetDays / 365);
    const weightedDays = item.amount > 0 && allocList.length > 0
      ? Math.round(allocList.reduce((sum, a) => sum + (Number(a.bookingHorizonDays || targetDays) * (Number(a.amount) || 0)), 0) / item.amount)
      : targetDays;
    const idleGain = isFreshDeposit
      ? 0
      : item.amount * (effectiveTargetRate - 0.03) * (weightedDays / 365);

    totalReallocatedPrincipal += item.amount;
    if (!isFreshDeposit) {
      totalNetGain += idleGain;
    }
    reallocatedUninsured += splitPlan.uninsuredAmount;

    const daysOverdue = (!isFreshDeposit && matDate)
      ? Math.max(1, Math.round((execDate - matDate) / 86400000))
      : 0;

    sec1Matured.push({
      fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
      sourceItemRef: item,
      rowNumber: item.rowNumber || (index + 1),
      isFreshDeposit,
      maxTenureDays: itemMaxTenureDays,
      maxTenureLabel: itemMaxTenureLabel,
      holderName: rawHolderName,
      actualHolders: rawHolderInfo.actualNames,
      actualHolderCount: splitPlan.actualHolderCount,
      payoutFrequency: itemPayoutFreq,
      bank: isFreshDeposit ? "Fresh Investment" : item.companyName,
      amount: item.amount,
      startDate: isFreshDeposit ? "" : item.startDate,
      maturityDate: isFreshDeposit ? "" : item.maturityDate,
      currentRate: isFreshDeposit ? 0 : item.interestRate,
      penaltyRate: 0.0,
      moveToBank: splitPlan.bank,
      allocations: splitPlan.allocations,
      uninsuredAmount: splitPlan.uninsuredAmount,
      reusedBankFromEarlierFd: Boolean(splitPlan.reusedBankFromEarlierFd),
      tenure: splitPlan.tenure,
      tenureDays: weightedDays,
      hasVariableSlabTenure: !hasMaxCap,
      nreMinTenureApplied: state.fdType === "NRI FD" && itemMaxTenureDays !== null && itemMaxTenureDays < 365,
      newRate: `${(targetRate * 100).toFixed(2)}%`,
      isBlendedRate: getUniqueRatesFlag(splitPlan.allocations),
      effectiveRateLabel: `${(effectiveTargetRate * 100).toFixed(2)}%`,
      gain: idleGain,
      gainFormatted: isFreshDeposit ? "" : `+${formatInr(idleGain)}`,
      totalEarn,
      subGain: isFreshDeposit ? "" : `(+${formatInr(totalEarn)} gross)`,
      daysOverdue
    });
  });

  // Pass 2b: Allocate active break candidates (highest net gain first) against true remaining DICGC slots
  activeEvalQueue.sort((a, b) => b.prelimGain - a.prelimGain);
  activeEvalQueue.forEach(ctx => {
    const {
      item,
      index,
      rawHolderInfo,
      itemPayoutFreq,
      elapsedDays,
      remainingDays,
      bookingHorizonDays,
      breakHurdle,
      penaltyRate,
      rateDetails,
      appliedBaseRate,
      effectiveBreakRate,
      rateDowngradeCost,
      penaltyCost,
      totalBreakCost,
      statusQuoRemainingInterest,
      breakTargetBanks,
      breakAllScopedDicgc
    } = ctx;
    const rawHolderName = rawHolderInfo.actualNames.join(", ");
    const safeBookingDays = bookingHorizonDays || (state.fdType === "NRI FD" ? Math.max(365, remainingDays) : remainingDays);
    const activeBreakHurdle = breakHurdle || computeBreakHurdle(item.amount);

    const previewPlan = getDynamicDicgcSplit(
      item.amount,
      breakTargetBanks,
      rawHolderInfo,
      null,
      state.bankSplitLimit,
      dicgcUsed,
      false,
      { payoutFrequency: itemPayoutFreq, horizonDays: safeBookingDays, evalDays: remainingDays, riskMode: effectiveMode, excludeBankNamesSet: usedBanksAcrossFds, dicgcFallbackPool: breakAllScopedDicgc }
    );
    const targetRate = previewPlan.rate;
    const effectiveTargetRate = previewPlan.effectiveRate || targetRate;
    const newExpectedInterest = item.amount * effectiveTargetRate * (remainingDays / 365);
    const netGain = newExpectedInterest - statusQuoRemainingInterest - totalBreakCost;

    if (netGain >= activeBreakHurdle) {
      const splitPlan = getDynamicDicgcSplit(
        item.amount,
        breakTargetBanks,
        rawHolderInfo,
        null,
        state.bankSplitLimit,
        dicgcUsed,
        true,
        { payoutFrequency: itemPayoutFreq, horizonDays: safeBookingDays, evalDays: remainingDays, riskMode: effectiveMode, excludeBankNamesSet: usedBanksAcrossFds, dicgcFallbackPool: breakAllScopedDicgc }
      );
      (splitPlan.allocations || []).forEach(a => {
        if (usedBanksAcrossFds && a && a.baseBank) usedBanksAcrossFds.add(getCanonicalBankKey(a.baseBank));
      });
      totalReallocatedPrincipal += item.amount;
      totalNetGain += netGain;
      reallocatedUninsured += splitPlan.uninsuredAmount;

      const rateSpread = (effectiveTargetRate * 100) - item.interestRate;
      const isTypoDate = item.maturityDate.startsWith("2030") || item.maturityDate.startsWith("2031");
      const isSameBankRebook = (splitPlan.allocations || []).some(a => isSameCanonicalBank(a.baseBank, item.companyName));
      const nroPostTaxGain = state.fdType === "NRO FD" ? Math.round(netGain * (1 - 0.312)) : null;

      sec2BreakMove.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        maxTenureDays: getRecordMaxTenureDays(item),
        maxTenureLabel: formatMaxTenureShort(item),
        holderName: rawHolderName,
        actualHolders: rawHolderInfo.actualNames,
        actualHolderCount: splitPlan.actualHolderCount,
        payoutFrequency: itemPayoutFreq,
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + (isTypoDate ? "*" : ""),
        currentRate: item.interestRate,
        applicableCardRate: rateDetails.cardRateForElapsed,
        appliedBaseRate,
        effectiveBreakRate,
        applicableSlabLabel: rateDetails.slabLabel,
        applicableRateSource: rateDetails.source,
        wasCappedByContracted: rateDetails.wasCappedByContracted,
        penaltyRate,
        penaltyCost,
        rateDowngradeCost,
        totalBreakCost,
        elapsedDays,
        remainingDays,
        bookingHorizonDays: safeBookingDays,
        nreMinTenureApplied: state.fdType === "NRI FD" && remainingDays < 365,
        isSameBankRebook,
        reusedBankFromEarlierFd: Boolean(splitPlan.reusedBankFromEarlierFd),
        breakHurdleApplied: activeBreakHurdle,
        nroPostTaxGain,
        rateSpread,
        moveToBank: splitPlan.bank,
        allocations: splitPlan.allocations,
        uninsuredAmount: splitPlan.uninsuredAmount,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        isBlendedRate: getUniqueRatesFlag(splitPlan.allocations),
        effectiveRateLabel: `${(effectiveTargetRate * 100).toFixed(2)}%`,
        gain: netGain,
        gainFormatted: `+${formatInr(netGain)}`
      });
    } else {
      const cardPct = (rateDetails.cardRateForElapsed * 100).toFixed(2);
      const breakPct = (effectiveBreakRate * 100).toFixed(2);
      const seedInfo = seedExistingDepositDicgcExposure(item.companyName, item.amount, rawHolderInfo, null, dicgcUsed, {
        interestRatePct: item.interestRate,
        elapsedDays,
        payoutFrequency: itemPayoutFreq
      });
      retainedUninsured += seedInfo.uninsuredDelta;
      sec4Retain.push({
        ...item,
        sourceItemRef: item,
        rowNumber: item.rowNumber || (index + 1),
        elapsedDays,
        remainingDays,
        applicableCardRate: rateDetails.cardRateForElapsed,
        appliedBaseRate,
        effectiveBreakRate,
        applicableSlabLabel: rateDetails.slabLabel,
        applicableRateSource: rateDetails.source,
        wasCappedByContracted: rateDetails.wasCappedByContracted,
        penaltyRate,
        penaltyCost,
        rateDowngradeCost,
        totalBreakCost,
        retainedUninsuredAmount: seedInfo.uninsuredDelta,
        retainedAccruedRisk: seedInfo.accrued,
        reason: netGain < 0
          ? `Break loss (-${formatInr(Math.abs(netGain))}) exceeds yield benefit (${elapsedDays}d applicable ${cardPct}% − ${(penaltyRate * 100).toFixed(1)}% pen = ${breakPct}% break rate; cost ${formatInr(totalBreakCost)})`
          : `Net gain (+${formatInr(netGain)}) below ${formatInr(activeBreakHurdle)} hurdle after ${elapsedDays}d applicable ${cardPct}% rate & break cost ${formatInr(totalBreakCost)}`
      });
    }
  });

  sec2BreakMove.sort((a, b) => b.gain - a.gain);

  // Portfolio-wide DICGC limit check across ALL committed bank-capacity buckets (including retained FDs at any bank)
  let cumulativeUninsured = 0;
  Object.values(dicgcUsed).forEach((amt) => {
    const roundedAmt = Math.round(Number(amt) || 0);
    if (roundedAmt > 500000) cumulativeUninsured += (roundedAmt - 500000);
  });
  const totalUninsured = Math.max(reallocatedUninsured + retainedUninsured, cumulativeUninsured);

  return {
    strategyKey: effectiveMode,
    executionDate: execIso,
    totalReallocatedPrincipal,
    totalNetGain,
    reallocatedUninsured,
    retainedUninsured,
    totalUninsured,
    sec1Matured,
    sec2BreakMove,
    sec3Verify,
    sec4Retain
  };
}

function runOptimization() {
  state.executionDate = getTodayLocalIso();
  const plan = computePortfolioOptimizationPlan(state.riskMode);
  if (!plan) {
    state.analysisResults = null;
    const resSec = document.getElementById("resultsSection");
    if (resSec) resSec.style.display = "none";
    return;
  }

  state.analysisResults = plan;

  updateAnalysisSummaryCards();
  renderChecklistReport();

  const resSec = document.getElementById("resultsSection");
  if (resSec) resSec.style.display = "block";
}

function updateAnalysisSummaryCards() {
  const res = state.analysisResults;
  if (!res) return;

  const kpiGain = document.getElementById("kpiNetGain");
  const kpiCap = document.getElementById("kpiCapitalReallocated");
  const kpiAct = document.getElementById("kpiActionCount");
  const kpiActDesc = document.getElementById("kpiActionDesc");

  const allFreshOnly = res.sec1Matured.length > 0 && res.sec1Matured.every(it => it && it.isFreshDeposit) && res.sec2BreakMove.length === 0 && res.sec3Verify.length === 0;
  const kpiGainCard = kpiGain ? kpiGain.closest(".kpi-card") : null;
  const kpiRowEl = kpiGainCard ? kpiGainCard.closest(".kpi-row") : null;
  if (kpiGainCard) {
    kpiGainCard.style.display = allFreshOnly ? "none" : "";
  }
  if (kpiRowEl) {
    kpiRowEl.classList.toggle("kpi-row-fresh", allFreshOnly);
    kpiRowEl.style.gridTemplateColumns = "";
  }
  if (kpiGain && !allFreshOnly) kpiGain.textContent = `+${formatInr(res.totalNetGain)}`;
  if (kpiCap) kpiCap.textContent = formatInr(res.totalReallocatedPrincipal);
  if (kpiAct) kpiAct.textContent = fmt("kpiFdsSuffix", { count: res.sec1Matured.length + res.sec2BreakMove.length });
  if (kpiActDesc) {
    const allFreshSec1 = res.sec1Matured.length > 0 && res.sec1Matured.every(it => it && it.isFreshDeposit);
    kpiActDesc.textContent = allFreshSec1 && res.sec2BreakMove.length === 0
      ? `${res.sec1Matured.length} fresh FD${res.sec1Matured.length === 1 ? "" : "s"} • new capital`
      : fmt("kpiMaturedSwitches", { matured: res.sec1Matured.length, switches: res.sec2BreakMove.length });
  }

  const dicgcStat = document.getElementById("kpiDicgcStatus");
  const dicgcDesc = document.getElementById("kpiDicgcDesc");
  if (res.totalUninsured > 0) {
    if (dicgcStat) { dicgcStat.textContent = t("kpiAlert"); dicgcStat.style.color = "#DC2626"; }
    if (dicgcDesc) dicgcDesc.textContent = fmt("kpiDicgcOver", { amt: formatInr(res.totalUninsured) });
  } else {
    if (dicgcStat) { dicgcStat.textContent = "100%"; dicgcStat.style.color = "#16325C"; }
    if (dicgcDesc) dicgcDesc.textContent = t("kpiDicgcSafe");
  }

  const resSub = document.getElementById("resultsStrategySubtitle");
  if (resSub) {
    const actualJointNames = getPortfolioActualHoldersSummary();
    const holderCnt = Math.max(1, actualJointNames.length || 1);
    const modeLabel = holderCnt > 1
      ? `${holderCnt} Account Holders`
      : "1 Account Holder";
    const riskLabel = state.riskMode === "high_risk"
      ? "🚀 High-Risk, High-Return"
      : (state.riskMode === "balanced" || state.riskMode === "partial_risk" ? "⚖️ Balanced" : "🛡️ Safe");
    const bankScopeLabel = state.bankSelectionMode === "selected"
      ? (state.bankFilterMode === "exclude"
        ? `Excluded Banks (${getSelectedBankSet().size} excluded • ${getActiveTargetBanks(state.fdType).length} active)`
        : `Included Banks (${getSelectedBankSet().size})`)
      : "All Banks";
    resSub.textContent = `${modeLabel} • ${riskLabel} • ${bankScopeLabel}`;
  }
}

// ============================================================================
// LOCALIZED, OVERFLOW-FREE MULTI-PAGE LANDSCAPE A4 REPORT RENDERER
// ============================================================================

function formatLocalizedAllocations(allocations, fallbackText) {
  if (!allocations || !allocations.length) return fallbackText || "";
  return allocations.map(a => {
    const bankDisplay = a.bank.replace(" (Joint)", t("jointSuffix"));
    return `${bankDisplay} (${formatInr(a.amount)})`;
  }).join(" + ");
}

function getBankProsConsOneLiner(bankNameOrObj, fdType = state.fdType, allocAmount = 0, uninsuredAmount = null, overrideRate = null) {
  const cleanName = typeof bankNameOrObj === "string"
    ? stripJointSuffix(bankNameOrObj)
    : (bankNameOrObj && (bankNameOrObj.bank || bankNameOrObj.name) ? stripJointSuffix(bankNameOrObj.bank || bankNameOrObj.name) : "");
  const raw = findRbiBankRecord(cleanName) || (typeof bankNameOrObj === "object" ? bankNameOrObj : null);
  if (!raw) return "+ RBI-regulated bank | − Verify rating & exit terms";

  const strength = getBankStrengthInfo(raw);
  const rate = (typeof overrideRate === "number" && Number.isFinite(overrideRate) && overrideRate > 0)
    ? overrideRate
    : getCategoryRateForBank(raw, fdType);
  const ratePct = rate > 0 ? `${(rate * 100).toFixed(2)}%` : "N/A";
  const cat = String(raw.category || "").toLowerCase();
  const penStr = String(raw.penalty || "").toLowerCase();
  const amtNum = Number(allocAmount) || 0;
  const isExceedingInsured = typeof uninsuredAmount === "number" && !Number.isNaN(uninsuredAmount)
    ? uninsuredAmount > 0
    : amtNum > 500000;

  const pros = [];
  if (rate >= 0.08) pros.push(`High ${ratePct} yield`);
  else if (cat.includes("public sector")) pros.push(`PSU safety`);
  else pros.push(`${ratePct} rate`);

  if (strength.rating === "CRISIL AAA" || strength.rating === "CRISIL AA+" || strength.rating === "CRISIL AA") {
    pros.push(strength.rating);
  }
  if (strength.car >= 20 && pros.length < 2) {
    pros.push(`${strength.car.toFixed(1)}% CAR`);
  } else if (strength.gnpa <= 2.3 && pros.length < 2) {
    pros.push(`Low ${strength.gnpa.toFixed(1)}% GNPA`);
  }
  const hasZeroPenalty = /(?:^|[^\d.])0+(?:\.0+)?\s*%/.test(penStr);
  if (hasZeroPenalty && pros.length < 2) {
    pros.push("0% pen >6m");
  } else if (penStr.includes("0.5") && pros.length < 2) {
    pros.push("Low 0.5% pen");
  }

  let minus = "";
  if (strength.hasPoorRating) {
    minus = isExceedingInsured ? `${strength.rating} (>₹5L exposure)` : `${strength.rating} (₹5L cap)`;
  } else if (strength.gnpa >= 4.0) {
    minus = isExceedingInsured ? `High ${strength.gnpa.toFixed(1)}% GNPA (>₹5L exposure)` : `High ${strength.gnpa.toFixed(1)}% GNPA (₹5L cap)`;
  } else if (strength.car < 14.0) {
    minus = isExceedingInsured ? `Low ${strength.car.toFixed(1)}% CAR (>₹5L exposure)` : `Low ${strength.car.toFixed(1)}% CAR (₹5L cap)`;
  } else if (cat.includes("public sector")) {
    minus = isExceedingInsured ? "Lower FD rate, >₹5L P+int exposure" : "Lower FD rate";
  } else if (cat.includes("small finance")) {
    if (isExceedingInsured) {
      minus = hasZeroPenalty ? "SFB concentration risk (>₹5L)" : "1% pen., SFB risk (>₹5L)";
    } else {
      minus = hasZeroPenalty ? "0% pen >6m, 100% DICGC insured" : "1% pen., 100% DICGC insured";
    }
  } else if (penStr.includes("0.5")) {
    minus = isExceedingInsured ? "Moderate yield, >₹5L P+int exposure" : "Moderate yield vs SFBs";
  } else {
    minus = isExceedingInsured ? "1% exit pen., >₹5L P+int exposure" : "1% exit pen., moderate yield";
  }

  return `+ ${pros.slice(0, 2).join(", ")} | − ${minus}`;
}

function parseIsoDateOnlyLocal(isoStr) {
  const clean = String(isoStr || "").replace(/\*/g, "").trim();
  const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatCompactYmdFromDays(totalDays, startIso = null, endIso = null) {
  if (startIso && endIso) {
    const s = parseIsoDateOnlyLocal(startIso);
    const e = parseIsoDateOnlyLocal(endIso);
    if (s && e && e >= s) {
      let years = e.getFullYear() - s.getFullYear();
      let months = e.getMonth() - s.getMonth();
      let days = e.getDate() - s.getDate();
      if (days < 0) {
        months -= 1;
        const prevMonthLastDay = new Date(e.getFullYear(), e.getMonth(), 0).getDate();
        days += prevMonthLastDay;
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      return `${years}y ${months}m ${days}d`;
    }
  }
  const safeDays = Math.max(0, Math.round(Number(totalDays) || 0));
  const years = Math.floor(safeDays / 365);
  const remAfterYears = safeDays - (years * 365);
  const months = Math.floor(remAfterYears / 30);
  const days = remAfterYears - (months * 30);
  return `${years}y ${months}m ${days}d`;
}

function formatSlabOrDaysCompact(rawLabel, fallbackDays = null, startIso = null, endIso = null) {
  const cleaned = cleanUiDashText(String(rawLabel || "").trim());
  const singleDayMatch = cleaned.match(/^(\d+)\s*(?:d|day|days)(?:\s*slab)?$/i);
  if (singleDayMatch) {
    const dNum = parseInt(singleDayMatch[1], 10);
    if (Number.isFinite(dNum) && dNum > 0) {
      const useExactDates = Boolean(startIso && endIso && fallbackDays && Math.abs(dNum - Number(fallbackDays)) <= 1);
      return formatCompactYmdFromDays(dNum, useExactDates ? startIso : null, useExactDates ? endIso : null);
    }
  }
  if ((!cleaned || cleaned === "—") && Number(fallbackDays) > 0) {
    return formatCompactYmdFromDays(Number(fallbackDays), startIso, endIso);
  }
  return cleaned || "—";
}

function renderAllocationSubtable(item, isSimple = false) {
  const rawList = (item.allocations && item.allocations.length)
    ? item.allocations
    : [{ bank: item.moveToBank, amount: item.amount, tenure: item.tenure }];
  const totalSplit = rawList.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
  const rowsHtml = rawList.map(a => {
    const lookupBank = String(a.baseBank || a.bank || "");
    const bankDisplay = String(a.bank || "").replace(" (Joint)", t("jointSuffix"));
    const crisil = getBankCrisilRating(lookupBank);
    const metaTags = [];
    if (crisil) metaTags.push(crisil);
    if (item.bank && isSameCanonicalBank(lookupBank, item.bank)) metaTags.push("Same-Bank Rebook");
    if (item.nreMinTenureApplied) metaTags.push("NRE 365d min");
    if (item.reusedBankFromEarlierFd) metaTags.push("Reused (pool full)");
    const crisilHtml = metaTags.length ? `<div class="rep-sub-rating">${escapeHtml(metaTags.join(" · "))}</div>` : "";
    const rateDisplay = typeof a.rate === "number" && !isNaN(a.rate)
      ? `${(a.rate * 100).toFixed(2)}%`
      : String(item.newRate || "—");
    const isBreakItem = typeof item.remainingDays === "number" && item.remainingDays > 0 && Boolean(item.maturityDate);
    const tenureFallbackDays = Number(a.bookingHorizonDays || item.bookingHorizonDays || item.remainingDays || item.tenureDays || 0) || null;
    const tenureDisplay = formatSlabOrDaysCompact(
      a.tenure || item.tenure || "—",
      tenureFallbackDays,
      isBreakItem ? state.executionDate : null,
      isBreakItem ? item.maturityDate : null
    );
    const prosConsText = getBankProsConsOneLiner(
      lookupBank,
      state.fdType,
      Number(a.amount) || 0,
      typeof a.uninsuredAmount === "number" ? a.uninsuredAmount : null,
      typeof a.rate === "number" ? a.rate : null
    );
    return `
      <tr>
        <td class="rep-sub-bank"><div>${escapeHtml(bankDisplay)}</div>${crisilHtml}</td>
        <td class="rep-sub-amt">${formatInr(a.amount)}</td>
        <td class="rep-sub-rate">${escapeHtml(rateDisplay)}</td>
        <td class="rep-sub-tenure">${escapeHtml(tenureDisplay)}</td>
        ${isSimple ? "" : `<td class="rep-sub-notes">${escapeHtml(prosConsText)}</td>`}
      </tr>
    `;
  }).join("");

  return `
    <table class="rep-split-subtable${isSimple ? " rep-split-subtable-simple" : ""}">
      <thead>
        <tr>
          <th class="rep-sub-bank">Bank Name</th>
          <th class="rep-sub-amt">Amount</th>
          <th class="rep-sub-rate">Rate</th>
          <th class="rep-sub-tenure">Tenure</th>
          ${isSimple ? "" : `<th class="rep-sub-notes">Notes (+ / −)</th>`}
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
      <tfoot>
        <tr class="rep-split-total-row">
          <td class="rep-sub-bank">Total</td>
          <td class="rep-sub-amt">${formatInr(totalSplit)}</td>
          <td class="rep-sub-rate">—</td>
          <td class="rep-sub-tenure">${rawList.length} ${rawList.length === 1 ? "Bank" : "Splits"}</td>
          ${isSimple ? "" : `<td class="rep-sub-notes">Verified RBI bank profile</td>`}
        </tr>
      </tfoot>
    </table>
  `;
}

function renderAmountAndDatesCell(item) {
  if (item && item.isFreshDeposit) {
    return `<td class="col-rep-amt"><div class="rep-cell-bold">${formatInr(item.amount)}</div><div class="rep-cell-dates">Fresh Capital</div><div class="rep-cell-dates">New Investment</div></td>`;
  }
  return `<td class="col-rep-amt"><div class="rep-cell-bold">${formatInr(item.amount)}</div><div class="rep-cell-dates">Start: ${escapeHtml(formatIsoToDdmmyyyy(item.startDate))}</div><div class="rep-cell-dates">Mat: ${escapeHtml(formatIsoToDdmmyyyy(item.maturityDate))}</div></td>`;
}

function renderFdNoCell(item) {
  return `<td class="col-rep-fdno"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblRow", { row: item.rowNumber }))}</div></td>`;
}

function renderSourceBankCell(item, metaHtml) {
  const crisil = getBankCrisilRating(item.bank);
  const ratingHtml = crisil ? `<div class="rep-cell-rating">${escapeHtml(crisil)}</div>` : "";
  return `<td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div>${ratingHtml}${metaHtml}</td>`;
}

function getJustificationBullets(type, item) {
  if (type === "sec3") {
    const srcRating = getBankCrisilRating(item.bank) || "Sovereign/PSU";
    return [
      `Matches SCSS (₹30L, 5 yrs, 8.20%) at ${item.bank} (${srcRating}).`,
      "Retain to avoid mandatory 1.5% premature exit penalty (₹45,000 loss)."
    ];
  }

  const bullets = [];
  if (type === "sec1") {
    if (item.isFreshDeposit) {
      bullets.push(`Fresh investment of ${formatInr(item.amount)} allocated directly to top RBI banks (no existing FD break or switch gain).`);
    } else {
      bullets.push(`Matured ${formatCompactYmdFromDays(item.daysOverdue)} ago (0% penalty); reinvesting ${formatInr(item.amount)} adds +${formatInr(item.gain)} extra interest.`);
    }
  } else {
    const appPct = typeof item.applicableCardRate === "number" ? (item.applicableCardRate * 100).toFixed(2) : Number(item.currentRate || 0).toFixed(2);
    const brkPct = typeof item.effectiveBreakRate === "number" ? (item.effectiveBreakRate * 100).toFixed(2) : appPct;
    const totCost = typeof item.totalBreakCost === "number" ? item.totalBreakCost : (item.penaltyCost || 0);
    bullets.push(`${formatCompactYmdFromDays(item.elapsedDays, item.startDate, state.executionDate)} elapsed (${item.applicableSlabLabel || formatCompactYmdFromDays(item.elapsedDays, item.startDate, state.executionDate)}): applicable ${appPct}% − ${(item.penaltyRate * 100).toFixed(1)}% penalty = ${brkPct}% (break cost ${formatInr(totCost)}); +${item.rateSpread.toFixed(2)}% gain over ${formatCompactYmdFromDays(item.remainingDays, state.executionDate, item.maturityDate)} yields +${formatInr(item.gain)} net.`);
  }

  const rawAllocs = (item.allocations && item.allocations.length)
    ? item.allocations
    : [{ bank: item.moveToBank, amount: item.amount }];

  const groupedByBaseBank = new Map();
  rawAllocs.forEach(a => {
    const baseName = stripJointSuffix(a.baseBank || a.bank);
    const existing = groupedByBaseBank.get(baseName) || {
      baseName, totalAmt: 0, slotCount: 0, rate: a.rate,
      hasExactDicgc: false, accruedAtRisk: 0, insuredAmount: 0, uninsuredAmount: 0
    };
    existing.totalAmt += Number(a.amount) || 0;
    existing.slotCount += 1;
    if (typeof a.rate === "number" && !Number.isNaN(a.rate)) existing.rate = a.rate;
    if (typeof a.uninsuredAmount === "number" && !Number.isNaN(a.uninsuredAmount)) {
      existing.hasExactDicgc = true;
      existing.accruedAtRisk += Number(a.accruedInterestAtRisk) || 0;
      existing.insuredAmount += Number(a.insuredAmount) || 0;
      existing.uninsuredAmount += Number(a.uninsuredAmount) || 0;
    }
    groupedByBaseBank.set(baseName, existing);
  });

  groupedByBaseBank.forEach(entry => {
    const strength = getBankStrengthInfo(entry.baseName);
    const rateTxt = typeof entry.rate === "number" ? `${(entry.rate * 100).toFixed(2)}%` : String(item.newRate || "");
    const insuredCap = Math.max(1, entry.slotCount) * 500000;
    const totalExposed = entry.hasExactDicgc ? (entry.totalAmt + entry.accruedAtRisk) : entry.totalAmt;
    const insuredPart = entry.hasExactDicgc ? entry.insuredAmount : Math.min(insuredCap, entry.totalAmt);
    const uninsuredPart = entry.hasExactDicgc ? entry.uninsuredAmount : Math.max(0, entry.totalAmt - insuredCap);

    if (uninsuredPart > 0) {
      bullets.push(`${entry.baseName} (${strength.rating}, ${rateTxt}): ${formatInr(insuredPart)} DICGC-insured + ${formatInr(uninsuredPart)} uninsured exposure (principal + accrued interest; ₹5L/capacity limit).`);
    } else if (strength.isPoorBank) {
      bullets.push(`${entry.baseName} (${strength.rating}, GNPA ${strength.gnpa.toFixed(1)}%): Strictly capped ≤ ₹5L DICGC limit.`);
    } else {
      bullets.push(`${entry.baseName} (${strength.rating}, ${rateTxt}): Top rate & 100% DICGC-insured (${formatInr(totalExposed)} P+accrued within ₹5L/capacity).`);
    }
  });

  if (rawAllocs.length > 1) {
    bullets.push(`Split into ${rawAllocs.length} tranches to preserve safety caps.`);
  }

  return bullets;
}

function buildJustBankAndSafetyCells(allocs, fallbackBank, fallbackAmt, fallbackRate) {
  const rawAllocs = (allocs && allocs.length)
    ? allocs
    : [{ bank: fallbackBank, amount: fallbackAmt, rate: fallbackRate }];

  const grouped = new Map();
  rawAllocs.forEach(a => {
    const baseName = stripJointSuffix(a.baseBank || a.bank);
    const prev = grouped.get(baseName) || {
      baseName, totalAmt: 0, slotCount: 0, rate: a.rate,
      hasExactDicgc: false, accruedAtRisk: 0, insuredAmount: 0, uninsuredAmount: 0
    };
    prev.totalAmt += Number(a.amount) || 0;
    prev.slotCount += 1;
    if (typeof a.rate === "number" && !isNaN(a.rate)) prev.rate = a.rate;
    if (typeof a.uninsuredAmount === "number" && !Number.isNaN(a.uninsuredAmount)) {
      prev.hasExactDicgc = true;
      prev.accruedAtRisk += Number(a.accruedInterestAtRisk) || 0;
      prev.insuredAmount += Number(a.insuredAmount) || 0;
      prev.uninsuredAmount += Number(a.uninsuredAmount) || 0;
    }
    grouped.set(baseName, prev);
  });

  const targetLines = [];
  const safetyLines = [];

  grouped.forEach(entry => {
    const strength = getBankStrengthInfo(entry.baseName);
    const rateTxt = typeof entry.rate === "number" && !isNaN(entry.rate)
      ? `${(entry.rate * 100).toFixed(2)}%`
      : String(fallbackRate || "—");
    const insuredCap = Math.max(1, entry.slotCount) * 500000;
    const totalExposed = entry.hasExactDicgc ? (entry.totalAmt + entry.accruedAtRisk) : entry.totalAmt;
    const insuredPart = entry.hasExactDicgc ? entry.insuredAmount : Math.min(insuredCap, entry.totalAmt);
    const uninsuredPart = entry.hasExactDicgc ? entry.uninsuredAmount : Math.max(0, entry.totalAmt - insuredCap);

    targetLines.push(
      `<div class="just-target-line"><strong>${escapeHtml(entry.baseName)}</strong> (${formatInr(entry.totalAmt)} @ ${formatRateWithAggregatorMarker(rateTxt, entry.baseName, true)})<br><span class="rep-cell-muted">${escapeHtml(strength.rating)}, CAR ${strength.car.toFixed(1)}%, GNPA ${strength.gnpa.toFixed(1)}%</span></div>`
    );

    if (uninsuredPart > 0) {
      if (strength.isPoorBank) {
        safetyLines.push(
          `<div class="just-target-line"><strong>Capped ≤ ₹5L DICGC (${escapeHtml(strength.rating)}):</strong> ${formatInr(insuredPart)} DICGC-insured + ${formatInr(uninsuredPart)} uninsured exposure (principal + accrued interest).</div>`
        );
      } else if (state.riskMode !== "safe") {
        safetyLines.push(
          `<div class="just-target-line"><strong>${state.riskMode === "high_risk" ? "High-Risk, High-Return:" : "Balanced:"}</strong> ${formatInr(insuredPart)} DICGC-insured + ${formatInr(uninsuredPart)} uninsured exposure (principal + accrued interest; ${escapeHtml(strength.rating)}).</div>`
        );
      } else {
        safetyLines.push(
          `<div class="just-target-line"><strong>Above ₹5L DICGC Cap:</strong> ${formatInr(insuredPart)} DICGC-insured + ${formatInr(uninsuredPart)} uninsured exposure (${state.bankSelectionMode === "selected" ? (state.bankFilterMode === "exclude" ? "uncheck excluded banks to split further" : "select more banks to split further") : "principal + accrued interest exceeds insured limit"}).</div>`
        );
      }
    } else if (strength.isPoorBank) {
      safetyLines.push(
        `<div class="just-target-line"><strong>Capped ≤ ₹5L DICGC:</strong> Lower credit/ratio (${escapeHtml(strength.rating)}) restricted strictly within ₹5L/capacity.</div>`
      );
    } else {
      safetyLines.push(
        `<div class="just-target-line"><strong>100% DICGC Safe:</strong> Fully covered within ${formatInr(insuredCap)} insurance limit (${entry.slotCount} capacity slot${entry.slotCount > 1 ? "s" : ""}; P+accrued ${formatInr(totalExposed)}).</div>`
      );
    }
  });

  return {
    targetHtml: targetLines.join(""),
    safetyHtml: safetyLines.join("")
  };
}

function formatRateWithAggregatorMarker(rateText, bankName) {
  const safe = escapeHtml(rateText || "—");
  const rec = typeof findRbiBankRecord === "function" ? findRbiBankRecord(bankName) : null;
  if (!rec || !/aggregator/i.test(String(rec.rate_source || ""))) return safe;
  const providerName = getAggregatorProviderName(rec.rate_source);
  const aggVer = rec.aggregator_updated_at ? formatBankSyncTimestampIst(rec.aggregator_updated_at) : null;
  const aggDate = aggVer && aggVer.dateOnly !== "—" ? aggVer.dateOnly : "";
  const tooltip = escapeHtml(
    aggDate
      ? `Taken from Aggregator (${providerName}, Updated ${aggDate})`
      : `Taken from Aggregator (${providerName})`
  );
  return `<span class="br-rate-aggregator" title="${tooltip}">${safe}</span>`;
}

function renderJustificationTableSection(res) {
  const rows = [];

  (res.sec1Matured || []).forEach(item => {
    const { targetHtml, safetyHtml } = buildJustBankAndSafetyCells(item.allocations, item.moveToBank, item.amount, item.newRate);
    const splitNote = (item.allocations && item.allocations.length > 1)
      ? ` Split across ${item.allocations.length} tranches to stay within safety limits.`
      : "";
    rows.push(`
      <tr>
        <td class="just-col-fd"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div><span class="just-action-pill just-pill-matured">${item.isFreshDeposit ? "Fresh — Invest" : "Matured — Move"}</span></td>
        <td class="just-col-existing"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div>${item.isFreshDeposit ? `${formatInr(item.amount)} (New capital)` : `${formatInr(item.amount)} @ ${Number(item.currentRate || 0).toFixed(2)}%`}</div><div class="rep-cell-muted">${item.isFreshDeposit ? "New FD" : `${item.daysOverdue}d overdue`}</div></td>
        <td class="just-col-econ">${item.isFreshDeposit ? `Fresh investment capital allocated directly to optimal RBI banks at <strong>${escapeHtml(item.newRate)}</strong> with zero existing-FD break penalty.${escapeHtml(splitNote)}` : `Matured FD earns ~3.0% savings rate with <strong>0% exit penalty</strong>; moving to ${escapeHtml(item.newRate)} captures higher yield immediately.${escapeHtml(splitNote)}`}</td>
        <td class="just-col-target">${targetHtml}</td>
        <td class="just-col-safety">${safetyHtml}</td>
        <td class="just-col-outcome"><div class="rep-cell-bold">${formatRateWithAggregatorMarker(item.newRate, item.moveToBank)}</div>${item.isFreshDeposit ? `<div class="rep-cell-muted">New Capital</div>` : `<div class="rep-cell-green">${escapeHtml(item.gainFormatted)}</div><div class="rep-cell-muted">Gross: ${formatInr(item.totalEarn)}</div>`}</td>
      </tr>
    `);
  });

  (res.sec2BreakMove || []).forEach(item => {
    const { targetHtml, safetyHtml } = buildJustBankAndSafetyCells(item.allocations, item.moveToBank, item.amount, item.newRate);
    const splitNote = (item.allocations && item.allocations.length > 1)
      ? ` Diversified across ${item.allocations.length} tranches to enforce bank caps.`
      : "";
    const cardPct = typeof item.applicableCardRate === "number" ? (item.applicableCardRate * 100).toFixed(2) : Number(item.currentRate || 0).toFixed(2);
    const basePct = typeof item.appliedBaseRate === "number" ? (item.appliedBaseRate * 100).toFixed(2) : cardPct;
    const brkPct = typeof item.effectiveBreakRate === "number" ? (item.effectiveBreakRate * 100).toFixed(2) : basePct;
    const totCost = typeof item.totalBreakCost === "number" ? item.totalBreakCost : (item.penaltyCost || 0);
    const capNote = item.wasCappedByContracted ? ` (slab ${cardPct}% capped at contracted ${Number(item.currentRate || 0).toFixed(2)}%)` : "";
    rows.push(`
      <tr>
        <td class="just-col-fd"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div><span class="just-action-pill just-pill-move">Break &amp; Move</span></td>
        <td class="just-col-existing"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div>${formatInr(item.amount)} @ ${Number(item.currentRate || 0).toFixed(2)}%</div><div class="rep-cell-muted">Applicable (${formatCompactYmdFromDays(item.elapsedDays, item.startDate, state.executionDate)}): ${basePct}%${item.wasCappedByContracted ? ` (slab ${cardPct}%)` : ""}</div><div class="rep-cell-muted">${formatCompactYmdFromDays(item.remainingDays, state.executionDate, item.maturityDate)} left</div></td>
        <td class="just-col-econ"><strong>Elapsed ${formatCompactYmdFromDays(item.elapsedDays, item.startDate, state.executionDate)} break:</strong> lower-of base ${basePct}%${capNote}${item.applicableSlabLabel ? ` [${escapeHtml(formatSlabOrDaysCompact(item.applicableSlabLabel, item.elapsedDays))}]` : ""} − ${(item.penaltyRate * 100).toFixed(1)}% penalty = <strong>${brkPct}%</strong> (total break cost ${formatInr(totCost)}). Moving to ${escapeHtml(item.newRate)} (+${item.rateSpread.toFixed(2)}%) yields net gain over ${formatCompactYmdFromDays(item.remainingDays, state.executionDate, item.maturityDate)}.${escapeHtml(splitNote)}</td>
        <td class="just-col-target">${targetHtml}</td>
        <td class="just-col-safety">${safetyHtml}</td>
        <td class="just-col-outcome"><div class="rep-cell-bold">${formatRateWithAggregatorMarker(item.newRate, item.moveToBank)}</div><div class="rep-cell-green">${escapeHtml(item.gainFormatted)}</div></td>
      </tr>
    `);
  });

  (res.sec3Verify || []).forEach(item => {
    const strength = getBankStrengthInfo(item.bank);
    const retUnins = Number(item.retainedUninsuredAmount) || 0;
    const sec3SafetyHtml = retUnins > 0
      ? `<strong>Retain (${formatInr(retUnins)} Uninsured):</strong> Government/PSU scheme backing; held exposure above ₹5L DICGC limit (${formatInr(retUnins)} uninsured incl. accrued int.).`
      : `<strong>Retain Safe:</strong> Government/PSU scheme backing; verify receipt before closing.`;
    rows.push(`
      <tr>
        <td class="just-col-fd"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div><span class="just-action-pill just-pill-verify">Verify First (SCSS)</span></td>
        <td class="just-col-existing"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div>${formatInr(item.amount)} @ ${Number(item.currentRate || 0).toFixed(2)}%</div><div class="rep-cell-muted">5-Yr SCSS pattern</div></td>
        <td class="just-col-econ">Matches Senior Citizens Savings Scheme (₹30L, 5 yrs, 8.20%). Premature closure triggers a mandatory <strong>1.5% penalty (₹45,000 loss)</strong>.</td>
        <td class="just-col-target"><strong>${escapeHtml(item.bank)}</strong> — Retain existing holding<br><span class="rep-cell-muted">${escapeHtml(strength.rating)}, Sovereign/PSU backing</span></td>
        <td class="just-col-safety">${sec3SafetyHtml}</td>
        <td class="just-col-outcome"><div class="rep-cell-bold">${Number(item.currentRate || 0).toFixed(2)}%</div><div class="rep-cell-navy-bold">Save ₹45,000</div></td>
      </tr>
    `);
  });

  (res.sec4Retain || []).forEach((item, idx) => {
    const bankName = item.companyName || item.bank || "Existing Bank";
    const strength = getBankStrengthInfo(bankName);
    const rateVal = Number(item.interestRate ?? item.currentRate ?? 0);
    const fdLabel = item.fdNo || `FD-${String(item.rowNumber || idx + 1).padStart(2, "0")}`;
    const rowLabel = item.rowNumber || idx + 1;
    const retUnins = Number(item.retainedUninsuredAmount) || 0;
    const sec4SafetyHtml = retUnins > 0
      ? `<strong>Held Above ₹5L Cap:</strong> ${formatInr(retUnins)} uninsured exposure in existing bank (principal + accrued int.).`
      : `Stays in existing account structure within ₹5L DICGC limit.`;
    rows.push(`
      <tr>
        <td class="just-col-fd"><div class="rep-cell-bold">${escapeHtml(fdLabel)}</div><div class="rep-cell-muted">Row ${rowLabel}</div><span class="just-action-pill just-pill-retain">Retain As-Is</span></td>
        <td class="just-col-existing"><div class="rep-cell-bold">${escapeHtml(bankName)}</div><div>${formatInr(item.amount || 0)} @ ${rateVal.toFixed(2)}%</div></td>
        <td class="just-col-econ">${escapeHtml(item.reason || "Switching benefit does not clear the ₹1,500 net gain hurdle after premature exit penalty.")}</td>
        <td class="just-col-target"><strong>${escapeHtml(bankName)}</strong> (Continue until maturity)<br><span class="rep-cell-muted">${escapeHtml(strength.rating)}, CAR ${strength.car.toFixed(1)}%, GNPA ${strength.gnpa.toFixed(1)}%</span></td>
        <td class="just-col-safety">${sec4SafetyHtml}</td>
        <td class="just-col-outcome"><div class="rep-cell-bold">${rateVal.toFixed(2)}%</div><div class="rep-cell-muted">Keep (₹0 fee)</div></td>
      </tr>
    `);
  });

  if (rows.length === 0) return "";

  const isAllFreshPortfolio = res.sec1Matured.length > 0 && res.sec1Matured.every(it => it && it.isFreshDeposit) && res.sec2BreakMove.length === 0 && res.sec3Verify.length === 0;
  return `
    <div class="rep-just-section">
      <div class="rep-just-section-header">
        <div class="rep-just-section-title">Justification &amp; Rationale for Recommended Actions</div>
        <div class="rep-just-section-meta">${rows.length} Deposit${rows.length === 1 ? "" : "s"} Evaluated • Structured Breakdown</div>
      </div>
      <table class="rep-just-table">
        <thead>
          <tr>
            <th class="just-col-fd">FD No. &amp; Decision</th>
            <th class="just-col-existing">${isAllFreshPortfolio ? "New FD" : "Existing FD"}</th>
            <th class="just-col-econ">${isAllFreshPortfolio ? "Allocation Rationale" : "Economic Rationale (Penalty vs. Gain)"}</th>
            <th class="just-col-target">Recommended Bank &amp; Credit Strength</th>
            <th class="just-col-safety">DICGC Safety &amp; Cap</th>
            <th class="just-col-outcome">Net Outcome</th>
          </tr>
        </thead>
        <tbody>
          ${rows.join("")}
        </tbody>
      </table>
    </div>
  `;
}

function getLocalizedItemJustification(type, item) {
  return getJustificationBullets(type, item).join(" ");
}

function renderChecklistReport() {
  const container = document.getElementById("reportContainer");
  const res = state.analysisResults;
  if (!res || !container) return;

  const isSimpleReport = state.reportDetailMode === "simple";

  const localeMap = {
    en: "en-IN", hi: "hi-IN", ml: "ml-IN", ta: "ta-IN", te: "ta-IN",
    kn: "kn-IN", mr: "mr-IN", gu: "gu-IN", bn: "bn-IN", pa: "pa-IN", or: "or-IN"
  };
  const dateLocale = localeMap[state.language] || "en-GB";
  const formattedExecDate = new Date(state.executionDate).toLocaleDateString(dateLocale, {
    day: "2-digit", month: "short", year: "numeric"
  });
  const localizedCat = getCategoryLabel(state.fdType);

  const sec1Principal = res.sec1Matured.reduce((sum, s) => sum + s.amount, 0);
  const sec2Principal = res.sec2BreakMove.reduce((sum, s) => sum + s.amount, 0);
  const sec3Principal = res.sec3Verify.reduce((sum, s) => sum + s.amount, 0);

  const renderSec1Block = (items) => {
    if (!items.length) return "";
    const allFresh = items.every(it => it && it.isFreshDeposit);
    const sec1Heading = allFresh
      ? `1. Allocate Fresh Capital — ${items.length} Fresh Fixed Deposit(s)`
      : fmt("repSec1Title", { count: items.length });
    return `
      <div class="rep-section-header">
        <div class="rep-section-title">${escapeHtml(sec1Heading)}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repTotalPrincipal", { amt: formatInr(sec1Principal) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec1">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec1">${escapeHtml(allFresh ? "New FD" : t("thRepBank"))}</th>
            <th class="col-rep-amt sec1">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-action sec1">${escapeHtml(t("thRepActionMove"))}</th>
            <th class="col-rep-benefit sec1">${escapeHtml(t("thRepBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              ${renderFdNoCell(item)}
              ${renderSourceBankCell(item, item.isFreshDeposit
                ? `<div class="rep-cell-muted">New Capital | No existing FD</div>`
                : `<div class="rep-cell-muted">${escapeHtml(fmt("lblCurrent", { rate: item.currentRate }))} | ${escapeHtml(fmt("lblPen", { pen: "0.0" }))}</div>`)}
              ${renderAmountAndDatesCell(item)}
              <td class="col-rep-action col-rep-action-subtable">${renderAllocationSubtable(item, isSimpleReport)}</td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${formatRateWithAggregatorMarker(item.newRate, item.moveToBank)}${item.isBlendedRate ? ` <span style="font-size:7.4pt;color:#475569;font-weight:600;">(Avg)</span>` : ""}</div>${item.isFreshDeposit ? "" : `<div class="rep-cell-green">${escapeHtml(fmt("lblGain", { gain: item.gainFormatted }))}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblGross", { gross: formatInr(item.totalEarn) }))}</div>`}<div class="rep-cell-muted">Payout: ${escapeHtml(item.payoutFrequency || "End of the tenure")}</div><div class="rep-cell-muted">${escapeHtml(item.maxTenureLabel ? `Max: ${item.maxTenureLabel}` : "Tenure: Best split")}</div></td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  const renderSec2Block = (items, titleText, topMargin = "6pt") => {
    if (!items.length) return "";
    const partPrincipal = items.reduce((sum, s) => sum + s.amount, 0);
    const partGain = items.reduce((sum, s) => sum + s.gain, 0);
    return `
      <div class="rep-section-header" style="margin-top: ${topMargin};">
        <div class="rep-section-title">${escapeHtml(titleText)}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repPrincipalEstGain", { amt: formatInr(partPrincipal), gain: formatInr(partGain) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec2">${escapeHtml(t("thRepBank"))}</th>
            <th class="col-rep-amt sec2">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-action sec2">${escapeHtml(t("thRepActionMove"))}</th>
            <th class="col-rep-benefit sec2">${escapeHtml(t("thRepBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              ${renderFdNoCell(item)}
              ${renderSourceBankCell(item, `<div class="rep-cell-muted">Contracted: ${Number(item.currentRate || 0).toFixed(2)}% | Lower-of (${formatCompactYmdFromDays(item.elapsedDays, item.startDate, state.executionDate)}): ${(Number(item.appliedBaseRate ?? item.applicableCardRate ?? (item.currentRate / 100)) * 100).toFixed(2)}%${item.wasCappedByContracted ? ` (slab ${(Number(item.applicableCardRate) * 100).toFixed(2)}%)` : ""}</div><div class="rep-cell-muted">Pen: ${(item.penaltyRate * 100).toFixed(1)}% | Break Rate: ${(Number(item.effectiveBreakRate ?? 0) * 100).toFixed(2)}%</div>`)}
              ${renderAmountAndDatesCell(item)}
              <td class="col-rep-action col-rep-action-subtable">${renderAllocationSubtable(item, isSimpleReport)}</td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${formatRateWithAggregatorMarker(item.newRate, item.moveToBank)}${item.isBlendedRate ? ` <span style="font-size:7.4pt;color:#475569;font-weight:600;">(Avg)</span>` : ""}</div><div class="rep-cell-green">${escapeHtml(fmt("lblGain", { gain: item.gainFormatted }))}</div><div class="rep-cell-muted">Payout: ${escapeHtml(item.payoutFrequency || "End of the tenure")}</div>${item.maxTenureLabel ? `<div class="rep-cell-muted">Max: ${escapeHtml(item.maxTenureLabel)}</div>` : ""}</td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  const renderSec3Block = (items) => {
    if (!items.length) return "";
    return `
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">${escapeHtml(fmt("repSec3Title", { count: items.length }))}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repTotalPrincipal", { amt: formatInr(sec3Principal) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec3">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec3">${escapeHtml(t("thRepBank"))}</th>
            <th class="col-rep-amt sec3">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-action sec3">${escapeHtml(t("thRepActionRec"))}</th>
            <th class="col-rep-benefit sec3">${escapeHtml(t("thRepRateBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              ${renderFdNoCell(item)}
              ${renderSourceBankCell(item, `<div class="rep-cell-muted">${escapeHtml(fmt("lblCurrent", { rate: item.currentRate }))}</div>`)}
              ${renderAmountAndDatesCell(item)}
              <td class="col-rep-action"><div class="rep-cell-bold rep-scss-action-text" style="color: #1E293B;">${escapeHtml(item.verifyReason || t("justScssAction"))}</div>${isSimpleReport ? "" : `<div class="rep-sub-notes" style="margin-top:2pt;">${escapeHtml(getBankProsConsOneLiner(item.bank))}</div>`}</td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.currentRate.toFixed(2)}%</div><div class="rep-cell-navy-bold">${escapeHtml(item.verifyReason ? `Verify (${item.schemeLabel || "Protected"})` : t("lblSave45k"))}</div><div class="rep-cell-muted">${escapeHtml(item.verifyReason ? "Lock-in / Penalty" : t("lblKeepIfScss"))}</div></td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  // Account holding & actual names summary (detected dynamically from complete valid holder entries only)
  const actualAccountNames = getPortfolioActualHoldersSummary(true);
  const isJointAccount = actualAccountNames.length > 1;
  const processedHoldersCount = Math.max(1, actualAccountNames.length || 1);
  const accountSummaryText = isJointAccount
    ? `${processedHoldersCount} Holder Names Processed (${actualAccountNames.join(", ")})`
    : `1 Holder — ${actualAccountNames[0] || "Account Holder"}`;

  const riskModeSummaryText = state.riskMode === "high_risk"
    ? "High-Risk, High-Return — Return Optimisation"
    : (state.riskMode === "balanced" || state.riskMode === "partial_risk"
      ? "Balanced — Safety & Returns"
      : "Safe — Capital Preservation");
  const selectedScopeList = Array.from(getSelectedBankSet()).sort((a, b) => a.localeCompare(b));
  const activeFilteredCount = state.bankSelectionMode === "selected" ? getActiveTargetBanks(state.fdType).length : 0;
  const bankScopeSummaryText = state.bankSelectionMode === "selected"
    ? (state.bankFilterMode === "exclude"
      ? `Selected Banks — Excluded (${selectedScopeList.length}${selectedScopeList.length > 0 ? `: ${selectedScopeList.join(", ")}` : ""}; ${activeFilteredCount} remaining banks processed)`
      : `Selected Banks — Included (${selectedScopeList.length}: ${selectedScopeList.join(", ")})`)
    : "All Banks (All Eligible RBI Banks)";

  const notesHtml = isSimpleReport ? "" : `
    <div class="rep-notes-box">
      <div class="rep-notes-title">${escapeHtml(t("repNotesTitle"))}</div>
      <table class="rep-notes-table">
        <tr>
          <td class="note-label">${escapeHtml(t("note1Label"))}</td>
          <td class="note-desc">${escapeHtml(t("note1Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(t("note2Label"))}</td>
          <td class="note-desc">${escapeHtml(t("note2Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(fmt("note3Label", { count: res.sec4Retain.length }))}</td>
          <td class="note-desc">${escapeHtml(t("note3Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(t("note4Label"))}</td>
          <td class="note-desc">${escapeHtml(res.totalUninsured > 0
            ? (isJointAccount
              ? `Joint Account (${processedHoldersCount > 0 ? processedHoldersCount : 1} entered holder name(s) processed) insures ₹5,00,000 per distinct active holder capacity per bank. Current plan carries ${formatInr(res.totalUninsured)} uninsured exposure (principal + accrued interest) across held or selected banks; add eligible banks or joint capacities in Safe mode to lower it.`
              : `DICGC covers up to ₹5,00,000 (principal + accrued interest) per depositor capacity per bank. Current plan carries ${formatInr(res.totalUninsured)} uninsured exposure across held or selected banks; add eligible banks or switch to Safe mode to lower it.`)
            : (isJointAccount
              ? `Joint Account (${processedHoldersCount > 0 ? processedHoldersCount : 1} entered holder name(s) processed) insures ₹5,00,000 per distinct active holder capacity per bank. Banks rated below CRISIL AA- or with weak financials are always capped within ₹5,00,000 DICGC coverage.`
              : t("note4Desc")))}</td>
        </tr>
      </table>
      <div class="rep-safety-diff-box">
        <strong>Safe vs. Balanced vs. High-Risk, High-Return:</strong>
        <strong>Safe</strong> prioritises financial strength, ratings, and strict ₹5,00,000 DICGC protection per ownership capacity per bank. <strong>Balanced</strong> blends safety, DICGC coverage, penalties, and competitive FD rates. <strong>High-Risk, High-Return</strong> puts highest weight on FD returns while still enforcing minimum bank safety floors and exposure caps (uninsured exposure above ₹5,00,000 is disclosed separately and does not guarantee higher actual returns).
      </div>
    </div>
  `;

  // Page 2: Complete Input Data Verification Table + Applicable Break Rate Column + CRISIL Guide
  const evalInfoByItem = new Map();
  const evalInfoByRow = new Map();
  (res.sec1Matured || []).forEach(entry => {
    if (entry) {
      if (entry.sourceItemRef) evalInfoByItem.set(entry.sourceItemRef, { kind: "matured", entry });
      if (entry.rowNumber) evalInfoByRow.set(entry.rowNumber, { kind: "matured", entry });
    }
  });
  (res.sec2BreakMove || []).forEach(entry => {
    if (entry) {
      if (entry.sourceItemRef) evalInfoByItem.set(entry.sourceItemRef, { kind: "active", entry });
      if (entry.rowNumber) evalInfoByRow.set(entry.rowNumber, { kind: "active", entry });
    }
  });
  (res.sec3Verify || []).forEach(entry => {
    if (entry) {
      if (entry.sourceItemRef) evalInfoByItem.set(entry.sourceItemRef, { kind: "scss", entry });
      if (entry.rowNumber) evalInfoByRow.set(entry.rowNumber, { kind: "scss", entry });
    }
  });
  (res.sec4Retain || []).forEach(entry => {
    if (entry) {
      if (entry.sourceItemRef) evalInfoByItem.set(entry.sourceItemRef, { kind: "active", entry });
      if (entry.rowNumber) evalInfoByRow.set(entry.rowNumber, { kind: "active", entry });
    }
  });

  const inputRowsHtml = getProcessablePortfolio().map((item, idx) => {
    const rowHolders = resolveEffectiveHolders(item);
    const holderDisplay = rowHolders.hasExplicitNames
      ? rowHolders.actualNames.join(", ")
      : (actualAccountNames.length > 0 ? actualAccountNames.join(", ") : "—");
    const mappedRow = item.rowNumber || (idx + 2);
    const evalWrap = evalInfoByItem.get(item) || evalInfoByRow.get(mappedRow) || evalInfoByRow.get(idx + 1);
    const fdCode = (evalWrap && evalWrap.entry && evalWrap.entry.fdNo) || `FD-${String(idx + 1).padStart(2, "0")}`;

    let applicableColHtml = `<span class="rep-cell-muted">—</span>`;
    if (item.isFreshDeposit) {
      applicableColHtml = `<div class="rep-cell-bold" style="color: #0F766E;">Fresh Capital</div><div class="rep-cell-muted" style="font-size: 7.4pt;">New investment (no penalty)</div>`;
    } else if (evalWrap && evalWrap.kind === "matured") {
      applicableColHtml = `<div class="rep-cell-bold" style="color: #964215;">Matured</div><div class="rep-cell-muted" style="font-size: 7.4pt;">0.0% exit penalty</div>`;
    } else if (evalWrap && evalWrap.kind === "scss") {
      applicableColHtml = `<div class="rep-cell-bold" style="color: #8B1E22;">SCSS Rule</div><div class="rep-cell-muted" style="font-size: 7.4pt;">1.5% penalty applies</div>`;
    } else if (item.type && item.type.toUpperCase() === "DEPOSIT" && item.startDate && item.maturityDate) {
      const execDt = new Date(state.executionDate);
      const startDt = new Date(item.startDate);
      const matDt = new Date(item.maturityDate);
      if (matDt <= execDt) {
        applicableColHtml = `<div class="rep-cell-bold" style="color: #964215;">Matured</div><div class="rep-cell-muted" style="font-size: 7.4pt;">0.0% exit penalty</div>`;
      } else {
        const elapsedD = Math.max(1, Math.round((execDt - startDt) / 86400000));
        const origD = Math.max(1, Math.round((matDt - startDt) / 86400000));
        const evalEnt = evalWrap && evalWrap.entry;
        const details = (evalEnt && typeof evalEnt.applicableCardRate === "number")
          ? {
              cardRateForElapsed: evalEnt.applicableCardRate,
              appliedBaseRate: evalEnt.appliedBaseRate,
              wasCappedByContracted: Boolean(evalEnt.wasCappedByContracted),
              slabLabel: evalEnt.applicableSlabLabel || `${elapsedD}d`,
              source: evalEnt.applicableRateSource || "Verified"
            }
          : resolveApplicablePrematureRate(item.companyName, elapsedD, state.fdType, item.interestRate);
        const penR = (evalEnt && typeof evalEnt.penaltyRate === "number")
          ? evalEnt.penaltyRate
          : getPrematurePenaltyRate(item.companyName, item.amount || 0, elapsedD, origD, state.fdType);
        const effBreak = (evalEnt && typeof evalEnt.effectiveBreakRate === "number")
          ? evalEnt.effectiveBreakRate
          : Math.max(0, details.appliedBaseRate - penR);

        const capLineHtml = details.wasCappedByContracted
          ? `<div class="rep-cell-muted" style="font-size: 7.0pt; line-height: 1.15; color: #92400E;">Slab ${(details.cardRateForElapsed * 100).toFixed(2)}% capped at contracted</div>`
          : "";

        applicableColHtml = `
          <div class="rep-cell-bold rep-applied-rate" style="color: #1E3A8A; white-space: nowrap;">${(details.appliedBaseRate * 100).toFixed(2)}%</div>
          <div class="rep-cell-muted" style="font-size: 7.3pt; line-height: 1.2;">${formatCompactYmdFromDays(elapsedD, item.startDate, state.executionDate)} run (${escapeHtml(formatSlabOrDaysCompact(details.slabLabel, elapsedD))})</div>
          ${capLineHtml}
          <div class="rep-cell-muted rep-net-after-pen" style="font-size: 7.1pt; line-height: 1.2; color: #0F766E;">Net after ${(penR * 100).toFixed(1)}% pen: ${(effBreak * 100).toFixed(2)}%</div>
          <div class="rep-cell-muted" style="font-size: 6.8pt; line-height: 1.15; color: #64748B;">${escapeHtml(details.source)}</div>
        `;
      }
    }

    return `
      <tr>
        <td style="text-align: center; font-weight: 700; white-space: nowrap;">${escapeHtml(fdCode)}</td>
        <td style="text-align: left; font-weight: 700;">${escapeHtml(item.isFreshDeposit ? "Fresh Investment" : (item.companyName || "—"))}</td>
        <td style="text-align: right; font-weight: 700; white-space: nowrap;">${formatInr(item.amount || 0)}</td>
        <td style="text-align: center; white-space: nowrap;">${item.isFreshDeposit ? "—" : `${Number(item.interestRate || 0).toFixed(2)}%`}</td>
        <td style="text-align: center;">${applicableColHtml}</td>
        <td style="text-align: center; white-space: nowrap;">${escapeHtml(item.isFreshDeposit ? "—" : formatIsoToDdmmyyyy(item.startDate || ""))}</td>
        <td style="text-align: center; white-space: nowrap;">${escapeHtml(item.isFreshDeposit ? "—" : formatIsoToDdmmyyyy(item.maturityDate || ""))}</td>
        <td style="text-align: left;">${escapeHtml(holderDisplay)}</td>
      </tr>
    `;
  }).join("");

  const liveRateBannerHtml = state.livePrematureSyncState && state.livePrematureSyncState.message
    ? `<div class="rep-live-rate-banner rep-live-${escapeHtml(state.livePrematureSyncState.status || "idle")}">${escapeHtml(state.livePrematureSyncState.message)}</div>`
    : "";

  const inputVerificationPageHtml = `
    <div class="rep-page-break">
      <div class="rep-brand-header">
        <div class="rep-brand-left">
          <img src="logo.png" alt="B&amp;B Innovators Logo" class="rep-brand-logo">
          <div>
            <div class="rep-brand-name">B&amp;B Innovators</div>
            <div class="rep-brand-tagline">Input Verification &amp; Credit Rating Reference</div>
          </div>
        </div>
        <div class="rep-brand-right">${escapeHtml(formattedExecDate)}</div>
      </div>

      <div class="rep-verify-heading">Based on this data, the above calculation is done.</div>
      ${liveRateBannerHtml}

      <div class="rep-input-summary-grid">
        <div class="rep-input-summary-item"><strong>FD Category:</strong> ${escapeHtml(localizedCat)}</div>
        <div class="rep-input-summary-item"><strong>Account Holding:</strong> ${escapeHtml(isJointAccount ? `Joint Account (${processedHoldersCount || 1} Holder Name${processedHoldersCount === 1 ? "" : "s"} Processed)` : "Single Account")}</div>
        <div class="rep-input-summary-item"><strong>Account Holder(s):</strong> ${escapeHtml(actualAccountNames.length > 0 ? actualAccountNames.join(", ") : "Not Specified")}</div>
        <div class="rep-input-summary-item"><strong>Safety Preference:</strong> ${escapeHtml(riskModeSummaryText)}</div>
        <div class="rep-input-summary-item"><strong>Bank Selection:</strong> ${escapeHtml(bankScopeSummaryText)}</div>
        <div class="rep-input-summary-item"><strong>Evaluation Date:</strong> ${escapeHtml(formatIsoToDdmmyyyy(state.executionDate))}</div>
      </div>

      <table class="rep-table rep-input-table">
        <thead>
          <tr>
            <th style="width: 7%; text-align: center; white-space: nowrap;">FD No.</th>
            <th style="width: 18%; text-align: left;">${(res.sec1Matured.length > 0 && res.sec1Matured.every(it => it && it.isFreshDeposit) && res.sec2BreakMove.length === 0 && res.sec3Verify.length === 0) ? "New FD" : "Existing Bank Name"}</th>
            <th style="width: 12%; text-align: right;">FD Amount (₹)</th>
            <th style="width: 9%; text-align: center;">Contracted Rate</th>
            <th style="width: 16%; text-align: center;">Applicable Rate as of ${escapeHtml(formattedExecDate)}</th>
            <th style="width: 11%; text-align: center; white-space: nowrap;">Start Date</th>
            <th style="width: 11%; text-align: center; white-space: nowrap;">Maturity Date</th>
            <th style="width: 16%; text-align: left;">Account Holder Name(s)</th>
          </tr>
        </thead>
        <tbody>
          ${inputRowsHtml}
        </tbody>
      </table>

      ${isSimpleReport ? "" : `<div class="rep-crisil-box">
        <div class="rep-crisil-title">Understanding CRISIL Credit Ratings (Why Bank Ratings Matter)</div>
        <p class="rep-crisil-intro">
          CRISIL (an S&amp;P Global company) evaluates Indian banks on capital adequacy, asset quality (GNPA), liquidity, and earnings stability to indicate the probability of timely interest and principal repayment. In this program, banks rated <strong>CRISIL AA- or higher</strong> with strong financials qualify for higher-yield allocations, while banks rated <strong>CRISIL A+ or below</strong> (or with weaker financial ratios) are automatically capped strictly within the <strong>₹5,00,000 DICGC insurance limit</strong>.
        </p>
        <table class="rep-crisil-table">
          <thead>
            <tr>
              <th>CRISIL Rating</th>
              <th>Meaning / Explanation of the Rating</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="crisil-col-rating">CRISIL AAA</td>
              <td>Highest degree of safety regarding timely servicing of financial obligations; lowest possible credit risk (typically top Public Sector and large Private Banks).</td>
            </tr>
            <tr>
              <td class="crisil-col-rating">CRISIL AA+ / AA</td>
              <td>High degree of safety regarding timely payment of principal and interest; very low credit risk (strong Private, Public Sector, and top-rated Small Finance Banks).</td>
            </tr>
            <tr>
              <td class="crisil-col-rating">CRISIL AA-</td>
              <td>Upper-medium-to-high degree of safety with very low credit risk, though slightly more sensitive to sector cycles than AA+ / AAA peers.</td>
            </tr>
            <tr>
              <td class="crisil-col-rating">CRISIL A+ / A / A-</td>
              <td>Adequate degree of safety, carrying slightly higher credit and concentration risk than AA-tier institutions; restricted strictly to the ₹5,00,000 DICGC insurance cap per ownership capacity in this program.</td>
            </tr>
            <tr>
              <td class="crisil-col-rating">CRISIL BBB &amp; Below</td>
              <td>Moderate to weak credit safety with higher sensitivity to economic stress; excluded from uninsured exposure and always restricted to DICGC-insured safety limits.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="rep-dicgc-box">
        <div class="rep-dicgc-title">Understanding DICGC Deposit Insurance (Depositor Safety Guide)</div>
        <p class="rep-dicgc-intro">
          The <strong>Deposit Insurance and Credit Guarantee Corporation (DICGC)</strong> is a wholly owned subsidiary of the Reserve Bank of India (RBI) that automatically insures depositors' bank money across all RBI-scheduled commercial banks (Public Sector, Private, Small Finance, Foreign, and covered Co-operative banks) at zero fee to the customer.
        </p>
        <div class="rep-dicgc-grid">
          <div class="rep-dicgc-card">
            <div class="rep-dicgc-card-title">1. Deposits Covered &amp; Maximum ₹5,00,000 Limit</div>
            <ul>
              <li><strong>Covered Types:</strong> Fixed Deposits (FDs), Savings, Current, and Recurring Deposits held across all branches of a bank.</li>
              <li><strong>Cap Per Bank:</strong> Insured up to <strong>₹5,00,000 per depositor, per bank, per "same right &amp; capacity"</strong> — covering <strong>principal + accrued interest combined</strong>.</li>
              <li><strong>Example:</strong> A ₹4,60,000 FD earning ₹70,000 interest (₹5,30,000 maturity value) in one Single Account at Bank X receives ₹5,00,000 insured payout; ₹30,000 exceeds cover.</li>
            </ul>
          </div>
          <div class="rep-dicgc-card">
            <div class="rep-dicgc-card-title">2. How Claims Are Paid If a Bank Fails</div>
            <ul>
              <li><strong>90-Day Statutory Payout:</strong> Under Section 18A of the DICGC Act, once a bank enters liquidation or RBI moratorium, the bank/liquidator compiles depositor claims within 45 days.</li>
              <li><strong>Direct Credit:</strong> DICGC verifies balances and pays insured claims (up to ₹5,00,000 per eligible capacity) directly to depositors' alternate bank accounts within <strong>90 days</strong>.</li>
            </ul>
          </div>
          <div class="rep-dicgc-card">
            <div class="rep-dicgc-card-title">3. Key Benefits &amp; Limitations</div>
            <ul>
              <li><strong>Benefits:</strong> Automatic protection backed by RBI; spreading deposits across distinct banks or separate ownership capacities (e.g., Single A vs. Joint A+B) multiplies insured coverage cleanly.</li>
              <li><strong>Limitations:</strong> Both principal and earned interest share the same ₹5,00,000 ceiling; non-bank investments (NBFC FDs, mutual funds, bonds) are not insured by DICGC.</li>
            </ul>
          </div>
          <div class="rep-dicgc-card">
            <div class="rep-dicgc-card-title">4. Safe vs. Balanced vs. High-Risk Strategies</div>
            <ul>
              <li><strong>Safe:</strong> Keeps allocations within ₹5,00,000 DICGC limit per capacity where eligible capacity allows, prioritising strongest financial profiles.</li>
              <li><strong>Balanced &amp; High-Risk:</strong> Progressively weight competitive FD rates while keeping minimum bank safety eligibility and exposure caps (uninsured excess disclosed separately).</li>
            </ul>
          </div>
        </div>
      </div>`}
    </div>
  `;

  // Continuous Page 1 Results + Page 2 Verification & CRISIL Guide
  const sec2Title = fmt("repSec2SingleTitle", { total: res.sec2BreakMove.length });
  const bodyHtml = `
    <div class="rep-brand-header">
      <div class="rep-brand-left">
        <img src="logo.png" alt="B&amp;B Innovators Logo" class="rep-brand-logo">
        <div>
          <div class="rep-brand-name">B&amp;B Innovators</div>
          <div class="rep-brand-tagline">Institutional Fixed Deposit Portfolio Optimizer</div>
        </div>
      </div>
      <div class="rep-brand-right">${escapeHtml(accountSummaryText)}</div>
    </div>
    <div class="rep-header-title">${escapeHtml(fmt("repTitle", { category: localizedCat }))}</div>
    <div class="rep-header-subtitle">${escapeHtml(t("repSubtitle"))}</div>
    <div class="rep-pill-banner">
      ${escapeHtml((res.sec1Matured.length > 0 && res.sec1Matured.every(it => it && it.isFreshDeposit) && res.sec2BreakMove.length === 0 && res.sec3Verify.length === 0)
        ? `As of ${formattedExecDate} | ${res.sec1Matured.length} Fresh FD${res.sec1Matured.length === 1 ? "" : "s"} (${formatInr(sec1Principal)} New Capital)`
        : fmt("repBannerSummary", {
            date: formattedExecDate,
            sec1Count: res.sec1Matured.length,
            sec1Amt: formatInr(sec1Principal),
            sec2Count: res.sec2BreakMove.length,
            sec2Amt: formatInr(sec2Principal),
            gain: formatInr(res.totalNetGain),
            sec3Count: res.sec3Verify.length
          }))}
    </div>
    ${renderSec1Block(res.sec1Matured)}
    ${renderSec2Block(res.sec2BreakMove, sec2Title, res.sec1Matured.length > 0 ? "6pt" : "2pt")}
    ${renderSec3Block(res.sec3Verify)}
    ${notesHtml}
    ${renderThreeStrategyComparisonSection(res)}
    ${isSimpleReport ? "" : renderJustificationTableSection(res)}
    ${inputVerificationPageHtml}
  `;

  const footerLeft = fmt("repFooterSource", { category: localizedCat });

  const reportHtml = `
    <div class="report-paper" id="actionChecklistPaper">
      <div class="report-page">
        <div class="rep-page-body">
          ${bodyHtml}
        </div>
        <div class="rep-footer">
          <div>${escapeHtml(footerLeft)}</div>
          <div>${escapeHtml(formattedExecDate)}</div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = reportHtml;
}

function buildUnifiedStrategyReportModel(strategyKey, ctx) {
  const {
    res, activeKey, isRetainedSimulation, totalInv, rawPool,
    payoutFreq, avgTenureDays, holderCount, actualNames
  } = ctx;
  const sKey = window.DynamicAllocationEngine.normalizeStrategyKey(strategyKey);
  const cfg = window.DynamicAllocationEngine.STRATEGY_CONFIGS[sKey];

  let plan = null;
  let allocEntries = [];
  let heldAboveCapPrincipal = 0;

  if (!isRetainedSimulation) {
    plan = sKey === activeKey ? res : computePortfolioOptimizationPlan(sKey);
    [...(plan.sec1Matured || []), ...(plan.sec2BreakMove || [])].forEach(item => {
      const list = (item.allocations && item.allocations.length)
        ? item.allocations
        : [{
            bank: item.moveToBank,
            baseBank: stripJointSuffix(item.moveToBank),
            amount: Number(item.amount) || 0,
            rate: parseFloat(String(item.newRate || "0")) / 100 || 0,
            expectedInterest: Number(item.totalEarn) || 0,
            maturityValue: (Number(item.amount) || 0) + (Number(item.totalEarn) || 0),
            insuredAmount: Math.min(500000, Number(item.amount) || 0),
            uninsuredAmount: Math.max(0, (Number(item.amount) || 0) - 500000)
          }];
      list.forEach(a => allocEntries.push({
        alloc: a,
        itemPayout: item.payoutFrequency || payoutFreq,
        itemDays: Number(item.remainingDays || item.tenureDays || avgTenureDays) || avgTenureDays
      }));
    });
    [...(plan.sec3Verify || []), ...(plan.sec4Retain || [])].forEach(item => {
      if (item && Number(item.retainedUninsuredAmount) > 0) {
        heldAboveCapPrincipal += Number(item.amount) || 0;
      }
    });
  } else {
    const simBanks = getActiveTargetBanks(state.fdType, avgTenureDays, sKey);
    const simAllScopedDicgc = getActiveTargetBanks(state.fdType, avgTenureDays, sKey, null, true);
    const simSplit = getDynamicDicgcSplit(
      totalInv,
      simBanks,
      { count: holderCount, names: actualNames },
      null,
      state.bankSplitLimit,
      {},
      true,
      {
        payoutFrequency: payoutFreq,
        horizonDays: avgTenureDays,
        evalDays: avgTenureDays,
        riskMode: sKey,
        dicgcFallbackPool: simAllScopedDicgc
      }
    );
    const simUninsured = Math.round(Number(simSplit && simSplit.uninsuredAmount) || 0);
    plan = {
      totalReallocatedPrincipal: totalInv,
      reallocatedUninsured: simUninsured,
      retainedUninsured: 0,
      totalUninsured: simUninsured,
      sec3Verify: [],
      sec4Retain: []
    };
    (simSplit.allocations || []).forEach(a => allocEntries.push({
      alloc: a,
      itemPayout: payoutFreq,
      itemDays: avgTenureDays
    }));
  }

  const bankMap = new Map();
  allocEntries.forEach(({ alloc: a, itemPayout, itemDays }) => {
    const amt = Math.round(Number(a.amount) || 0);
    if (amt <= 0) return;
    const rawName = stripJointSuffix(a.baseBank || a.bank || "");
    const rec = findRbiBankRecord(rawName);
    const canonName = (rec && rec.name) ? rec.name : (BANK_NAME_ALIASES[rawName.toLowerCase()] || rawName);
    const rate = typeof a.rate === "number" && !Number.isNaN(a.rate) ? a.rate : (getCategoryRateForBank(rec, state.fdType) || 0);
    const days = Number(a.bookingHorizonDays || itemDays || avgTenureDays) || avgTenureDays;
    let expInt = typeof a.expectedInterest === "number" && !Number.isNaN(a.expectedInterest)
      ? Math.round(a.expectedInterest)
      : 0;
    if (expInt <= 0 && rate > 0) {
      const eff = getEffectiveFrequencyMultiplierAndRate(rate, itemPayout, days);
      expInt = Math.round(eff.compoundFactor > 1 ? amt * (eff.compoundFactor - 1) : amt * eff.effectiveAnnualRate * (days / 365));
    }
    const matVal = typeof a.maturityValue === "number" && !Number.isNaN(a.maturityValue)
      ? Math.round(a.maturityValue)
      : (amt + expInt);
    const hasExactDicgc = typeof a.uninsuredAmount === "number" && !Number.isNaN(a.uninsuredAmount);
    const insAmt = hasExactDicgc ? Math.round(Number(a.insuredAmount) || 0) : Math.min(500000, amt);
    const uninsAmt = hasExactDicgc ? Math.round(Number(a.uninsuredAmount) || 0) : Math.max(0, amt - 500000);
    const slotKey = String(a.slotKey || a.bank || canonName);

    const prev = bankMap.get(canonName) || {
      bank: canonName,
      amount: 0,
      rateWeighted: 0,
      expectedInterest: 0,
      maturityValue: 0,
      insuredAmount: 0,
      uninsuredAmount: 0,
      slotKeys: new Set()
    };
    prev.amount += amt;
    prev.rateWeighted += amt * rate;
    prev.expectedInterest += expInt;
    prev.maturityValue += matVal;
    prev.insuredAmount += insAmt;
    prev.uninsuredAmount += uninsAmt;
    prev.slotKeys.add(slotKey);
    bankMap.set(canonName, prev);
  });

  const rowsRaw = Array.from(bankMap.values()).sort((a, b) => b.amount - a.amount);
  const totalAllocated = Math.round(rowsRaw.reduce((s, r) => s + r.amount, 0));

  const evalMap = new Map();
  const excludedBanks = [];
  rawPool.forEach(rawBankObj => {
    const rateForEval = getCategoryRateForBank(rawBankObj, state.fdType);
    const ev = window.DynamicAllocationEngine.evaluateBankData(rawBankObj, state.fdType, rateForEval, cfg, holderCount >= 1);
    evalMap.set(rawBankObj.name, ev);
    if (!ev.eligible) {
      excludedBanks.push({ bank: rawBankObj.name, reason: ev.excludeReason });
    }
  });

  const rows = rowsRaw.map(r => {
    const strength = getBankStrengthInfo(r.bank);
    const sharePct = totalAllocated > 0 ? (r.amount / totalAllocated) * 100 : 0;
    const rate = r.amount > 0 ? r.rateWeighted / r.amount : 0;
    const slotCap = Math.max(1, r.slotKeys.size) * 500000;
    const insuranceUtilizationPct = Math.min(100, ((r.insuredAmount + r.uninsuredAmount) / slotCap) * 100);
    const covDesc = r.uninsuredAmount > 0
      ? `${formatInr(r.insuredAmount)} DICGC-insured + ${formatInr(r.uninsuredAmount)} uninsured`
      : `100% DICGC-insured (P+accrued ≤ ₹5L/slot)`;
    return {
      bank: r.bank,
      rating: strength.rating,
      amount: r.amount,
      sharePct,
      rate,
      expectedInterest: r.expectedInterest,
      maturityValue: r.maturityValue,
      insuredAmount: r.insuredAmount,
      uninsuredAmount: r.uninsuredAmount,
      insuranceUtilizationPct,
      explanation: `${r.bank}: ${formatInr(r.amount)} (${sharePct.toFixed(1)}%) @ ${(rate * 100).toFixed(2)}% — ${strength.rating}, CAR ${strength.car.toFixed(1)}%, GNPA ${strength.gnpa.toFixed(1)}%; ${covDesc}.`
    };
  });

  const bankCount = rows.length;
  const weightedAvgRate = totalAllocated > 0 ? rows.reduce((s, r) => s + r.amount * r.rate, 0) / totalAllocated : 0;
  const totalInterest = Math.round(rows.reduce((s, r) => s + r.expectedInterest, 0));
  const totalMaturityValue = Math.round(rows.reduce((s, r) => s + r.maturityValue, 0));
  const totalInsured = Math.round(rows.reduce((s, r) => s + r.insuredAmount, 0));
  const reallocatedUninsured = Math.round(plan ? (plan.reallocatedUninsured || 0) : rows.reduce((s, r) => s + r.uninsuredAmount, 0));
  const retainedUninsured = !isRetainedSimulation ? Math.round(plan ? (plan.retainedUninsured || 0) : 0) : 0;
  const totalUninsured = !isRetainedSimulation
    ? Math.round(plan ? (plan.totalUninsured || 0) : (reallocatedUninsured + retainedUninsured))
    : reallocatedUninsured;

  const hhi = totalAllocated > 0 ? rows.reduce((s, r) => s + Math.pow(r.amount / totalAllocated, 2), 0) : 1;
  const diversificationScore = Math.round(Math.max(0, Math.min(100, (1 - hhi) * 100)));
  const avgBankRisk = totalAllocated > 0
    ? rows.reduce((s, r) => {
        const ev = evalMap.get(r.bank);
        return s + (r.amount / totalAllocated) * (100 - (ev ? ev.strengthScore : 70));
      }, 0)
    : 35;
  const uninsuredPenalty = Math.min(45, (totalUninsured / Math.max(1, totalAllocated + heldAboveCapPrincipal)) * 55);
  const riskScore = Math.round(Math.max(1, Math.min(99, avgBankRisk + uninsuredPenalty)));
  const riskLabel = riskScore < 30 ? "Low" : (riskScore <= 55 ? "Moderate" : "Elevated");

  const poolNotice = [];
  if (!isRetainedSimulation && sKey === "safe" && totalUninsured > 0) {
    poolNotice.push(`Safe mode shows ${formatInr(totalUninsured)} uninsured exposure due to existing held FDs or limited selected bank/holder capacities.`);
  }
  if (!isRetainedSimulation && bankCount === 0 && retainedUninsured > 0) {
    poolNotice.push(`No FDs are broken & moved under ${cfg.shortLabel}; existing held FDs carry ${formatInr(retainedUninsured)} uninsured exposure above ₹5,00,000.`);
  }

  return {
    strategyKey: sKey,
    config: cfg,
    rows,
    totalAllocated,
    heldAboveCapPrincipal,
    bankCount,
    weightedAvgRate,
    totalInterest,
    totalMaturityValue,
    totalInsured,
    reallocatedUninsured,
    retainedUninsured,
    totalUninsured,
    diversificationScore,
    riskScore,
    riskLabel,
    excludedBanks,
    poolNotice,
    assumptions: [
      "All three strategies share the exact same RBI bank pool, tenure slabs, accrued-interest headroom, and depositor-ordered DICGC rules as KPI cards & Checklist tables.",
      "Insured and uninsured exposure figures combine principal and accrued interest exposed between interest payouts.",
      "Allocations are rounded to ₹5,000 multiples; existing retained or verify-first FDs consume bank DICGC limits before new splits."
    ]
  };
}

function renderThreeStrategyComparisonSection(res) {
  if (typeof window.DynamicAllocationEngine === "undefined" || !res) return "";
  const actionableInv = Math.round(res.totalReallocatedPrincipal || 0);
  const retainedDeposits = (res.sec4Retain || []).filter(r => r && r.type && String(r.type).toUpperCase() === "DEPOSIT" && r.amount > 0);
  const retainedInv = Math.round(retainedDeposits.reduce((s, r) => s + (Number(r.amount) || 0), 0));
  const isRetainedSimulation = actionableInv <= 0 && retainedInv > 0;
  const totalInv = actionableInv > 0 ? actionableInv : retainedInv;
  if (totalInv <= 0) return "";

  const activeRanked = getActiveTargetBanks(state.fdType, null, state.riskMode, null, true) || [];
  const rawPool = activeRanked.map(rb => findRbiBankRecord(rb.bank) || rb).filter(Boolean);
  if (rawPool.length === 0) return "";

  // Compute representative tenure from actionable FDs (or retained FDs if holding all; fallback 365 days)
  const tenures = [
    ...(res.sec2BreakMove || []).map(x => Number(x.remainingDays) || 0),
    ...(res.sec1Matured || []).map(x => Number(x.tenureDays) || 365),
    ...(isRetainedSimulation ? retainedDeposits.map(x => Number(x.remainingDays) || 365) : [])
  ].filter(d => d > 0);
  const minStratDays = state.fdType === "NRI FD" ? 365 : 90;
  const avgTenureDays = tenures.length > 0 ? Math.max(minStratDays, Math.round(tenures.reduce((a, b) => a + b, 0) / tenures.length)) : 365;
  const allVariableSlabTenure = (res.sec2BreakMove || []).length === 0 &&
    !isRetainedSimulation &&
    (res.sec1Matured || []).length > 0 &&
    (res.sec1Matured || []).every(x => Boolean(x && x.hasVariableSlabTenure));
  const tenureHeaderLabel = allVariableSlabTenure
    ? "Best slab per bank (varies)"
    : formatCompactYmdFromDays(avgTenureDays);
  const firstSrc = (res.sec2BreakMove && res.sec2BreakMove[0]) || (res.sec1Matured && res.sec1Matured[0]) || (isRetainedSimulation ? retainedDeposits[0] : {}) || {};
  const payoutFreq = normalizePayoutFrequency(firstSrc.payoutFrequency) || "End of the tenure";
  const actualNames = getPortfolioActualHoldersSummary(true);
  const holderCount = Math.max(1, actualNames.length || 1);

  const activeKey = window.DynamicAllocationEngine.normalizeStrategyKey(state.riskMode);
  const ctx = {
    res, activeKey, isRetainedSimulation, totalInv, rawPool,
    payoutFreq, avgTenureDays, holderCount, actualNames
  };
  const sSafe = buildUnifiedStrategyReportModel("safe", ctx);
  const sBal = buildUnifiedStrategyReportModel("balanced", ctx);
  const sHigh = buildUnifiedStrategyReportModel("high_risk", ctx);
  const byKey = { safe: sSafe, balanced: sBal, high_risk: sHigh };
  const activeStrat = byKey[activeKey] || sSafe;
  const strategies = [sSafe, sBal, sHigh];

  const colHdr = (s) => `
    <th class="${s.strategyKey === activeKey ? "is-active-col" : ""}">
      <div>${escapeHtml(s.config.shortLabel)}</div>
      <button type="button" class="btn-strat-switch ${s.strategyKey === activeKey ? "is-selected" : ""}" onclick="switchStrategyFromReport('${s.strategyKey}')">
        ${s.strategyKey === activeKey ? "Selected ✓" : "Switch"}
      </button>
    </th>
  `;
  const cell = (s, val) => `<td class="${s.strategyKey === activeKey ? "is-active-col" : ""}">${val}</td>`;
  const uninsuredMetricLabel = isRetainedSimulation ? "Fresh Simulation Uninsured" : "Uninsured Exposure";

  const compTableHtml = `
    <table class="strat-comp-table">
      <thead>
        <tr>
          <th style="width:26%;">Metric</th>
          ${strategies.map(colHdr).join("")}
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Safety Priority</strong></td>${strategies.map(s => cell(s, escapeHtml(s.config.safetyPriority))).join("")}</tr>
        <tr><td><strong>Return Priority</strong></td>${strategies.map(s => cell(s, escapeHtml(s.config.returnPriority))).join("")}</tr>
        <tr><td><strong>Diversification</strong></td>${strategies.map(s => cell(s, `${s.diversificationScore}/100`)).join("")}</tr>
        <tr><td><strong>Risk Exposure</strong></td>${strategies.map(s => cell(s, `${escapeHtml(s.riskLabel)} (${s.riskScore}/100)`)).join("")}</tr>
        <tr><td><strong>Weighted FD Rate</strong></td>${strategies.map(s => cell(s, `${(s.weightedAvgRate * 100).toFixed(2)}% p.a.`)).join("")}</tr>
        <tr><td><strong>Rate Step vs Prev Tier</strong></td>${strategies.map((s, idx) => {
          if (idx === 0) return cell(s, `<span class="rep-cell-muted">Baseline</span>`);
          const prevRate = strategies[idx - 1].weightedAvgRate;
          const diffPct = (s.weightedAvgRate - prevRate) * 100;
          const refLabel = idx === 1 ? "Safe" : "Balanced";
          const met = diffPct >= 0.495;
          const sign = diffPct >= 0 ? "+" : "";
          const badge = met
            ? `<span style="color:#166534;font-weight:700;">${sign}${diffPct.toFixed(2)}% vs ${refLabel} ✓</span>`
            : `<span style="color:#B45309;font-weight:600;">${sign}${diffPct.toFixed(2)}% vs ${refLabel} (pool/cap max)</span>`;
          return cell(s, badge);
        }).join("")}</tr>
        <tr><td><strong>Expected Interest</strong></td>${strategies.map(s => cell(s, `<strong>${formatInr(s.totalInterest)}</strong>`)).join("")}</tr>
        <tr><td><strong>Maturity Value</strong></td>${strategies.map(s => cell(s, `<strong>${formatInr(s.totalMaturityValue)}</strong>`)).join("")}</tr>
        <tr><td><strong>Insured (Principal+Int)</strong></td>${strategies.map(s => cell(s, formatInr(s.totalInsured))).join("")}</tr>
        <tr><td><strong>${uninsuredMetricLabel}</strong></td>${strategies.map(s => cell(s, `<span style="color:${s.totalUninsured > 0 ? "#B45309" : "#166534"};font-weight:700;">${formatInr(s.totalUninsured)}</span>`)).join("")}</tr>
        <tr><td><strong>Number of Banks</strong></td>${strategies.map(s => cell(s, `${s.bankCount}${!isRetainedSimulation && s.totalAllocated !== activeStrat.totalAllocated ? ` (${formatInr(s.totalAllocated)} moved)` : ""}`)).join("")}</tr>
      </tbody>
    </table>
  `;

  const allocRowsHtml = activeStrat.rows.map(r => `
    <tr>
      <td><strong>${escapeHtml(r.bank)}</strong><br><span class="rep-cell-muted">${escapeHtml(r.rating)}</span></td>
      <td>${formatInr(r.amount)} (${r.sharePct.toFixed(1)}%)</td>
      <td>${(r.rate * 100).toFixed(2)}%</td>
      <td>${formatInr(r.expectedInterest)}</td>
      <td>${formatInr(r.maturityValue)}</td>
      <td>${formatInr(r.insuredAmount)}<br><span class="rep-cell-muted">${r.insuranceUtilizationPct.toFixed(0)}% used</span></td>
      <td style="color:${r.uninsuredAmount > 0 ? "#B45309" : "#166534"};font-weight:700;">${formatInr(r.uninsuredAmount)}</td>
    </tr>
  `).join("");

  const retainedUninsuredRowHtml = (!isRetainedSimulation && activeStrat.retainedUninsured > 0)
    ? `
      <tr class="strat-retained-uninsured-row">
        <td><strong>Existing Retained / Verify-First FDs</strong><br><span class="rep-cell-muted">Held in current bank(s) above ₹5L DICGC limit</span></td>
        <td><span class="rep-cell-muted">Held (${formatInr(activeStrat.heldAboveCapPrincipal)})</span></td>
        <td><span class="rep-cell-muted">—</span></td>
        <td><span class="rep-cell-muted">—</span></td>
        <td><span class="rep-cell-muted">—</span></td>
        <td><span class="rep-cell-muted">Counted in limit</span></td>
        <td style="color:#B45309;font-weight:700;">${formatInr(activeStrat.retainedUninsured)}</td>
      </tr>
    `
    : "";

  const barChartHtml = activeStrat.rows.map(r => `
    <div class="strat-bar-row">
      <span><strong>${escapeHtml(r.bank)}</strong></span>
      <div class="strat-bar-track"><div class="strat-bar-fill" style="width:${Math.max(2, Math.min(100, r.sharePct))}%;"></div></div>
      <span><strong>${formatInr(r.amount)}</strong> (${r.sharePct.toFixed(1)}%)</span>
    </div>
  `).join("");

  const explainHtml = activeStrat.rows.map(r => `
    <div class="strat-explain-card">${escapeHtml(r.explanation)}</div>
  `).join("");

  const excludedHtml = activeStrat.excludedBanks.length === 0
    ? `<div>All ${rawPool.length} eligible selected banks passed minimum safety floors.</div>`
    : activeStrat.excludedBanks.map(e => `<div>• <strong>${escapeHtml(e.bank)}</strong>: ${escapeHtml(e.reason)}</div>`).join("");

  const w = activeStrat.config.weights;
  const noticeHtml = (activeStrat.poolNotice || []).map(n => `<div class="strat-notice-warn" style="margin-bottom:6px;padding:6px 8px;background:#FFFBEB;border:1px solid #FCD34D;border-radius:6px;font-size:10px;color:#92400E;">⚠️ ${escapeHtml(n)}</div>`).join("");

  const retainedBannerHtml = isRetainedSimulation
    ? `<div class="strat-notice-info" style="margin-bottom:8px;padding:7px 10px;background:#EFF6FF;border:1px solid #93C5FD;border-radius:8px;font-size:10.5px;color:#1E3A8A;">📌 <strong>Retain As-Is Notice:</strong> Breaking your existing FDs early would incur a net loss after premature exit penalty (see Section 4 / Justification table).${res.totalUninsured > 0 ? ` Current retained FDs hold <strong>${formatInr(res.totalUninsured)}</strong> uninsured exposure above ₹5L DICGC cover; below` : " Below"} is the dynamic three-strategy simulation for deploying your full <strong>${formatInr(totalInv)}</strong> at maturity or as fresh capital.</div>`
    : "";

  return `
    <div class="strat-report-section" id="threeStrategyComparisonSection">
      <div class="strat-report-heading">📊 Dynamic Three-Strategy FD Allocation Comparison</div>
      ${retainedBannerHtml}
      <div class="strat-report-sub">
        Investment: <strong>${formatInr(totalInv)}</strong> • Tenure: <strong>${escapeHtml(tenureHeaderLabel)}</strong> • Category: <strong>${escapeHtml(state.fdType)}</strong> • Payout: <strong>${escapeHtml(payoutFreq)}</strong> • Bank Pool: <strong>${rawPool.length} banks</strong> (respects your Included/Excluded selection).
      </div>
      ${compTableHtml}
      ${noticeHtml}
      <div class="strat-report-heading" style="margin-top:8px;">Active Strategy Breakdown — ${escapeHtml(activeStrat.config.label)}</div>
      <div class="strat-bar-list">${barChartHtml}</div>
      <table class="strat-comp-table" style="table-layout:auto;">
        <thead>
          <tr>
            <th>Bank</th>
            <th>Allocation</th>
            <th>FD Rate</th>
            <th>Expected Interest</th>
            <th>Maturity Value</th>
            <th>DICGC Insured</th>
            <th>Uninsured</th>
          </tr>
        </thead>
        <tbody>
          ${allocRowsHtml}
          ${retainedUninsuredRowHtml}
          <tr class="strat-total-row" style="background:#F1F5F9;font-weight:800;">
            <td>Total (${activeStrat.bankCount} bank${activeStrat.bankCount === 1 ? "" : "s"}${!isRetainedSimulation && activeStrat.retainedUninsured > 0 ? " + held" : ""})</td>
            <td>${formatInr(activeStrat.totalAllocated)}</td>
            <td>${(activeStrat.weightedAvgRate * 100).toFixed(2)}% avg</td>
            <td>${formatInr(activeStrat.totalInterest)}</td>
            <td>${formatInr(activeStrat.totalMaturityValue)}</td>
            <td>${formatInr(activeStrat.totalInsured)}</td>
            <td style="color:${activeStrat.totalUninsured > 0 ? "#B45309" : "#166534"};font-weight:800;">${formatInr(activeStrat.totalUninsured)}</td>
          </tr>
        </tbody>
      </table>
      <div class="strat-report-heading" style="margin-top:8px;">Why Each Bank Was Selected</div>
      <div class="strat-explain-list">${explainHtml}</div>
      <details class="strat-transparency">
        <summary>🔎 Calculation Transparency, Weights, Eligibility &amp; Assumptions</summary>
        <div style="margin-top:6px;">
          <div><strong>Weights (${escapeHtml(activeStrat.config.shortLabel)}):</strong> ${activeStrat.strategyKey === "high_risk" ? `Strength ${Math.round(w.financialStrength * 100)}% • Ratings ${Math.round(w.creditRating * 100)}% • DICGC ${Math.round(w.dicgcProtection * 100)}% • FD Rate ${Math.round(w.fdRate * 100)}% • Penalty ${Math.round(w.penalty * 100)}% • Tier caps applied immediately: ₹5L DICGC + ₹5L strong SFB (₹10L total P+I) / ₹10L very strong Pvt (₹15L total P+I) / ₹8L Pvt (₹13L total P+I) / ₹20L PSU (₹25L total P+I) / poor &amp; A-tier strictly ₹5L` : (activeStrat.strategyKey === "balanced" ? `Strength ${Math.round(w.financialStrength * 100)}% • Ratings ${Math.round(w.creditRating * 100)}% • DICGC ${Math.round(w.dicgcProtection * 100)}% • FD Rate ${Math.round(w.fdRate * 100)}% • Penalty ${Math.round(w.penalty * 100)}% • Tier caps applied immediately: ₹5L DICGC + ₹2.5L very strong SFB (₹7.5L total P+I) / ₹2L strong SFB (₹7L total P+I) / ₹7L very strong Pvt (₹12L total P+I) / ₹4L Pvt (₹9L total P+I) / ₹12.5L PSU (₹17.5L total P+I) / poor &amp; A-tier strictly ₹5L` : `Strength ${Math.round(w.financialStrength * 100)}% • Ratings ${Math.round(w.creditRating * 100)}% • DICGC ${Math.round(w.dicgcProtection * 100)}% • FD Rate ${Math.round(w.fdRate * 100)}% • Penalty ${Math.round(w.penalty * 100)}% • Strictly ₹5L DICGC-first per bank (incl. P+accrued interest)`)}, overflow capped ≤ ₹3 Cr retail principal/bank.</div>
          <div style="margin-top:6px;"><strong>Eligibility / Excluded Banks (${activeStrat.excludedBanks.length}):</strong>${excludedHtml}</div>
          <div style="margin-top:6px;"><strong>Assumptions &amp; Limitations:</strong>${activeStrat.assumptions.map(a => `<div>• ${escapeHtml(a)}</div>`).join("")}</div>
        </div>
      </details>
    </div>
  `;
}

// ============================================================================
// PDF EXPORT, MODAL PREVIEW & PRINT
// ============================================================================

function getChecklistPdfSourceAndOptions() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) return null;
  const pdfSource = document.getElementById("actionChecklistPaper") || reportElement;
  const opt = {
    margin: [6, 6, 6, 6],
    filename: "FD checklist.pdf",
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: pdfSource.scrollWidth || 1077
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
    pagebreak: { mode: ["css", "legacy"], before: [".rep-page-break"], avoid: [".rep-row-group", ".rep-notes-box", "table.rep-just-table tr", ".rep-crisil-box", ".rep-dicgc-box", ".rep-section-header"] }
  };
  return { reportElement, pdfSource, opt };
}

function downloadChecklistPdf() {
  const cfg = getChecklistPdfSourceAndOptions();
  if (!cfg) {
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before downloading.");
    return;
  }

  runTaskWithProgress("Exporting Executive Action Checklist", [
    { percent: 25, detail: "Capturing current calculated figures and tables..." },
    { percent: 65, detail: "Rendering Landscape A4 PDF..." },
    { percent: 100, detail: "Download started!" }
  ], () => {
    if (typeof html2pdf !== "undefined") {
      html2pdf().set(cfg.opt).from(cfg.pdfSource).save().catch(err => {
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
    <div style="width: 100%; height: 100%; overflow: auto; background: #525659; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 285mm; background: #FFFFFF; box-shadow: 0 8px 30px rgba(0,0,0,0.35); border-radius: 6px; overflow: visible;">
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

function showShareConfirmModal(title, message) {
  const modal = document.getElementById("shareConfirmModal");
  const titleEl = document.getElementById("shareConfirmTitle");
  const msgEl = document.getElementById("shareConfirmMessage");
  const okBtn = document.getElementById("btnShareConfirmOk");
  if (titleEl && title) titleEl.textContent = title;
  if (msgEl && message) msgEl.textContent = message;
  if (modal) {
    modal.style.display = "flex";
    setTimeout(() => { if (okBtn) okBtn.focus(); }, 50);
  }
}

function closeShareConfirmModal() {
  const modal = document.getElementById("shareConfirmModal");
  if (modal) modal.style.display = "none";
}

async function shareReport() {
  const res = state.analysisResults;
  const cfg = getChecklistPdfSourceAndOptions();
  if (!res || !cfg) {
    alert("Please run the Optimization Engine first before sharing your report.");
    return;
  }

  const shareBtn = document.getElementById("btnBottomShareReport");
  const origText = shareBtn ? shareBtn.textContent : "";
  if (shareBtn) {
    shareBtn.disabled = true;
    shareBtn.textContent = "Sharing...";
  }

  try {
    const localizedCat = getCategoryLabel(state.fdType);
    const reportTitle = fmt("repTitle", { category: localizedCat });
    const actualHoldersForShare = getPortfolioActualHoldersSummary();
    const holderCountForShare = Math.max(1, actualHoldersForShare.length || 1);
    const summaryText = [
      reportTitle,
      `Holders: ${holderCountForShare} (${actualHoldersForShare.join(", ") || "Primary Holder"}) | Strategy: ${state.riskMode === "high_risk" ? "High-Risk, High-Return" : (state.riskMode === "balanced" || state.riskMode === "partial_risk" ? "Balanced" : "Safe")}`,
      fmt("emailNetGain", { gain: formatInr(res.totalNetGain) }),
      fmt("emailTotalCap", { amt: formatInr(res.totalReallocatedPrincipal) }),
      "",
      t("emailGeneratedBy")
    ].join("\n");

    let pdfBlob = null;
    if (typeof html2pdf !== "undefined") {
      pdfBlob = await html2pdf().set(cfg.opt).from(cfg.pdfSource).outputPdf("blob");
    }

    // 1. Native OS Share Sheet with FD checklist.pdf attached
    if (pdfBlob && typeof File !== "undefined" && navigator.canShare) {
      const pdfFile = new File([pdfBlob], "FD checklist.pdf", { type: "application/pdf" });
      if (navigator.canShare({ files: [pdfFile] })) {
        try {
          await navigator.share({
            files: [pdfFile],
            title: reportTitle,
            text: summaryText
          });
          return;
        } catch (shareErr) {
          if (shareErr && shareErr.name === "AbortError") return;
        }
      }
    }

    // 2. Native Web Share API text/link fallback
    if (navigator.share) {
      try {
        await navigator.share({
          title: reportTitle,
          text: summaryText,
          url: window.location.href
        });
        return;
      } catch (shareErr) {
        if (shareErr && shareErr.name === "AbortError") return;
      }
    }

    // 3. Desktop fallback: copy summary to clipboard + download FD checklist.pdf + confirmation dialog
    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(summaryText);
        copied = true;
      } catch (_) {}
    }
    if (pdfBlob) {
      const blobUrl = URL.createObjectURL(pdfBlob);
      const dl = document.createElement("a");
      dl.href = blobUrl;
      dl.download = "FD checklist.pdf";
      document.body.appendChild(dl);
      dl.click();
      document.body.removeChild(dl);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    }

    showShareConfirmModal(
      "📤 Ready to Share",
      copied
        ? "FD checklist.pdf has been downloaded and your report summary is copied to clipboard so you can share it directly in WhatsApp, Telegram, or any app."
        : "FD checklist.pdf has been downloaded so you can share it directly in any app."
    );
  } catch (err) {
    console.error("Share PDF error:", err);
    showShareConfirmModal("⚠️ Share Failed", err && err.message ? err.message : "Could not prepare report for sharing.");
  } finally {
    if (shareBtn) {
      shareBtn.disabled = false;
      shareBtn.textContent = origText || t("btnShareReport");
    }
  }
}

// ============================================================================
// AUTHENTICATION, ADMIN USER MANAGEMENT & PER-USER BANK PREFERENCES
// ============================================================================
const AUTH_USERS_KEY = "fd_opt_users_v1";
const AUTH_PREFS_KEY = "fd_opt_user_prefs_v1";
const AUTH_SESSION_KEY = "fd_opt_session_v1";
const DEFAULT_ADMIN_USERNAME = "admin";
// Temporary toggle to disconnect the login screen without deleting any auth code.
// Set LOGIN_SCREEN_ENABLED = true when ready to reconnect the login gate.
const LOGIN_SCREEN_ENABLED = false;

let currentAuthUser = null;
let pendingPwdUser = null;
let isServerAuthMode = false;
let currentAuthUserMustSetPassword = false;
let serverAdminUsersCache = null;
let currentAuthSessionId = "";
let authHeartbeatTimer = null;
const expandedAdminHistoryUsers = new Set();

function formatSessionDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return `${s}s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m ${String(rem).padStart(2, "0")}s`;
  return `${m}m ${String(rem).padStart(2, "0")}s`;
}

function formatSessionDatePart(iso) {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "—";
  return new Date(ms).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatSessionTimePart(iso) {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "—";
  return new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
}

function startAuthHeartbeat() {
  if (authHeartbeatTimer) {
    clearInterval(authHeartbeatTimer);
    authHeartbeatTimer = null;
  }
  const sendBeat = (useBeacon = false) => {
    if (!currentAuthUser || !currentAuthSessionId) return;
    if (isServerAuthMode) {
      if (useBeacon && navigator.sendBeacon) {
        try {
          const blob = new Blob([JSON.stringify({ sessionId: currentAuthSessionId })], { type: "application/json" });
          navigator.sendBeacon("/api/session/heartbeat", blob);
          return;
        } catch (_) {}
      }
      fetch("/api/session/heartbeat", {
        method: "POST",
        credentials: "same-origin",
        keepalive: useBeacon,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: currentAuthSessionId })
      }).catch(() => {});
    } else {
      const users = loadAuthUsers();
      const u = users.find(x => x && String(x.username || "").toLowerCase() === String(currentAuthUser.username).toLowerCase());
      if (u && Array.isArray(u.loginHistory)) {
        const s = u.loginHistory.find(item => item && item.id === currentAuthSessionId);
        if (s) {
          const nowMs = Date.now();
          const startMs = Date.parse(s.loginAt);
          if (!Number.isNaN(startMs)) s.durationSec = Math.max(0, Math.round((nowMs - startMs) / 1000));
          s.lastSeenAt = new Date(nowMs).toISOString();
          saveAuthUsers(users);
        }
      }
    }
  };
  authHeartbeatTimer = setInterval(() => {
    if (document.visibilityState === "visible") sendBeat(false);
  }, 60000);
  if (!window.__authBeatListenersBound) {
    window.__authBeatListenersBound = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") sendBeat(true);
    });
    window.addEventListener("pagehide", () => sendBeat(true));
  }
}

function recordLocalLoginSession(username) {
  const users = loadAuthUsers();
  const u = users.find(x => x && String(x.username || "").toLowerCase() === String(username || "").toLowerCase());
  if (!u) return "";
  const sid = `loc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const nowIso = new Date().toISOString();
  if (!Array.isArray(u.loginHistory)) u.loginHistory = [];
  u.loginHistory.unshift({
    id: sid,
    loginAt: nowIso,
    lastSeenAt: nowIso,
    logoutAt: null,
    durationSec: 0,
    active: true
  });
  if (u.loginHistory.length > 50) u.loginHistory = u.loginHistory.slice(0, 50);
  saveAuthUsers(users);
  return sid;
}

function closeLocalLoginSession(username, sid) {
  if (!username || !sid) return;
  const users = loadAuthUsers();
  const u = users.find(x => x && String(x.username || "").toLowerCase() === String(username).toLowerCase());
  if (!u || !Array.isArray(u.loginHistory)) return;
  const s = u.loginHistory.find(item => item && item.id === sid);
  if (!s) return;
  const nowMs = Date.now();
  const startMs = Date.parse(s.loginAt);
  if (!Number.isNaN(startMs)) s.durationSec = Math.max(0, Math.round((nowMs - startMs) / 1000));
  s.lastSeenAt = new Date(nowMs).toISOString();
  s.logoutAt = new Date(nowMs).toISOString();
  s.active = false;
  saveAuthUsers(users);
}

window.toggleAdminUserHistory = function(username) {
  const key = String(username || "").toLowerCase();
  if (!key) return;
  if (expandedAdminHistoryUsers.has(key)) {
    expandedAdminHistoryUsers.delete(key);
  } else {
    expandedAdminHistoryUsers.add(key);
  }
  renderAdminUsersTable();
};

function fetchAndRenderAdminUsers() {
  if (!isServerAuthMode) {
    renderAdminUsersTable();
    return Promise.resolve();
  }
  return fetch("/api/users", { credentials: "same-origin", cache: "no-store" })
    .then(r => (r.ok ? r.json() : null))
    .then(uData => {
      if (uData && Array.isArray(uData.users)) {
        // Keep server user directory strictly in RAM (never persist admin PII directory in browser localStorage)
        serverAdminUsersCache = uData.users.map(u => ({
          username: u.username,
          email: u.email || "",
          emailVerified: Boolean(u.emailVerified),
          role: u.role,
          passwordHash: u.hasPassword ? "server-hashed" : "",
          mustSetPassword: Boolean(u.mustSetPassword),
          builtIn: Boolean(u.builtIn),
          createdAt: u.createdAt || "",
          prefs: u.prefs || null,
          loginHistory: Array.isArray(u.loginHistory) ? u.loginHistory : []
        }));
        if (uData.storageMode) updateAdminStorageBanner(uData.storageMode);
        renderAdminUsersTable();
      }
    }).catch(() => {});
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text || ""));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function generateLocalSetupCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(36).padStart(2, "0")).join("").slice(0, 10);
}

function loadAuthUsers() {
  let users = [];
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) users = parsed;
    }
  } catch (_) {}
  return users;
}

function saveAuthUsers(users) {
  try {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users || []));
  } catch (_) {}
}

function loadAllUserBankPrefs() {
  try {
    const raw = localStorage.getItem(AUTH_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (_) {}
  return {};
}

function saveCurrentUserBankPrefs() {
  if (!currentAuthUser || !currentAuthUser.username) return;
  const key = currentAuthUser.username.toLowerCase();
  const prefObj = {
    bankSelectionMode: state.bankSelectionMode || "unlimited",
    bankFilterMode: state.bankFilterMode || "include",
    selectedTargetBanks: Array.isArray(state.selectedTargetBanks) ? state.selectedTargetBanks.slice() : []
  };
  const allPrefs = loadAllUserBankPrefs();
  allPrefs[key] = prefObj;
  try {
    localStorage.setItem(AUTH_PREFS_KEY, JSON.stringify(allPrefs));
  } catch (_) {}
  if (isServerAuthMode) {
    fetch("/api/users/prefs", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefObj)
    }).catch(() => {});
  }
}

function applyUserBankPrefs(username) {
  if (!username) return;
  const allPrefs = loadAllUserBankPrefs();
  const pref = allPrefs[username.toLowerCase()];
  if (pref && typeof pref === "object") {
    state.bankSelectionMode = pref.bankSelectionMode === "selected" ? "selected" : "unlimited";
    state.bankFilterMode = pref.bankFilterMode === "exclude" ? "exclude" : "include";
    state.selectedTargetBanks = Array.isArray(pref.selectedTargetBanks) ? pref.selectedTargetBanks.slice() : [];
  } else {
    state.bankSelectionMode = "unlimited";
    state.bankFilterMode = "include";
    state.selectedTargetBanks = [];
  }
  if (typeof syncBankSelectionUi === "function") syncBankSelectionUi();
  if (typeof renderSelectedBanksDropdownList === "function") renderSelectedBanksDropdownList();
  if (typeof updateDynamicPrompt === "function") updateDynamicPrompt();
  if (typeof validateAllRequired === "function") validateAllRequired();
}

function updateAuthHeaderUi() {
  const badge = document.getElementById("authUserBadge");
  const btnAdmin = document.getElementById("btnOpenAdminDash");
  const btnPwd = document.getElementById("btnOpenChangePassword");
  const btnLogout = document.getElementById("btnAuthLogout");
  const loggedIn = Boolean(currentAuthUser);
  if (badge) {
    badge.style.display = loggedIn ? "inline-flex" : "none";
    badge.textContent = loggedIn ? `👤 ${currentAuthUser.username}${currentAuthUser.role === "admin" ? " (Admin)" : ""}` : "";
  }
  if (btnAdmin) btnAdmin.style.display = (loggedIn && currentAuthUser.role === "admin") ? "inline-flex" : "none";
  if (btnPwd) btnPwd.style.display = loggedIn ? "inline-flex" : "none";
  if (btnLogout) btnLogout.style.display = loggedIn ? "inline-flex" : "none";
}

function setModalVisible(id, visible) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = visible ? "flex" : "none";
  el.setAttribute("aria-hidden", visible ? "false" : "true");
}

function updateAdminStorageBanner(storageMode) {
  const el = document.getElementById("adminStorageStatus");
  if (!el) return;
  if (storageMode === "upstash-redis") {
    el.style.display = "block";
    el.style.background = "#F0FDF4";
    el.style.borderColor = "#86EFAC";
    el.style.color = "#166534";
    el.innerHTML = "☁️ <strong>Persistent Database Connected (Upstash Redis):</strong> All users, hashed passwords, and bank preferences are permanently saved across all sessions, cold starts, and devices.";
  } else if (storageMode === "ephemeral-tmp") {
    el.style.display = "block";
    el.style.background = "#FFFBEB";
    el.style.borderColor = "#FCD34D";
    el.style.color = "#92400E";
    el.innerHTML = "⚠️ <strong>Temporary /tmp storage active:</strong> Connect <strong>Upstash Redis</strong> in Vercel Dashboard → Storage (auto-adds <code>UPSTASH_REDIS_REST_URL</code> &amp; <code>UPSTASH_REDIS_REST_TOKEN</code>) so users never disappear across cold starts or redeploys.";
  } else {
    el.style.display = "none";
  }
}

function renderAdminUsersTable() {
  const tbody = document.getElementById("adminUsersTableBody");
  const countEl = document.getElementById("adminUserCount");
  if (!tbody) return;
  const users = isServerAuthMode
    ? (Array.isArray(serverAdminUsersCache) ? serverAdminUsersCache : [])
    : loadAuthUsers();
  const allPrefs = loadAllUserBankPrefs();
  if (countEl) countEl.textContent = String(users.length);
  const nowMs = Date.now();
  tbody.innerHTML = users.map(u => {
    const uKey = String(u.username || "").toLowerCase();
    const pref = (u.prefs && typeof u.prefs === "object") ? u.prefs : allPrefs[uKey];
    const prefCount = pref && Array.isArray(pref.selectedTargetBanks) ? pref.selectedTargetBanks.length : 0;
    const prefText = pref
      ? `${pref.bankSelectionMode === "selected" ? (pref.bankFilterMode === "exclude" ? "Exclude" : "Include") : "All"} (${prefCount})`
      : "Default (All)";
    const pwdStatus = u.mustSetPassword || !u.passwordHash ? "User sets on login" : "Set (Hashed)";
    const delBtn = u.builtIn
      ? ""
      : `<button type="button" class="btn-admin-mini is-danger" onclick="adminDeleteUser('${escapeHtml(u.username)}')">Delete</button>`;
    const history = Array.isArray(u.loginHistory) ? u.loginHistory : [];
    const isExpanded = expandedAdminHistoryUsers.has(uKey);
    const emailTag = u.email
      ? `<div style="font-size:11px;color:#64748B;font-weight:500;">${escapeHtml(u.email)} ${u.emailVerified ? "✅" : ""}</div>`
      : "";

    let historyRowHtml = "";
    if (isExpanded) {
      const totalSec = history.reduce((sum, s) => {
        if (!s) return sum;
        let dur = Number(s.durationSec) || 0;
        if (s.active && s.loginAt) {
          const lastMs = Date.parse(s.lastSeenAt || s.loginAt);
          const startMs = Date.parse(s.loginAt);
          if (!Number.isNaN(lastMs) && !Number.isNaN(startMs)) {
            dur = Math.max(dur, Math.round((lastMs - startMs) / 1000));
          }
        }
        return sum + dur;
      }, 0);
      const lastLoginTxt = history.length > 0 && history[0].loginAt
        ? `${formatSessionDatePart(history[0].loginAt)}, ${formatSessionTimePart(history[0].loginAt)}`
        : "No logins recorded yet";

      const rowsHtml = history.length === 0
        ? `<tr><td colspan="6" style="text-align:center;color:#64748B;padding:12px;">No login sessions recorded yet for this user.</td></tr>`
        : history.map((s, sIdx) => {
            const startMs = Date.parse(s.loginAt || "");
            const lastMs = Date.parse(s.lastSeenAt || s.loginAt || "");
            const isLiveActive = Boolean(s.active && !s.logoutAt && !Number.isNaN(lastMs) && (nowMs - lastMs) < 180000);
            const durSec = s.logoutAt && !Number.isNaN(startMs)
              ? Math.max(0, Math.round((Date.parse(s.logoutAt) - startMs) / 1000))
              : (!Number.isNaN(startMs) && !Number.isNaN(lastMs) ? Math.max(Number(s.durationSec) || 0, Math.round((lastMs - startMs) / 1000)) : (Number(s.durationSec) || 0));
            const endTxt = s.logoutAt
              ? formatSessionTimePart(s.logoutAt)
              : (s.lastSeenAt ? `${formatSessionTimePart(s.lastSeenAt)} (last active)` : "—");
            const statusHtml = isLiveActive
              ? `<span class="admin-status-pill is-active">🟢 Active now</span>`
              : (s.logoutAt
                ? `<span class="admin-status-pill is-out">🔵 Signed out</span>`
                : `<span class="admin-status-pill is-closed">⚪ Tab closed</span>`);
            return `
              <tr>
                <td>${sIdx + 1}</td>
                <td>${escapeHtml(formatSessionDatePart(s.loginAt))}</td>
                <td>${escapeHtml(formatSessionTimePart(s.loginAt))}</td>
                <td>${escapeHtml(endTxt)}</td>
                <td style="font-weight:700;">${escapeHtml(formatSessionDuration(durSec))}</td>
                <td>${statusHtml}</td>
              </tr>
            `;
          }).join("");

      historyRowHtml = `
        <tr class="admin-history-row">
          <td colspan="6">
            <div class="admin-history-summary">
              <span><strong>Login History:</strong> ${escapeHtml(u.username)}</span>
              <span>Sessions: <strong>${history.length}</strong></span>
              <span>Total Time: <strong>${escapeHtml(formatSessionDuration(totalSec))}</strong></span>
              <span>Last Login: <strong>${escapeHtml(lastLoginTxt)}</strong></span>
            </div>
            <table class="admin-history-subtable">
              <thead>
                <tr>
                  <th style="width:40px;">#</th>
                  <th>Date</th>
                  <th>Login Time</th>
                  <th>Logout / Last Activity</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </td>
        </tr>
      `;
    }

    return `
      <tr>
        <td style="font-weight:700;white-space:nowrap;">
          <button type="button" class="btn-admin-expand" title="${isExpanded ? "Collapse login history" : "Expand login history"}" aria-expanded="${isExpanded ? "true" : "false"}" onclick="toggleAdminUserHistory('${escapeHtml(u.username)}')">${isExpanded ? "−" : "+"}</button>
          ${escapeHtml(u.username)}
          <span class="admin-session-count" title="Recorded login sessions">${history.length}</span>
          ${emailTag}
        </td>
        <td>${escapeHtml(u.role === "admin" ? "Admin" : "User")}</td>
        <td>${escapeHtml(pwdStatus)}</td>
        <td>${escapeHtml(prefText)}</td>
        <td>${escapeHtml(u.createdAt || "—")}</td>
        <td>
          <button type="button" class="btn-admin-mini" onclick="adminResetUserPassword('${escapeHtml(u.username)}')">Reset Password</button>
          <button type="button" class="btn-admin-mini" onclick="adminSetUserPassword('${escapeHtml(u.username)}')">Set Password</button>
          ${delBtn}
        </td>
      </tr>
      ${historyRowHtml}
    `;
  }).join("");
}

window.adminSetUserPassword = async function(username) {
  const newPwd = window.prompt(`Enter a new password for "${username}" (minimum 6 characters):`, "");
  if (newPwd === null) return;
  if (newPwd.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }
  if (isServerAuthMode) {
    try {
      const resp = await fetch("/api/users/set-password", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: newPwd })
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        alert(err.error || "Could not set password on server.");
        return;
      }
      await fetchAndRenderAdminUsers();
      alert(`Password updated for "${username}" (salted scrypt hashed on server).`);
      return;
    } catch (_) {
      alert("Network error updating password on server.");
      return;
    }
  }
  const passwordHash = await sha256Hex(newPwd);
  const users = loadAuthUsers();
  const target = users.find(u => u.username.toLowerCase() === String(username || "").toLowerCase());
  if (target) {
    target.passwordHash = passwordHash;
    target.mustSetPassword = false;
    delete target.setupCodeHash;
    saveAuthUsers(users);
  }
  renderAdminUsersTable();
  alert(`Password updated for "${username}" (SHA-256 hashed).`);
};

window.adminResetUserPassword = async function(username) {
  if (isServerAuthMode) {
    try {
      const resp = await fetch("/api/users/reset-password", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        alert(data.error || "Could not reset password.");
        return;
      }
      await fetchAndRenderAdminUsers();
      if (data.setupToken) {
        window.prompt(`Password reset for "${username}". Copy and share this one-time Setup Code with the user (valid 24h):`, data.setupToken);
      }
      return;
    } catch (_) {
      alert("Network error resetting password.");
      return;
    }
  }
  const users = loadAuthUsers();
  const target = users.find(u => u.username.toLowerCase() === String(username || "").toLowerCase());
  if (target) {
    const code = generateLocalSetupCode();
    target.passwordHash = "";
    target.mustSetPassword = true;
    target.setupCodeHash = await sha256Hex(code);
    saveAuthUsers(users);
    window.prompt(`Password reset for "${username}". Copy and share this one-time Setup Code:`, code);
  }
  renderAdminUsersTable();
};

window.adminDeleteUser = async function(username) {
  if (isServerAuthMode) {
    try {
      await fetch(`/api/users/${encodeURIComponent(username)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      await fetchAndRenderAdminUsers();
      return;
    } catch (_) {}
  }
  const users = loadAuthUsers();
  const filtered = users.filter(u => u.builtIn || u.username.toLowerCase() !== String(username || "").toLowerCase());
  saveAuthUsers(filtered);
  renderAdminUsersTable();
};

function completeUserLogin(user, showAdminOnLogin = false, sessionId = "") {
  currentAuthUser = { username: user.username, role: user.role || "user" };
  if (sessionId) {
    currentAuthSessionId = sessionId;
  } else if (!isServerAuthMode && !currentAuthSessionId) {
    currentAuthSessionId = recordLocalLoginSession(currentAuthUser.username);
  }
  try {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ username: currentAuthUser.username, sessionId: currentAuthSessionId || "" }));
  } catch (_) {}
  startAuthHeartbeat();
  setModalVisible("authLoginModal", false);
  updateAuthHeaderUi();
  applyUserBankPrefs(currentAuthUser.username);
  if (showAdminOnLogin && currentAuthUser.role === "admin") {
    renderAdminUsersTable();
    setModalVisible("adminDashboardModal", true);
  }
}

function bypassLoginGateUi() {
  setModalVisible("authLoginModal", false);
  updateAuthHeaderUi();
}

function showLoginGate() {
  if (!LOGIN_SCREEN_ENABLED) {
    bypassLoginGateUi();
    return;
  }
  pendingPwdUser = null;
  const fWrap = document.getElementById("authLoginFormWrap");
  const pWrap = document.getElementById("authSetPasswordWrap");
  const errEl = document.getElementById("authLoginError");
  const infoEl = document.getElementById("authForgotInfo");
  if (fWrap) fWrap.style.display = "block";
  if (pWrap) pWrap.style.display = "none";
  if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
  if (infoEl) infoEl.style.display = "none";
  setModalVisible("adminDashboardModal", false);
  setModalVisible("changePwdModal", false);
  setModalVisible("authLoginModal", true);
}

function initAuthSystem() {
  loadAuthUsers();

  const btnSignIn = document.getElementById("btnAuthSignIn");
  const inpUser = document.getElementById("authLoginUsername");
  const inpPwd = document.getElementById("authLoginPassword");
  const loginErr = document.getElementById("authLoginError");
  const btnForgot = document.getElementById("btnAuthForgotPwd");
  const forgotInfo = document.getElementById("authForgotInfo");
  const btnSaveNewPwd = document.getElementById("btnAuthSaveNewPwd");
  const btnAdmin = document.getElementById("btnOpenAdminDash");
  const btnCloseAdmin = document.getElementById("btnCloseAdminDash");
  const btnAdminGo = document.getElementById("btnAdminGoToApp");
  const btnAdminCreate = document.getElementById("btnAdminCreateUser");
  const btnOpenChgPwd = document.getElementById("btnOpenChangePassword");
  const btnCloseChgPwd = document.getElementById("btnCloseChangePwd");
  const btnSaveChgPwd = document.getElementById("btnSaveChangePwd");
  const btnLogout = document.getElementById("btnAuthLogout");

  const doSignIn = async () => {
    const uname = String(inpUser ? inpUser.value : "").trim();
    const pwd = String(inpPwd ? inpPwd.value : "");
    if (!uname) {
      if (loginErr) { loginErr.textContent = "Please enter your username."; loginErr.style.display = "block"; }
      return;
    }
    const users = loadAuthUsers();
    // Static browser preview: if no local admin exists yet, prompt first-time admin creation instead of hardcoding a public password
    if (uname.toLowerCase() === DEFAULT_ADMIN_USERNAME && !users.some(u => u && String(u.username || "").toLowerCase() === DEFAULT_ADMIN_USERNAME)) {
      pendingPwdUser = {
        username: DEFAULT_ADMIN_USERNAME,
        role: "admin",
        passwordHash: "",
        mustSetPassword: true,
        builtIn: true,
        createdAt: new Date().toISOString().slice(0, 10)
      };
      users.unshift(pendingPwdUser);
      saveAuthUsers(users);
      const fWrap = document.getElementById("authLoginFormWrap");
      const pWrap = document.getElementById("authSetPasswordWrap");
      const promptEl = document.getElementById("authSetPasswordPrompt");
      if (promptEl) promptEl.textContent = "Initial static preview setup: choose your local Admin password (min 6 characters).";
      if (fWrap) fWrap.style.display = "none";
      if (pWrap) pWrap.style.display = "block";
      return;
    }
    const found = users.find(u => String(u.username || "").toLowerCase() === uname.toLowerCase());
    if (!found) {
      if (loginErr) { loginErr.textContent = "User not found. Sign up or ask your admin to create an account."; loginErr.style.display = "block"; }
      return;
    }
    if (!pwd) {
      if (loginErr) { loginErr.textContent = "Please enter your password (or one-time setup code)."; loginErr.style.display = "block"; }
      return;
    }
    const hash = await sha256Hex(pwd);
    if (found.mustSetPassword || !found.passwordHash) {
      if (!found.setupCodeHash || hash !== found.setupCodeHash) {
        if (loginErr) { loginErr.textContent = "Invalid one-time setup code. Ask your admin to reset or set a password."; loginErr.style.display = "block"; }
        return;
      }
      pendingPwdUser = found;
      delete found.setupCodeHash;
      saveAuthUsers(users);
      const fWrap = document.getElementById("authLoginFormWrap");
      const pWrap = document.getElementById("authSetPasswordWrap");
      const promptEl = document.getElementById("authSetPasswordPrompt");
      if (promptEl) promptEl.textContent = `Welcome, ${found.username}! Create your own password before continuing.`;
      if (fWrap) fWrap.style.display = "none";
      if (pWrap) pWrap.style.display = "block";
      return;
    }
    if (hash !== found.passwordHash) {
      if (loginErr) { loginErr.textContent = "Incorrect password. Try again or click Forgot password?."; loginErr.style.display = "block"; }
      return;
    }
    if (loginErr) loginErr.style.display = "none";
    if (inpPwd) inpPwd.value = "";
    completeUserLogin(found, found.role === "admin");
  };

  if (btnSignIn) btnSignIn.addEventListener("click", doSignIn);
  if (inpPwd) inpPwd.addEventListener("keydown", e => { if (e.key === "Enter") doSignIn(); });
  if (btnForgot) btnForgot.addEventListener("click", () => {
    if (forgotInfo) forgotInfo.style.display = forgotInfo.style.display === "none" ? "block" : "none";
  });

  const btnModalTheme = document.getElementById("btnAuthModalThemeToggle");
  const btnAppTheme = document.getElementById("btnAppThemeToggle");
  const authModalEl = document.getElementById("authLoginModal");
  window.applyAppTheme = (theme) => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark-mode", isDark);
    document.body.classList.toggle("dark-mode", isDark);
    if (authModalEl) authModalEl.classList.toggle("is-dark-mode", isDark);
    [btnModalTheme, btnAppTheme].forEach(btn => {
      if (!btn) return;
      btn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  };
  const toggleGlobalAppTheme = () => {
    const next = document.documentElement.classList.contains("dark-mode") ? "light" : "dark";
    try { localStorage.setItem("fd_opt_theme_v1", next); } catch (_) {}
    window.applyAppTheme(next);
  };
  try {
    window.applyAppTheme(localStorage.getItem("fd_opt_theme_v1") === "dark" ? "dark" : "light");
  } catch (_) {}
  if (btnModalTheme) btnModalTheme.addEventListener("click", toggleGlobalAppTheme);
  if (btnAppTheme) btnAppTheme.addEventListener("click", toggleGlobalAppTheme);
  window.addEventListener("storage", (e) => {
    if (e.key === "fd_opt_theme_v1") {
      window.applyAppTheme(e.newValue === "dark" ? "dark" : "light");
    }
  });

  const tabLocalIn = document.getElementById("tabLocalSignIn");
  const tabLocalUp = document.getElementById("tabLocalSignUp");
  const paneLocalIn = document.getElementById("localSignInPane");
  const paneLocalUp = document.getElementById("localSignUpPane");
  const switchLocalTab = (isSignup) => {
    if (paneLocalIn) paneLocalIn.style.display = isSignup ? "none" : "block";
    if (paneLocalUp) paneLocalUp.style.display = isSignup ? "block" : "none";
    if (tabLocalIn) tabLocalIn.classList.toggle("is-active", !isSignup);
    if (tabLocalUp) tabLocalUp.classList.toggle("is-active", isSignup);
  };
  if (tabLocalIn) tabLocalIn.addEventListener("click", () => switchLocalTab(false));
  if (tabLocalUp) tabLocalUp.addEventListener("click", () => switchLocalTab(true));

  const btnLocalSignUp = document.getElementById("btnAuthLocalSignUp");
  if (btnLocalSignUp) {
    btnLocalSignUp.addEventListener("click", async () => {
      const uname = String((document.getElementById("authSignupUsername") || {}).value || "").trim();
      const email = String((document.getElementById("authSignupEmail") || {}).value || "").trim().toLowerCase();
      const p1 = String((document.getElementById("authSignupPwd1") || {}).value || "");
      const p2 = String((document.getElementById("authSignupPwd2") || {}).value || "");
      const errEl = document.getElementById("authSignupError");
      const showErr = msg => {
        if (errEl) { errEl.textContent = msg; errEl.style.display = "block"; }
      };
      if (!/^[A-Za-z0-9._@-]{3,40}$/.test(uname)) return showErr("Username must be 3–40 characters (letters, numbers, . _ @ -).");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showErr("Please enter a valid email address (or leave it blank).");
      if (p1.length < 6) return showErr("Password must be at least 6 characters.");
      if (p1 !== p2) return showErr("Passwords do not match.");
      const users = loadAuthUsers();
      if (users.some(u => String(u.username || "").toLowerCase() === uname.toLowerCase())) {
        return showErr(`Username "${uname}" already exists. Please sign in.`);
      }
      if (email && users.some(u => u.email && String(u.email).toLowerCase() === email)) {
        return showErr("That email is already registered.");
      }
      const passwordHash = await sha256Hex(p1);
      const newUser = {
        username: uname,
        email,
        emailVerified: false,
        role: "user",
        passwordHash,
        mustSetPassword: false,
        builtIn: false,
        createdAt: new Date().toISOString().slice(0, 10),
        loginHistory: []
      };
      users.push(newUser);
      saveAuthUsers(users);
      if (errEl) errEl.style.display = "none";
      const sid = recordLocalLoginSession(newUser.username);
      completeUserLogin(newUser, false, sid);
    });
  }

  if (btnSaveNewPwd) {
    btnSaveNewPwd.addEventListener("click", async () => {
      const p1 = String((document.getElementById("authNewPwd1") || {}).value || "");
      const p2 = String((document.getElementById("authNewPwd2") || {}).value || "");
      const errEl = document.getElementById("authSetPwdError");
      if (p1.length < 6) {
        if (errEl) { errEl.textContent = "Password must be at least 6 characters."; errEl.style.display = "block"; }
        return;
      }
      if (p1 !== p2) {
        if (errEl) { errEl.textContent = "Passwords do not match."; errEl.style.display = "block"; }
        return;
      }
      const hash = await sha256Hex(p1);
      const users = loadAuthUsers();
      const target = pendingPwdUser ? users.find(u => u.username.toLowerCase() === pendingPwdUser.username.toLowerCase()) : null;
      if (!target) return;
      target.passwordHash = hash;
      target.mustSetPassword = false;
      saveAuthUsers(users);
      pendingPwdUser = null;
      completeUserLogin(target, target.role === "admin");
    });
  }

  if (btnAdmin) btnAdmin.addEventListener("click", () => {
    renderAdminUsersTable();
    setModalVisible("adminDashboardModal", true);
    fetchAndRenderAdminUsers();
  });
  const btnRefreshUsers = document.getElementById("btnAdminRefreshUsers");
  if (btnRefreshUsers) btnRefreshUsers.addEventListener("click", () => fetchAndRenderAdminUsers());
  if (btnCloseAdmin) btnCloseAdmin.addEventListener("click", () => setModalVisible("adminDashboardModal", false));
  if (btnAdminGo) btnAdminGo.addEventListener("click", () => setModalVisible("adminDashboardModal", false));

  if (btnAdminCreate) {
    btnAdminCreate.addEventListener("click", async () => {
      const uEl = document.getElementById("adminNewUsername");
      const pEl = document.getElementById("adminNewPassword");
      const rEl = document.getElementById("adminNewRole");
      const msgEl = document.getElementById("adminCreateMsg");
      const showMsg = (txt, ok) => {
        if (!msgEl) return;
        msgEl.textContent = txt;
        msgEl.className = `auth-status-msg ${ok ? "is-ok" : "is-err"}`;
        msgEl.style.display = "block";
      };
      const uname = String(uEl ? uEl.value : "").trim();
      const rawPwd = String(pEl ? pEl.value : "").trim();
      const role = rEl && rEl.value === "admin" ? "admin" : "user";
      if (!/^[A-Za-z0-9._@-]{3,40}$/.test(uname)) {
        showMsg("Username must be 3–40 characters (letters, numbers, dot, underscore, @, or hyphen).", false);
        return;
      }
      if (rawPwd && rawPwd.length < 6) {
        showMsg("Initial password must be at least 6 characters (or leave blank to generate a one-time Setup Code).", false);
        return;
      }
      if (isServerAuthMode) {
        try {
          const resp = await fetch("/api/users", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: uname, role, password: rawPwd })
          });
          const respBody = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            showMsg(respBody.error || "Could not save user on server.", false);
            return;
          }
          if (uEl) uEl.value = "";
          if (pEl) pEl.value = "";
          await fetchAndRenderAdminUsers();
          showMsg(
            rawPwd
              ? `Created user "${uname}" (salted scrypt hashed on server).`
              : `Created user "${uname}" — One-time Setup Code: ${respBody.setupToken || "(none)"} (share securely; valid 24h).`,
            true
          );
          return;
        } catch (_) {
          showMsg("Network error creating user on server.", false);
          return;
        }
      }
      const users = loadAuthUsers();
      if (users.some(u => u.username.toLowerCase() === uname.toLowerCase())) {
        showMsg(`User "${uname}" already exists.`, false);
        return;
      }
      let setupCode = "";
      let passwordHash = "";
      let setupCodeHash = "";
      if (rawPwd) {
        passwordHash = await sha256Hex(rawPwd);
      } else {
        setupCode = generateLocalSetupCode();
        setupCodeHash = await sha256Hex(setupCode);
      }
      users.push({
        username: uname,
        role,
        passwordHash,
        setupCodeHash,
        mustSetPassword: !rawPwd,
        builtIn: false,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      saveAuthUsers(users);
      if (uEl) uEl.value = "";
      if (pEl) pEl.value = "";
      renderAdminUsersTable();
      showMsg(rawPwd ? `Created user "${uname}" with hashed password.` : `Created user "${uname}" — One-time Setup Code: ${setupCode}`, true);
    });
  }

  if (btnOpenChgPwd) btnOpenChgPwd.addEventListener("click", () => {
    const msg = document.getElementById("chgPwdMsg");
    const curWrap = document.getElementById("chgPwdCurrentWrap");
    if (msg) msg.style.display = "none";
    if (curWrap) curWrap.style.display = currentAuthUserMustSetPassword ? "none" : "block";
    setModalVisible("changePwdModal", true);
  });
  if (btnCloseChgPwd) btnCloseChgPwd.addEventListener("click", () => setModalVisible("changePwdModal", false));
  if (btnSaveChgPwd) {
    btnSaveChgPwd.addEventListener("click", async () => {
      if (!currentAuthUser) return;
      const curPwd = String((document.getElementById("chgPwdCurrent") || {}).value || "");
      const p1 = String((document.getElementById("chgPwdNew1") || {}).value || "");
      const p2 = String((document.getElementById("chgPwdNew2") || {}).value || "");
      const msg = document.getElementById("chgPwdMsg");
      const showMsg = (txt, ok) => {
        if (!msg) return;
        msg.textContent = txt;
        msg.className = `auth-status-msg ${ok ? "is-ok" : "is-err"}`;
        msg.style.display = "block";
      };
      if (p1.length < 6) { showMsg("Password must be at least 6 characters.", false); return; }
      if (p1 !== p2) { showMsg("Passwords do not match.", false); return; }
      if (isServerAuthMode) {
        if (!currentAuthUserMustSetPassword && !curPwd) {
          showMsg("Please enter your current password.", false);
          return;
        }
        try {
          const resp = await fetch("/api/users/change-password", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword: curPwd, password: p1 })
          });
          const body = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            showMsg(body.error || "Could not update password on server.", false);
            return;
          }
          currentAuthUserMustSetPassword = false;
          const curWrap = document.getElementById("chgPwdCurrentWrap");
          if (curWrap) curWrap.style.display = "block";
          (document.getElementById("chgPwdCurrent") || {}).value = "";
          (document.getElementById("chgPwdNew1") || {}).value = "";
          (document.getElementById("chgPwdNew2") || {}).value = "";
          showMsg("Password updated (salted scrypt hashed on server).", true);
          return;
        } catch (_) {
          showMsg("Network error updating password.", false);
          return;
        }
      }
      const users = loadAuthUsers();
      const target = users.find(u => u.username.toLowerCase() === currentAuthUser.username.toLowerCase());
      if (!target) return;
      if (!target.mustSetPassword) {
        if (!curPwd || (await sha256Hex(curPwd)) !== target.passwordHash) {
          showMsg("Current password is incorrect.", false);
          return;
        }
      }
      target.passwordHash = await sha256Hex(p1);
      target.mustSetPassword = false;
      saveAuthUsers(users);
      currentAuthUserMustSetPassword = false;
      (document.getElementById("chgPwdCurrent") || {}).value = "";
      (document.getElementById("chgPwdNew1") || {}).value = "";
      (document.getElementById("chgPwdNew2") || {}).value = "";
      showMsg("Password updated.", true);
    });
  }

  const btnAdminLogout = document.getElementById("btnAdminLogout");
  const performLogout = async () => {
    const logoutUser = currentAuthUser ? currentAuthUser.username : "";
    const logoutSid = currentAuthSessionId || "";
    const wasServerMode = isServerAuthMode;
    if (authHeartbeatTimer) {
      clearInterval(authHeartbeatTimer);
      authHeartbeatTimer = null;
    }
    setModalVisible("adminDashboardModal", false);
    setModalVisible("changePwdModal", false);
    currentAuthUser = null;
    currentAuthSessionId = "";
    currentAuthUserMustSetPassword = false;
    serverAdminUsersCache = null;
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      if (wasServerMode) {
        localStorage.removeItem(AUTH_USERS_KEY);
        localStorage.removeItem(AUTH_PREFS_KEY);
      }
    } catch (_) {}
    if (wasServerMode) {
      try {
        await fetch("/api/logout", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: logoutSid })
        });
      } catch (_) {}
      window.location.replace("/login");
      return;
    }
    closeLocalLoginSession(logoutUser, logoutSid);
    updateAuthHeaderUi();
    showLoginGate();
  };
  if (btnLogout) btnLogout.addEventListener("click", performLogout);
  if (btnAdminLogout) btnAdminLogout.addEventListener("click", performLogout);

  // If authenticated by Vercel/server-side auth (/api/me), skip the duplicate in-app login modal
  if (location.protocol === "http:" || location.protocol === "https:") {
    fetch("/api/me", { credentials: "same-origin", cache: "no-store" })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && data.authenticated && data.user) {
          isServerAuthMode = true;
          if (data.storageMode) updateAdminStorageBanner(data.storageMode);
          const serverUserObj = {
            username: String(data.user),
            role: data.role === "admin" ? "admin" : "user",
            builtIn: String(data.user).toLowerCase() === DEFAULT_ADMIN_USERNAME
          };
          if (data.prefs && typeof data.prefs === "object") {
            const allPrefs = loadAllUserBankPrefs();
            allPrefs[String(data.user).toLowerCase()] = data.prefs;
            try { localStorage.setItem(AUTH_PREFS_KEY, JSON.stringify(allPrefs)); } catch (_) {}
          }
          if (data.role === "admin") {
            fetchAndRenderAdminUsers();
          }
          completeUserLogin(serverUserObj, serverUserObj.role === "admin", data.sessionId || "");
          if (data.mustSetPassword) {
            currentAuthUserMustSetPassword = true;
            const curWrap = document.getElementById("chgPwdCurrentWrap");
            if (curWrap) curWrap.style.display = "none";
            const msg = document.getElementById("chgPwdMsg");
            if (msg) {
              msg.textContent = "Please create your own password before continuing.";
              msg.className = "auth-status-msg is-ok";
              msg.style.display = "block";
            }
            setModalVisible("changePwdModal", true);
          }
          return;
        }
        if (!LOGIN_SCREEN_ENABLED || (data && data.loginDisabled)) {
          bypassLoginGateUi();
          return;
        }
        restoreLocalOrShowLogin();
      })
      .catch(() => restoreLocalOrShowLogin());
    return;
  }

  restoreLocalOrShowLogin();
}

function restoreLocalOrShowLogin() {
  if (!LOGIN_SCREEN_ENABLED) {
    bypassLoginGateUi();
    return;
  }
  // Restore existing local session or show login gate (GitHub Pages / offline mode)
  try {
    const rawSess = localStorage.getItem(AUTH_SESSION_KEY);
    if (rawSess) {
      const sess = JSON.parse(rawSess);
      const users = loadAuthUsers();
      const found = sess && sess.username
        ? users.find(u => u.username.toLowerCase() === String(sess.username).toLowerCase())
        : null;
      if (found && !found.mustSetPassword && found.passwordHash) {
        completeUserLogin(found, false, sess.sessionId || "");
        return;
      }
    }
  } catch (_) {}

  showLoginGate();
}
